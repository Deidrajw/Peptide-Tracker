'use strict';
const assert=require('node:assert/strict');
const {attributed,projectDay,annotateNewDose}=require('../tools/quick-plan-tracking.cjs');
const fs=require('node:fs'),vm=require('node:vm');
const A='Fictional A',B='Fictional B',catalog=[A,B],today='2026-12-30';
const clone=v=>JSON.parse(JSON.stringify(v));
const seed=(more={})=>({protocols:[],plans:{},peptides:{[A]:{status:'archived',doses:[{id:5,date:'2026-12-29',dose:'1'}]}},customPeptides:{},supplies:[{id:9,remaining:4}],quickPlans:[{id:'qp-a',compoundKey:A,status:'active',type:'flexible',weeklyTarget:3,startDate:'2026-12-28',endDate:'2027-01-02',revision:2,...more}]});
const log=(more={})=>({id:9,date:'2026-12-30T01:30',dose:'1',allocations:[{id:1},{id:2}],...more});
const command=(more={})=>({planId:'qp-a',expectedRevision:2,bucket:'peptides',compoundKey:A,doseId:9,localDate:today,asOf:today,...more});
const resolver=v=>v.slice(0,10);
const candidate=(s=seed(),d=log())=>{const n=clone(s);n.peptides[A].doses.push(d);return n;};
const tag=(s=seed(),n=candidate(s),cmd=command(),r=resolver)=>annotateNewDose(s,n,cmd,catalog,r);
const project=(s,day=today,asOf=today)=>projectDay(s,{day,asOf},catalog);
let count=0;
function test(label,fn){fn();count++;console.log('PASS '+label);}
test('fixed prospective dates inclusive, only selected weekdays, no retrospective events',()=>{
 const s=seed({type:'fixed',weeklyTarget:undefined,weekdays:[1,3,6]});
 assert.equal(project(s).fixed.length,1);
 assert.equal(project(s,'2027-01-02').fixed.length,1);
 for(const d of ['2026-12-28','2026-12-31','2027-01-03','2027-01-04'])assert.equal(project(s,d).fixed.length,0);
 assert.equal(project(s).fixed[0].dose,undefined);
});
test('planned, paused, ended, archived and draft never generate fixed tasks',()=>{
 for(const status of ['planned','paused','ended','archived','draft'])assert.equal(project(seed({status,type:'fixed',weeklyTarget:undefined,weekdays:[3]})).fixed.length,0);
});
test('planned due for lifecycle review, no implicit promotion',()=>{
 const s=seed({status:'planned'}),b=clone(s);
 assert.equal(project(s).tracking[0].needsLifecycleReview,true);assert.deepEqual(s,b);
 assert.equal(project(seed({status:'planned',startDate:'2027-01-01'})).tracking[0].needsLifecycleReview,false);
});
test('expired active plan flagged, not automatically ended',()=>{
 const s=seed({endDate:'2026-12-29'});assert.equal(project(s).tracking[0].needsLifecycleReview,true);assert.equal(s.quickPlans[0].status,'active');
});
test('flexible and as-needed no fixed tasks or inferred doses',()=>{
 for(const s of [seed(),seed({type:'as_needed',weeklyTarget:undefined})]){assert.equal(project(s).fixed.length,0);assert.equal(project(s).tracking[0].progress.count,0);}
});
test('one original dose with two allocations counts once; no inventory or legacy mutation',()=>{
 const s=seed(),n=candidate(s),before=clone(n),t=tag(s,n);
 assert.deepEqual(n,before);assert.equal(project(t).tracking[0].progress.count,1);assert.equal(project(t).history.length,1);
 const expected=clone(n);expected.peptides[A].doses[1].quickPlanId='qp-a';expected.peptides[A].doses[1].quickPlanLocalDate=today;assert.deepEqual(t,expected);
 assert.deepEqual(s.supplies,t.supplies);
});
test('trusted planner stock result is preserved exactly, not recalculated',()=>{
 const s=seed(),n=candidate(s);n.supplies[0].remaining=3;const t=tag(s,n);assert.deepEqual(t.supplies,n.supplies);
});
test('untagged history, vial allocations and same-compound doses do not count',()=>{
 const s=candidate();s.peptides[A].doses[1].allocations[0].quickPlanId='qp-a';assert.equal(attributed(s,catalog).length,0);
});
test('explicit history remains visible after pause, end and archive; no historical task inference',()=>{
 const s=tag();for(const status of ['paused','ended','archived']){s.quickPlans[0].status=status;assert.equal(project(s).history.length,1);assert.equal(project(s).fixed.length,0);}
});
test('undo removal lowers progress without synthetic reversal or extra records',()=>{
 const s=tag();s.peptides[A].doses.pop();assert.equal(project(s).tracking[0].progress.count,0);assert.equal(project(s).history.length,0);
});
test('day rollover uses real app resolver and frozen attribution day survives settings change',()=>{
 const code=fs.readFileSync('assets/js/04-nexus.js','utf8');
 const start=code.indexOf('const shiftedDayKey ='),end=code.indexOf('const dayKey =',start);
 const shift=vm.runInNewContext(code.slice(start,end)+';shiftedDayKey');
 const s=seed(),t=tag(s,candidate(s),command({localDate:'2026-12-29'}),d=>shift(d,4));
 assert.equal(project(t,'2026-12-29').history.length,1);t.settings={dayRolloverHour:0};assert.equal(project(t,'2026-12-29').history.length,1);
});
test('unknown, partial, draft, wrong compound and out-of-bounds tags fail closed',()=>{
 for(const mutate of [s=>s.peptides[A].doses[1].quickPlanId='missing',s=>delete s.peptides[A].doses[1].quickPlanLocalDate,s=>s.quickPlans[0].status='draft',s=>s.quickPlans[0].compoundKey=B,s=>s.peptides[A].doses[1].quickPlanLocalDate='2027-01-03',s=>s.peptides[A].doses[1].quickPlanLocalDate='2026-02-30']){const t=tag();mutate(t);assert.throws(()=>attributed(t,catalog));}
});
test('duplicate tagged or untagged same original ID rejects, including numeric/string alias',()=>{
 for(const duplicate of [log(),{...log(),id:'9',quickPlanId:'qp-a',quickPlanLocalDate:today}]){const t=tag();t.peptides[A].doses.push(duplicate);assert.throws(()=>attributed(t,catalog),/Duplicate/);}
});
test('new attribution rejects stale or wrong plan, wrong day and future/backdated outside boundaries',()=>{
 for(const cmd of [command({expectedRevision:1}),command({planId:'missing'}),command({compoundKey:B}),command({localDate:'2026-12-27'}),command({localDate:'2026-12-31'}),command({localDate:'2026-12-29'})])assert.throws(()=>tag(seed(),candidate(),cmd));
});
test('new attribution rejects planned, paused, ended, archived and draft plans',()=>{
 for(const status of ['planned','paused','ended','archived','draft']){const s=seed({status});assert.throws(()=>tag(s,candidate(s)));}
});
test('no new implicit legacy owner or log container',()=>{
 const s=seed();delete s.peptides[A];const n=clone(s);n.peptides[A]={enabled:true,scheduleDays:7,doses:[log()]};assert.throws(()=>tag(s,n),/reserved schedule owner/);
 n.peptides[A].status='archived';assert.throws(()=>tag(s,n),/Existing non-reserving/);
});
test('no previous record edit, relink, second new dose or draft mutation',()=>{
 for(const mutate of [n=>n.peptides[A].doses[0].dose='2',n=>n.peptides[A].doses[0].quickPlanId='qp-a',n=>n.peptides[A].doses.push(log({id:10})),n=>n.quickPlans[0].revision++,n=>n.peptides[A].doses[1].quickPlanId='qp-a']){const s=seed(),n=candidate(s);mutate(n);assert.throws(()=>tag(s,n));}
});
test('custom compound canonical bucket supports same contract',()=>{
 const s=seed();s.customPeptides[A]=s.peptides[A];delete s.peptides[A];const n=clone(s);n.customPeptides[A].doses.push(log());
 const t=tag(s,n,command({bucket:'customPeptides'}));assert.equal(project(t).tracking[0].progress.count,1);
});
test('invalid projection date and competing owner reject; no snapshots changed',()=>{
 const s=seed(),b=clone(s);assert.throws(()=>project(s,'2026-02-30'));assert.deepEqual(s,b);
 s.protocols.push({id:1,status:'active',compounds:[{name:A}]});assert.throws(()=>project(s),/reserved schedule owner/);
});
(async()=>{
 const {create}=require('../assets/js/nexus-write-coordinator.js');
 const src=fs.readFileSync('assets/js/01-nexus.js','utf8');
 const start=src.indexOf('async function nexusCommitUntrackedDose('),end=src.indexOf('/* Physical product classification',start);
 assert.ok(start>=0&&end>start);
 for(const existing of [true,false]){
  const s=seed();if(!existing)delete s.peptides[A];
  let raw=JSON.stringify(s),writes=0;
  const writer=create({read:()=>raw,write:v=>{raw=v;writes++;},lock:async(_,f)=>f(),initialSnapshot:raw});
  const adapted={expected:writer.expected,transaction:(snapshot,transform)=>writer.transaction(clone(snapshot),prior=>{
   const proposed=clone(transform(clone(prior)).next);
   return {next:tag(prior,proposed)};
  })};
  const context=vm.createContext({state:clone(s),_demoActive:false,_nexusLastSavedSnapshot:null,PEPTIDES:{[A]:{}},
   cfg:()=>({defaultSchedule:7}),dayKey:resolver,nexusWriter:()=>adapted,console:{error:()=>{}},showErrorBanner:()=>{},showSaveWarning:()=>{}});
  vm.runInContext(src.slice(start,end),context);
  context.name=A;context.dose=log();
  const result=await vm.runInContext('nexusCommitUntrackedDose(name,dose,false)',context);
  assert.equal(result,existing);assert.equal(writes,existing?1:0);
  if(existing){const t=JSON.parse(raw);assert.equal(project(t).tracking[0].progress.count,1);assert.deepEqual(t.supplies,s.supplies);}
  else assert.deepEqual(JSON.parse(raw),s);
  count++;console.log('PASS actual untracked writer / experimental adapter '+(existing?'attributes new log atomically':'rejects implicit owner without write'));
 }
 console.log(count+'/'+count+' Quick Protocol tracking contract checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
