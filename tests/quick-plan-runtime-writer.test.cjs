'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A='Fictional A',B='Fictional B',today='2026-12-30';
const clone=v=>JSON.parse(JSON.stringify(v));
const src=fs.readFileSync('assets/js/01-nexus.js','utf8');
const bundle=fs.readFileSync('assets/js/11-nexus.js','utf8');
const dates=fs.readFileSync('assets/js/04-nexus.js','utf8');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i);return s.slice(i,j);};
const seed=()=>({peptides:{},customPeptides:{},protocols:[],plans:{},settings:{dayRolloverHour:4},quickPlans:[{id:'qp-a',revision:2,status:'active',type:'flexible',weeklyTarget:2,compoundKey:A,startDate:today,endDate:null}],supplies:[{id:1,name:A,activeKit:true,preparationMethod:'Injectable',vials:[{id:2,status:'open',remainingMg:4}]}],dailyLogs:[{id:100}]});
const intent={planId:'qp-a',expectedRevision:2},dose={id:9,date:today+'T12:00',dose:'1',trackingMode:'untracked'};
const entry={name:A,builtin:true,dose:{...dose,trackingMode:'backed'},method:'SubQ',steps:[{kitId:1,vialId:2,mg:1}],nativeUnit:'mg',expectedMassMg:1};
function harness(s,{demo=false,quota=false,lock=null}={}){
 let raw=JSON.stringify(s),writes=0;
 const c=vm.createContext({raw,stateJSON:raw,_demoActive:demo,_nexusLastSavedSnapshot:null,PEPTIDES:{[A]:{},[B]:{}},LIBRARY:[],cfg:()=>({defaultSchedule:7}),console:{error:()=>{}},showSaveWarning:()=>{},showErrorBanner:()=>{},read:()=>raw,write:v=>{if(quota)throw Error('quota');raw=v;writes++;},lock:lock||((_,f)=>f())});
 vm.runInContext(`const OriginalDate=Date; Date=class extends OriginalDate {constructor(...a){super(...(a.length?a:['2026-12-30T19:00:00Z']))}static now(){return new OriginalDate('2026-12-30T19:00:00Z').getTime();}};let state=JSON.parse(stateJSON);`,c);
 vm.runInContext(fs.readFileSync('assets/js/nexus-write-coordinator.js','utf8'),c);
 vm.runInContext('const writer=NexusWriteCoordinator.create({read,write,lock,initialSnapshot:raw});function nexusWriter(){return writer;}',c);
 vm.runInContext(slice(dates,'const shiftedDayKey =','const dayKey =')+';const dayKey=d=>shiftedDayKey(d,4)',c);
 vm.runInContext(slice(bundle,'// BEGIN GENERATED QUICK PLANS DOMAIN','// END GENERATED QUICK PLANS DOMAIN'),c);
 vm.runInContext(slice(src,'function nexusPlanQuickAwareDose(','function enterDemoMode('),c);
 function call(kind,d=dose,i=intent,editing=false){
  c.inputJSON=JSON.stringify(d);c.intentJSON=JSON.stringify(i??null);c.editing=editing;c.name=d.name||A;
  return vm.runInContext(kind==='untracked'?'nexusCommitUntrackedDose(name,JSON.parse(inputJSON),editing,JSON.parse(intentJSON))':'nexusCommitBackedPhysicalDose(JSON.parse(inputJSON),JSON.parse(intentJSON))',c);
 }
 return {call,raw:()=>JSON.parse(raw),state:()=>clone(vm.runInContext('state',c)),writes:()=>writes,external:v=>{raw=JSON.stringify(v)},c};
}
let count=0;
async function test(n,f){await f();count++;console.log('PASS '+n);}
(async()=>{
 await test('real untracked commit creates exact history-only record and attributes it in one durable write',async()=>{
  const h=harness(seed());assert.equal(await h.call('untracked'),true);const s=h.raw();assert.equal(h.writes(),1);assert.equal(s.peptides[A].status,'log_only');assert.equal(s.peptides[A].doses[0].quickPlanId,'qp-a');assert.equal(s.peptides[A].doses[0].quickPlanLocalDate,today);assert.deepEqual(s.supplies,seed().supplies);
 });
 await test('real backed commit returns annotated exact original and atomically debits original vial',async()=>{
  const h=harness(seed());const r=await h.call('backed',entry);assert.equal(r.dose.quickPlanId,'qp-a');assert.equal(h.writes(),1);assert.equal(h.raw().supplies[0].vials[0].remainingMg,3);assert.equal(h.raw().peptides[A].doses[0].allocations[0].vialId,2);
 });
 await test('ordinary untracked/backed calls on reserved compound stop before a write',async()=>{
  for(const [kind,d] of [['untracked',dose],['backed',entry]]){const h=harness(seed());assert.equal(await h.call(kind,d,null),kind==='untracked'?false:null);assert.equal(h.writes(),0);assert.deepEqual(h.raw(),seed());}
 });
 await test('unrelated legacy logging still succeeds without intent and does not touch quick collection',async()=>{
  const h=harness(seed());assert.equal(await h.call('untracked',{...dose,name:B},null),true);assert.equal(h.raw().peptides[B].scheduleDays,7);assert.deepEqual(h.raw().quickPlans,seed().quickPlans);
 });
 await test('draft, planned, paused, ended or stale revision cannot be silently attributed',async()=>{
  for(const status of ['draft','planned','paused','ended']){const s=seed();s.quickPlans[0].status=status;const h=harness(s);assert.equal(await h.call('untracked'),false);assert.equal(h.writes(),0);}
  const h=harness(seed());assert.equal(await h.call('backed',entry,{...intent,expectedRevision:1}),null);assert.equal(h.writes(),0);
 });
 await test('insufficient stock, unknown exact vial and duplicate ID reject without any state mutation',async()=>{
  for(const e of [{...entry,steps:[{kitId:1,vialId:2,mg:8}],expectedMassMg:8},{...entry,steps:[{kitId:1,vialId:999,mg:1}]}]){const h=harness(seed());assert.equal(await h.call('backed',e),null);assert.deepEqual(h.raw(),seed());assert.equal(h.writes(),0);}
  const h=harness(seed());assert.equal(await h.call('untracked'),true);const saved=h.raw();assert.equal(await h.call('untracked'),false);assert.equal(h.writes(),1);assert.deepEqual(h.raw(),saved);
 });
 await test('date rollover binds explicit logical day, original time retained; backdated and future dates reject',async()=>{
  const h=harness(seed());assert.equal(await h.call('untracked',{...dose,date:'2026-12-31T01:30'}),true);assert.equal(h.raw().peptides[A].doses[0].date,'2026-12-31T01:30');assert.equal(h.raw().peptides[A].doses[0].quickPlanLocalDate,today);
  for(const date of ['2026-12-29T12:00','2026-12-31T12:00']){const q=harness(seed());assert.equal(await q.call('untracked',{...dose,date}),false);assert.equal(q.writes(),0);}
 });
 await test('editing a tagged dose, raw tag injection and competing active legacy owner block',async()=>{
  const h=harness(seed());await h.call('untracked');assert.equal(await h.call('untracked',dose,intent,true),false);assert.equal(await h.call('untracked',dose,null,true),false);assert.equal(h.writes(),1);
  const bad=harness(seed());assert.equal(await bad.call('untracked',{...dose,quickPlanId:'qp-a'},null),false);assert.equal(bad.writes(),0);
  const s=seed();s.peptides[A]={status:'active',doses:[]};const q=harness(s);assert.equal(await q.call('backed',entry),null);assert.deepEqual(q.raw(),s);
 });
 await test('quota and competing tab leave in-memory and durable state without new dose',async()=>{
  const h=harness(seed(),{quota:true});assert.equal(await h.call('backed',entry),null);assert.deepEqual(h.state(),seed());assert.equal(h.writes(),0);
  const q=harness(seed());const newer=seed();newer.dailyLogs.push({id:101});q.external(newer);assert.equal(await q.call('untracked'),false);assert.deepEqual(q.raw(),newer);assert.equal(q.writes(),0);
 });
 await test('DEMO uses same plan, never touches real storage',async()=>{
  const h=harness(seed(),{demo:true});const r=await h.call('backed',entry);assert.equal(r.dose.quickPlanId,'qp-a');assert.equal(h.state().supplies[0].vials[0].remainingMg,3);assert.equal(h.writes(),0);assert.deepEqual(h.raw(),seed());
 });
 await test('tagged backed correction and undo blocked pending scoped attribution correction',async()=>{
  const h=harness(seed());await h.call('backed',entry);const saved=h.raw();
  for(const operation of ['edit','undo']){h.c.correction=JSON.stringify({name:A,builtin:true,doseId:9,operation,nativeUnit:'mg',patch:{dose:'2'}});assert.equal(await vm.runInContext('nexusCommitBackedDoseChange(JSON.parse(correction))',h.c),null);assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);}
 });
 console.log(count+'/'+count+' real runtime writer contract checks PASS; no UI activation');
})().catch(e=>{console.error(e);process.exitCode=1;});
