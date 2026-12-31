'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {projectOwners}=require('../tools/quick-plan-persistence.cjs');
const {planQuickDose,projectDay}=require('../tools/quick-plan-tracking.cjs');
const {create}=require('../assets/js/nexus-write-coordinator.js');
const A='Fictional A',day='2026-12-30',catalog=[A];
const clone=v=>JSON.parse(JSON.stringify(v));
const seed=()=>({peptides:{},customPeptides:{},plans:{},protocols:[],settings:{},profile:{},supplies:[],quickPlans:[{id:'qp-a',revision:2,status:'active',type:'flexible',weeklyTarget:2,compoundKey:A,startDate:day,endDate:null}]});
const cmd={planId:'qp-a',expectedRevision:2,bucket:'peptides',compoundKey:A,doseId:9,localDate:day,asOf:day};
const dose={id:9,date:day+'T12:00',dose:'1'};
const logOnly=()=>({status:'log_only',quickProtocolLogOnly:true,doses:[dose]});
const resolver=v=>v.slice(0,10);
let count=0;
function test(n,f){f();count++;console.log('PASS '+n);}
function slice(file,a,b){const src=fs.readFileSync('assets/js/'+file,'utf8'),i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,[file,a,b].join(' '));return src.slice(i,j);}
const reader=vm.createContext({dayKey:resolver,doseDayFor:(_,d)=>resolver(d.date),timeKeyOf:d=>d.slice(11,16),cmpSlotTime:(a,b)=>a.localeCompare(b)});
vm.runInContext([
 slice('03-nexus.js','function getEffectiveSchedule(','// ─── Multi-dose-per-day'),
 slice('03-nexus.js','function isCadenceDay(','// ─── Pause-interval engine'),
 slice('03-nexus.js','function getDayOccurrences(','// Day-level rollup'),
 slice('04-nexus.js','function nextDueDate(','function scheduleLabel('),
 slice('04-nexus.js','function scheduleLabel(','// ─── Shared dose unit normalizer'),
 slice('07-nexus.js','function getDoseStatus(','\nfunction ') 
].join('\n'),reader);
const read=(method,data,...args)=>{reader.data=data;reader.args=args;return clone(vm.runInContext(method==='getDoseStatus'?'getDoseStatus("Fictional A",data)':method+'(data,...args)',reader));};
test('history-only data emits no legacy owner; active and paused remain reserved',()=>{
 const s=seed();s.peptides[A]=logOnly();assert.deepEqual(projectOwners(s,catalog).map(x=>x.kind),['quick']);
 for(const status of ['active','paused','archived']){s.peptides[A]={status,doses:[]};assert.ok(projectOwners(s,catalog).some(x=>x.kind==='legacy'));}
});
test('ambiguous marker or any legacy cadence rejects instead of guessing',()=>{
 for(const common of [{quickProtocolLogOnly:false},{scheduleDays:7},{reschedules:[]},{enabled:true},{doses:null}]){
  const s=seed();s.peptides[A]={...logOnly(),...common};assert.throws(()=>projectOwners(s,catalog),/Ambiguous/);
 }
});
test('actual central schedule readers show no recurring cadence or next due',()=>{
 const r=logOnly();assert.equal(read('getEffectiveSchedule',r,day).dosesPerDay,0);assert.equal(read('isCadenceDay',r,day),false);assert.equal(read('nextDueDate',r),null);assert.equal(read('getDoseStatus',r).nextDueStr,null);assert.equal(read('scheduleLabel',r),'No legacy schedule');
});
test('actual day occurrences retain original log as adhoc taken and no other days',()=>{
 const r=logOnly();assert.deepEqual(read('getDayOccurrences',r,day).map(x=>[x.status,x.adhoc,x.dose.id]),[['taken',true,9]]);
 assert.deepEqual(read('getDayOccurrences',r,'2026-12-31'),[]);
});
const migrateContext=vm.createContext({defaultState:()=>seed(),PEPTIDES:{[A]:{}},reconcileDoseKitLinks:()=>{}});
vm.runInContext(slice('03-nexus.js','function migrate(d)','// "Since your last visit"'),migrateContext);
const migrate=s=>{migrateContext.input=clone(s);return clone(vm.runInContext('migrate(input)',migrateContext));};
test('actual migration keeps explicit status, marker, original dose and quick plan',()=>{
 const s=seed();s.peptides[A]=logOnly();const n=migrate(s);assert.deepEqual(n.peptides[A],s.peptides[A]);assert.deepEqual(n.quickPlans,s.quickPlans);
});
test('actual migration preserves both colliding buckets and ownership audit blocks',()=>{
 const s=seed();s.peptides[A]=logOnly();s.customPeptides[A]={status:'active',doses:[{id:10}]};
 const n=migrate(s);assert.deepEqual(n.peptides[A],s.peptides[A]);assert.deepEqual(n.customPeptides[A],s.customPeptides[A]);assert.throws(()=>projectOwners(n,catalog),/both storage buckets/);
});
const physical=vm.createContext({});
vm.runInContext(slice('01-nexus.js','function nexusPhysicalForm(','let _nexusBackedPhysicalDoseFailure='),physical);
function physicalPlanner(prior,mass=1){physical.prior=prior;physical.entry={name:A,builtin:true,dose:{...dose,trackingMode:'backed'},method:'SubQ',steps:[{kitId:1,vialId:2,mg:mass}],nativeUnit:'mg',expectedMassMg:mass};return clone(vm.runInContext('nexusPlanBackedPhysicalDose(prior,entry).next',physical));}
function fixture(){const s=seed();s.supplies=[{id:1,name:A,activeKit:true,preparationMethod:'Injectable',vials:[{id:2,status:'open',remainingMg:4}]}];return s;}
(async()=>{
 const s=fixture();let raw=JSON.stringify(s),writes=0;
 const writer=create({read:()=>raw,write:v=>{raw=v;writes++;},lock:async(_,f)=>f(),initialSnapshot:raw});
 const guarded=(state,command,planner)=>writer.transaction(state,prior=>({next:planQuickDose(prior,command,catalog,resolver,planner)}));
 const result=await guarded(s,cmd,physicalPlanner);assert.equal(writes,1);
 assert.equal(result.next.supplies[0].vials[0].remainingMg,3);
 assert.deepEqual(Object.keys(result.next.peptides[A]).sort(),['doses','quickProtocolLogOnly','status']);
 assert.equal(result.next.peptides[A].doses[0].quickPlanId,'qp-a');
 assert.equal(projectDay(result.next,{day,asOf:day},catalog).tracking[0].progress.count,1);
 count++;console.log('PASS actual physical dose planner within test-only locked adapter creates history-only record, exact debit and attribution atomically');
 const first=fixture();let raw2=JSON.stringify(first),writes2=0;
 const writer2=create({read:()=>raw2,write:v=>{raw2=v;writes2++;},lock:async(_,f)=>f(),initialSnapshot:raw2});
 await assert.rejects(()=>writer2.transaction(first,prior=>({next:planQuickDose(prior,cmd,catalog,resolver,n=>physicalPlanner(n,8))})),/Insufficient/);
 assert.equal(writes2,0);assert.deepEqual(JSON.parse(raw2),first);
 count++;console.log('PASS insufficient real physical planner result makes no history, container or stock write');
 for(const status of ['active','paused']){const t=fixture();t.peptides[A]={status,doses:[]};assert.throws(()=>planQuickDose(t,cmd,catalog,resolver,physicalPlanner),/reserved schedule owner/);}
 count++;console.log('PASS no existing active/paused schedule conversion');
 console.log(count+'/'+count+' log-only qualification checks PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
