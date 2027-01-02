'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {planDraftChange}=require('../tools/quick-plan-persistence.cjs');
const {assertQuickOwnership,assertOrdinaryTransition,planActivation,saveActivation,planLifecycle,saveLifecycle}=require('../tools/quick-plan-activation.cjs');
const {create}=require('../assets/js/nexus-write-coordinator.js');
const A='Fictional A',B='Fictional B',catalog=[A,B],date='2026-12-30';
const copy=v=>JSON.parse(JSON.stringify(v));
const seed=()=>({peptides:{},customPeptides:{},protocols:[],plans:{goals:[{id:1}]},supplies:[{id:1,remaining:9}],dailyLogs:[{id:1}],supplementLogs:[{id:2}],settings:{theme:'light'}});
const draft=(more={})=>({id:'qp-a',compoundKey:A,type:'flexible',status:'draft',startDate:date,endDate:null,weeklyTarget:2,name:'Fictional tracking',notes:'',...more});
const add=(s,d=draft())=>planDraftChange(s,{kind:'create-draft',draft:d},catalog).next;
const command=(more={})=>({kind:'activate-draft',planId:'qp-a',expectedRevision:1,asOf:date,...more});
const activate=(s=add(seed()))=>planActivation(s,command(),catalog).next;
let count=0;
async function test(name,fn){await fn();count++;console.log('PASS '+name);}
function harness(s,{quota=false,noLock=false,readback=false}={}){
 let raw=JSON.stringify(s),writes=0;
 const writer=create({read:()=>raw,write:v=>{if(quota)throw Error('quota');writes++;raw=readback?'{}':v;},lock:noLock?null:async(_,f)=>f(),initialSnapshot:raw});
 return {writer,raw:()=>raw,writes:()=>writes,external:v=>{raw=JSON.stringify(v)}};
}
function ordinary(h,s,next,c=catalog){return h.writer.transaction(s,prior=>{assertOrdinaryTransition(prior,next,c);return {next};});}
(async()=>{
 await test('today activation changes only status and revision; no history, schedules or inventory',()=>{
  const s=add(seed()),before=copy(s),r=planActivation(s,command(),catalog);
  assert.equal(r.plan.status,'active');assert.equal(r.plan.revision,2);assert.deepEqual(s,before);
  const expected=copy(before);expected.quickPlans[0].status='active';expected.quickPlans[0].revision=2;assert.deepEqual(r.next,expected);
 });
 await test('future start reserves planned owner without changing chosen dates',()=>{
  const s=add(seed(),draft({startDate:'2027-01-02',endDate:'2027-01-02'})),r=planActivation(s,command(),catalog);
  assert.equal(r.plan.status,'planned');assert.equal(r.plan.startDate,'2027-01-02');assert.equal(r.plan.endDate,'2027-01-02');
 });
 await test('fixed and as-needed identities are retained, no automatic schedule/time/dose',()=>{
  for(const d of [draft({type:'fixed',weekdays:[1,3],weeklyTarget:undefined}),draft({type:'as_needed',weeklyTarget:undefined})]){
   const s=add(seed(),copy(d)),r=planActivation(s,command(),catalog);
   assert.equal(r.plan.type,d.type);assert.equal(r.plan.dose,undefined);assert.equal(r.plan.times,undefined);
  }
 });
 await test('past start, expired dates and invalid calendar day reject',()=>{
  const s=add(seed(),draft({startDate:'2026-12-29',endDate:'2026-12-29'}));
  assert.throws(()=>planActivation(s,command(),catalog),/start date/);
  for(const asOf of ['2026-02-30','2026-2-3','2026-12-30T00:00:00Z',null])assert.throws(()=>planActivation(add(seed()),command({asOf}),catalog));
 });
 await test('stale revision, repeat activation, missing ID and extra fields reject',()=>{
  for(const cmd of [command({expectedRevision:2}),command({planId:'qp-missing'}),command({next:seed()}),command({kind:'resume'})])assert.throws(()=>planActivation(add(seed()),cmd,catalog));
  assert.throws(()=>planActivation(activate(),command({expectedRevision:2}),catalog));
 });
 await test('existing full planned active in-progress paused reservations block activation',()=>{
  for(const status of ['planned','active','in_progress','paused']){
   const s=add(seed());s.protocols=[{id:7,status,compounds:[{name:A}]}];assert.throws(()=>planActivation(s,command(),catalog),/reserved schedule owner/);
  }
 });
 await test('existing active, paused and status-less legacy records block activation conservatively',()=>{
  for(const bucket of ['peptides','customPeptides'])for(const record of [{status:'active'},{status:'paused'},{doses:[]}]){
   const s=add(seed());s[bucket][A]=record;assert.throws(()=>planActivation(s,command(),catalog),/reserved schedule owner/);
  }
 });
 await test('other Quick Protocol reserved statuses block but unrelated legacy overlaps are preserved',()=>{
  for(const status of ['planned','active','paused']){
   const s=add(add(seed()),draft({id:'qp-b'}));s.quickPlans[1].status=status;assert.throws(()=>planActivation(s,command(),catalog),/reserved schedule owner/);
  }
  const s=add(seed());s.protocols=[{id:1,status:'active',compounds:[{name:B}]}];s.peptides[B]={status:'active',doses:[{id:10}]};
  const r=planActivation(s,command(),catalog);assert.deepEqual(r.next.protocols,s.protocols);assert.deepEqual(r.next.peptides,s.peptides);
 });
 await test('ended/full completed and archived legacy do not reserve; historical records unchanged',()=>{
  const s=add(seed());s.protocols=[{id:5,status:'completed',compounds:[{name:A}]}];s.peptides[A]={status:'archived',doses:[{id:77,dose:1}]};
  const r=planActivation(s,command(),catalog);assert.deepEqual(r.next.peptides,s.peptides);assert.deepEqual(r.next.protocols,s.protocols);
 });
 await test('unexpected attributed history and empty Full Protocol identity collision reject',()=>{
  const s=add(seed());s.peptides[A]={status:'archived',doses:[{id:2,quickPlanId:'qp-a'}]};assert.throws(()=>planActivation(s,command(),catalog),/attributed history/);
  const t=add(seed());t.protocols=[{id:'qp-a',status:'draft',compounds:[]}];assert.throws(()=>planActivation(t,command(),catalog),/identity/);
 });
 await test('unknown owner, alias ambiguity and incomplete projection fail closed',()=>{
  for(const mutate of [s=>delete s.protocols,s=>s.protocols=[{id:1,status:'mystery',compounds:[]}],s=>s.customPeptides[A]={status:'mystery'}]){
   const s=add(seed());mutate(s);assert.throws(()=>planActivation(s,command(),catalog));
  }
  assert.throws(()=>planActivation(add(seed()),command(),[A,A.toLowerCase()]));
 });
 await test('reverse guard leaves existing full/legacy overlap untouched without reserved quick',()=>{
  const s=add(seed());s.protocols=[{id:7,status:'active',compounds:[{name:A}]}];s.peptides[A]={status:'active'};
  const t=copy(s);t.settings.theme='dark';assert.equal(assertOrdinaryTransition(s,t,catalog),true);
 });
 await test('reverse guard blocks Full create, planned, start now, resume and compound edit',()=>{
  for(const status of ['planned','active','in_progress','paused']){
   const s=activate(),t=copy(s);t.protocols=[{id:7,status,compounds:[{name:A}]}];assert.throws(()=>assertOrdinaryTransition(s,t,catalog),/reserved schedule owner/);
   const p=activate();p.protocols=[{id:9,status:'draft',compounds:[{name:A}]}];const n=copy(p);n.protocols[0].status=status;assert.throws(()=>assertOrdinaryTransition(p,n,catalog));
   const b=activate();b.protocols=[{id:9,status:'active',compounds:[{name:B}]}];const e=copy(b);e.protocols[0].compounds.push({name:A});assert.throws(()=>assertOrdinaryTransition(b,e,catalog));
  }
 });
 await test('reverse guard blocks legacy creation, resume, and implicit dose schedule creation',()=>{
  for(const bucket of ['peptides','customPeptides']){
   const s=activate(),n=copy(s);n[bucket][A]={enabled:true,scheduleDays:7,doses:[{id:1}]};assert.throws(()=>assertOrdinaryTransition(s,n,catalog));
   const p=activate();p[bucket][A]={status:'archived',doses:[]};const t=copy(p);t[bucket][A].status='active';assert.throws(()=>assertOrdinaryTransition(p,t,catalog));
  }
 });
 await test('reverse guard preserves reserved Quick owner through paused and future planned status',()=>{
  for(const status of ['planned','paused']){
   const s=activate();s.quickPlans[0].status=status;const t=copy(s);t.peptides[A]={status:'active'};assert.throws(()=>assertOrdinaryTransition(s,t,catalog));
  }
 });
 await test('unrelated writes allowed with reserved Quick owner and no conflict',()=>{
  const s=activate(),t=copy(s);t.settings.theme='dark';t.peptides[B]={status:'active',doses:[{id:2}]};assert.equal(assertOrdinaryTransition(s,t,catalog),true);
 });
 await test('ordinary save cannot remove, modify, insert or swap Quick records',()=>{
  const s=activate();
  for(const mutate of [t=>delete t.quickPlans,t=>t.quickPlans=[],t=>t.quickPlans[0].status='ended',t=>t.quickPlans[0].compoundKey=B,t=>t.quickPlans.push(draft({id:'qp-b',revision:1})),t=>t.plans.quickPlans=[]]){
   const t=copy(s);mutate(t);assert.throws(()=>assertOrdinaryTransition(s,t,catalog));
  }
 });
 await test('reserved Quick collision with empty Full draft and corrupted owner state blocked',()=>{
  const s=activate();s.protocols=[{id:'qp-a',status:'draft',compounds:[]}];assert.throws(()=>assertQuickOwnership(s,catalog),/identity/);
  for(const mutate of [t=>t.quickPlans=null,t=>t.quickPlans[0].revision=0,t=>t.quickPlans.push(copy(t.quickPlans[0])),t=>delete t.protocols]){
   const t=activate();mutate(t);assert.throws(()=>assertQuickOwnership(t,catalog));
  }
 });
 await test('actual coordinator activation writes once after exact snapshot check',async()=>{
  const s=add(seed()),h=harness(s),before=copy(s),r=await saveActivation(h.writer,s,command(),catalog);assert.equal(h.writes(),1);assert.deepEqual(JSON.parse(h.raw()),r.next);assert.deepEqual(s,before);
 });
 await test('stale durable state, no lock and quota reject without overwriting saved state',async()=>{
  const s=add(seed()),h=harness(s);const external=copy(s);external.settings.theme='dark';h.external(external);
  await assert.rejects(saveActivation(h.writer,s,command(),catalog));assert.equal(h.writes(),0);assert.deepEqual(JSON.parse(h.raw()),external);
  for(const flags of [{quota:true},{noLock:true}]){const g=harness(s,flags);await assert.rejects(saveActivation(g.writer,s,command(),catalog));assert.equal(g.writes(),0);assert.deepEqual(JSON.parse(g.raw()),s);}
 });
 await test('uncertain readback rejects and blocks repeated activation',async()=>{
  const s=add(seed()),h=harness(s,{readback:true});await assert.rejects(saveActivation(h.writer,s,command(),catalog));assert.equal(h.writes(),1);assert.equal(h.writer.status().blocked,true);await assert.rejects(saveActivation(h.writer,s,command(),catalog));assert.equal(h.writes(),1);
 });
 await test('activation conflict and reverse guard rejection inside actual lock write nothing',async()=>{
  const s=add(seed());s.peptides[A]={status:'active',doses:[]};const h=harness(s);await assert.rejects(saveActivation(h.writer,s,command(),catalog));assert.equal(h.writes(),0);
  const p=activate(),t=copy(p);t.peptides[A]={enabled:true,scheduleDays:7,doses:[{id:99}]};t.supplies[0].remaining=2;
  const g=harness(p);await assert.rejects(ordinary(g,p,t));assert.equal(g.writes(),0);assert.deepEqual(JSON.parse(g.raw()),p);
 });
 await test('ordinary compatible proposed state commits via real coordinator',async()=>{
  const s=activate(),t=copy(s);t.settings.theme='dark';const h=harness(s);await ordinary(h,s,t);assert.equal(h.writes(),1);assert.deepEqual(JSON.parse(h.raw()),t);
 });
 await test('activation intent is captured before awaiting lock',async()=>{
  const s=add(seed()),cmd=command();let raw=JSON.stringify(s),release;
  const writer=create({read:()=>raw,write:v=>{raw=v},initialSnapshot:raw,lock:async(_,f)=>{await new Promise(r=>{release=r});return f();}});
  const promise=saveActivation(writer,s,cmd,catalog);cmd.planId='qp-invalid';release();const result=await promise;assert.equal(result.plan.id,'qp-a');
 });
 await test('actual Full Protocol sync creates a second owner; reverse contract rejects candidate',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../assets/js/03-nexus.js'),'utf8');
  const a=src.indexOf('function convertBuilderSchedule('),b=src.indexOf('// Read-only protocol association:',a);
  assert.ok(a>=0&&b>a);const prior=activate(),next=copy(prior);
  const context=vm.createContext({state:next,PEPTIDES:{[A]:{}},localDate:()=>date});
  vm.runInContext(src.slice(a,b),context);
  context.proto={id:8,status:'active',startDate:date,schedule:{type:'Weekly',days:[1]},compounds:[{name:A}]};
  next.protocols.push(context.proto);vm.runInContext('syncProtocolToCompoundData(proto)',context);
  assert.ok(next.peptides[A]);assert.throws(()=>assertOrdinaryTransition(prior,copy(next),catalog),/reserved schedule owner/);
  assert.equal(prior.peptides[A],undefined);
 });
 await test('actual scoped compound status resume candidate conflicts with reserved Quick owner',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../assets/js/01-nexus.js'),'utf8');
  const a=src.indexOf('function nexusPlanScopedStateChange('),b=src.indexOf('async function nexusCommitScopedStateChange(',a);
  assert.ok(a>=0&&b>a);
  // A deliberately conflicting imported snapshot illustrates why activation must
  // block unknown or overlapping legacy state and why resume must be reviewed.
  const prior=activate();prior.peptides[A]={status:'paused',doses:[]};
  const context=vm.createContext({prior,op:{kind:'compound-status',name:A,builtin:true,from:'paused',to:'active',at:'2026-12-30T12:00:00.000Z'}});
  vm.runInContext(src.slice(a,b),context);
  const proposed=copy(vm.runInContext('nexusPlanScopedStateChange(prior,op).next',context));
  assert.equal(proposed.peptides[A].status,'active');assert.throws(()=>assertOrdinaryTransition(prior,proposed,catalog));
  assert.equal(prior.peptides[A].status,'paused');
 });
 await test('actual untracked Log Dose rejects missing explicit intent with experimental adapter also present',async()=>{
  const src=fs.readFileSync(path.join(__dirname,'../assets/js/01-nexus.js'),'utf8');
  const a=src.indexOf('function nexusPlanQuickAwareDose('),b=src.indexOf('/* Physical product classification',a);
  assert.ok(a>=0&&b>a);
  const prior=activate(),h=harness(prior);
  // Test-only adapter. The application is NOT wired to this guard.
  const wrapped={expected:h.writer.expected,transaction:(s,transform)=>h.writer.transaction(copy(s),async snapshot=>{
   const result=await transform(copy(snapshot));assertOrdinaryTransition(snapshot,copy(result.next),catalog);return copy(result);
  })};
  const context=vm.createContext({state:copy(prior),PEPTIDES:{[A]:{}},cfg:()=>({defaultSchedule:7}),_demoActive:false,
   nexusWriter:()=>wrapped,console:{error:()=>{}},showSaveWarning:()=>{},showErrorBanner:()=>{},dose:{id:99,date:date,dose:1},name:A});
  vm.runInContext(src.slice(a,b),context);
  assert.equal(await vm.runInContext('nexusCommitUntrackedDose(name,dose,false)',context),false);
  assert.equal(h.writes(),0);assert.deepEqual(JSON.parse(h.raw()),prior);assert.deepEqual(copy(context.state),prior);
 });
 const lifecycle=(s,kind,asOf=date,extra={})=>planLifecycle(s,{kind,planId:'qp-a',expectedRevision:s.quickPlans[0].revision,asOf,...extra},catalog).next;
 await test('planned promotion is explicit and respects original dates; no retrospective schedule or log changes',()=>{
  const s=add(seed(),draft({startDate:'2027-01-02',endDate:'2027-01-10'})),planned=planActivation(s,command(),catalog).next;
  assert.throws(()=>lifecycle(planned,'start-planned','2027-01-01'));assert.throws(()=>lifecycle(planned,'start-planned','2027-01-11'));
  const active=lifecycle(planned,'start-planned','2027-01-03');assert.equal(active.quickPlans[0].status,'active');assert.equal(active.quickPlans[0].startDate,'2027-01-02');assert.equal(active.quickPlans[0].endDate,'2027-01-10');
  const unchanged=copy(active);unchanged.quickPlans=planned.quickPlans;assert.deepEqual(unchanged,planned);
 });
 await test('pause and resume preserve owner, revision, explicit pause dates and all history',()=>{
  const s=activate();s.peptides[A]={status:'log_only',quickProtocolLogOnly:true,doses:[{id:10,quickPlanId:'qp-a',quickPlanLocalDate:date,date:date+'T12:00'}]};
  const paused=lifecycle(s,'pause',date);assert.equal(paused.quickPlans[0].status,'paused');
  const conflict=copy(paused);conflict.protocols.push({id:8,status:'active',compounds:[{name:A}]});assert.throws(()=>assertOrdinaryTransition(paused,conflict,catalog));
  const resumed=lifecycle(paused,'resume','2027-01-02');const events=resumed.quickPlans[0].lifecycleEvents;
  assert.deepEqual(events.map(e=>[e.from,e.to,e.day]),[['active','paused',date],['paused','active','2027-01-02']]);assert.equal(resumed.quickPlans[0].revision,4);
  assert.deepEqual(resumed.peptides,s.peptides);assert.deepEqual(resumed.supplies,s.supplies);
 });
 await test('end and archive preserve original chosen dates, linked history, and release reservation',()=>{
  const s=activate(),ended=lifecycle(s,'end',date),archived=lifecycle(ended,'archive','2027-01-01');
  assert.equal(archived.quickPlans[0].status,'archived');assert.equal(archived.quickPlans[0].startDate,date);assert.equal(archived.quickPlans[0].endDate,null);
  const ordinary=copy(ended);ordinary.protocols.push({id:9,status:'active',compounds:[{name:A}]});assert.equal(assertOrdinaryTransition(ended,ordinary,catalog),true);
  assert.throws(()=>lifecycle(archived,'resume','2027-01-02'));assert.throws(()=>lifecycle(ended,'start-planned',date));
 });
 await test('invalid action, stale revision, reversed dates, malformed chain and competing owner reject',()=>{
  const s=activate(),paused=lifecycle(s,'pause','2027-01-02');
  for(const [source,kind,day,extra] of [[s,'resume',date,{}],[s,'pause',date,{expectedRevision:1}],[paused,'resume',date,{}],[paused,'resume','2027-02-30',{}]])assert.throws(()=>lifecycle(source,kind,day,extra));
  const bad=copy(paused);bad.quickPlans[0].lifecycleEvents[0].to='ended';assert.throws(()=>lifecycle(bad,'resume','2027-01-03'));
  const conflict=copy(paused);conflict.protocols.push({id:9,status:'active',compounds:[{name:A}]});assert.throws(()=>lifecycle(conflict,'end','2027-01-03'));
 });
 await test('pure lifecycle transaction preserves caller, blocks stale tab and quota',async()=>{
  const s=activate(),h=harness(s),cmd={kind:'pause',planId:'qp-a',expectedRevision:2,asOf:date};
  const r=await saveLifecycle(h.writer,s,cmd,catalog);assert.equal(h.writes(),1);assert.equal(r.plan.status,'paused');assert.equal(s.quickPlans[0].status,'active');
  for(const flags of [{quota:true},{noLock:true}]){const q=harness(s,flags);await assert.rejects(saveLifecycle(q.writer,s,cmd,catalog));assert.equal(q.writes(),0);}
  const stale=harness(s),other=copy(s);other.dailyLogs.push({id:99});stale.external(other);await assert.rejects(saveLifecycle(stale.writer,s,cmd,catalog));assert.equal(stale.writes(),0);assert.deepEqual(JSON.parse(stale.raw()),other);
 });
 console.log('Quick Protocol isolated activation/ownership: '+count+'/'+count+' PASS; no runtime activation; scoped actual writer checks separately qualified.');
})().catch(e=>{console.error(e);process.exitCode=1;});
