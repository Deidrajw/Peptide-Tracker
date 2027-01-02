'use strict';
const assert=require('node:assert/strict');
const {projectOwners,planDraftChange,previewActivation,saveDraft}=require('../tools/quick-plan-persistence.cjs');
const {create}=require('../assets/js/nexus-write-coordinator.js');
const A='Fictional A',B='Fictional B',catalog=[A,B];
const seed=()=>({version:1,peptides:{},customPeptides:{},protocols:[],plans:{goals:[{id:1}],research:[],shopping:[],untouched:'keep'},supplies:[{id:1,remaining:9}],dailyLogs:[{id:1}],settings:{theme:'dark'}});
const draft={id:'qp-fictional',compoundKey:A,type:'flexible',status:'draft',startDate:'2026-12-23',endDate:null,weeklyTarget:2,name:'Example',notes:''};
const op={kind:'create-draft',draft};
const saved=()=>planDraftChange(seed(),op,catalog).next;
const copy=x=>JSON.parse(JSON.stringify(x));
let count=0;
async function test(name,fn){await fn();count++;console.log('PASS '+name);}
function harness(s,options={}){
  let raw=JSON.stringify(s),writes=0;
  const writer=create({read:()=>raw,write:v=>{if(options.quota)throw Error('quota');writes++;raw=options.readbackMismatch?'{}':v;},lock:options.noLock?null:async(_,f)=>f(),initialSnapshot:raw});
  return {writer,writes:()=>writes,raw:()=>raw,external:v=>{raw=JSON.stringify(v)}};
}
(async()=>{
 await test('new draft only changes additive top-level collection',()=>{const s=seed(),before=copy(s),r=planDraftChange(s,op,catalog);assert.deepEqual(s,before);assert.equal(r.plan.revision,1);const actual=copy(r.next);delete actual.quickPlans;assert.deepEqual(actual,before);});
 await test('existing notes and plans untouched, one scoped edit increases revision',()=>{const s=saved(),before=copy(s),r=planDraftChange(s,{kind:'edit-draft',expectedRevision:1,draft:{...draft,notes:'edited'}},catalog);assert.equal(r.plan.revision,2);assert.equal(r.plan.notes,'edited');assert.deepEqual(s,before);assert.equal(r.next.quickPlans.length,1);});
 await test('duplicate create and stale edit rejected',()=>{const s=saved();assert.throws(()=>planDraftChange(s,op,catalog));assert.throws(()=>planDraftChange(s,{kind:'edit-draft',expectedRevision:2,draft},catalog));});
 await test('draft cannot edit compound or status',()=>{assert.throws(()=>planDraftChange(saved(),{kind:'edit-draft',expectedRevision:1,draft:{...draft,compoundKey:B}},catalog));assert.throws(()=>planDraftChange(seed(),{kind:'create-draft',draft:{...draft,status:'active'}},catalog));});
 await test('unsupported fields cannot smuggle writes',()=>{assert.throws(()=>planDraftChange(seed(),{...op,draft:{...draft,supplies:[]}},catalog));assert.throws(()=>planDraftChange(seed(),{...op,next:seed()},catalog));});
 await test('unknown names and ambiguous aliases blocked',()=>{assert.throws(()=>planDraftChange(seed(),{...op,draft:{...draft,compoundKey:'fictional a'}},catalog));assert.throws(()=>projectOwners(seed(),[A,A.toLowerCase()]));});
 await test('duplicate builtin/custom bucket blocked',()=>{const s=seed();s.peptides[A]={status:'active'};s.customPeptides[A]={status:'archived'};assert.throws(()=>projectOwners(s,catalog));});
 await test('actual full status in_progress maps active; numeric IDs normalized',()=>{const s=seed();s.protocols=[{id:12,status:'in_progress',compounds:[{name:A}]}];assert.deepEqual(projectOwners(s,catalog),[{kind:'full',id:'12',compoundKey:A,status:'active'}]);});
 await test('legacy missing status mirrors existing active default including no explicit schedule',()=>{const s=seed();s.peptides[A]={doses:[]};assert.equal(projectOwners(s,catalog)[0].status,'active');});
 await test('every existing owner blocks activation review, draft remains saveable',()=>{for(const status of ['planned','active','in_progress','paused']){const s=seed();s.protocols=[{id:1,status,compounds:[{name:A}]}];const next=planDraftChange(s,op,catalog).next;assert.throws(()=>previewActivation(next,draft.id,catalog));}const s=saved();s.peptides[A]={status:'active'};assert.throws(()=>previewActivation(s,draft.id,catalog));});
 await test('paused legacy owner reserved and unrelated archived owner does not block',()=>{const s=saved();s.customPeptides[A]={status:'paused'};assert.throws(()=>previewActivation(s,draft.id,catalog));s.customPeptides[A].status='archived';assert.deepEqual(previewActivation(s,draft.id,catalog),{eligible:true,planId:draft.id});});
 await test('preview provides no mutation or activation',()=>{const s=saved(),before=copy(s);assert.equal(previewActivation(s,draft.id,catalog).eligible,true);assert.deepEqual(s,before);assert.equal(s.quickPlans[0].status,'draft');});
 await test('completed full and active different compound do not block',()=>{const s=saved();s.protocols=[{id:1,status:'completed',compounds:[{name:A}]},{id:2,status:'active',compounds:[{name:B}]}];assert.equal(previewActivation(s,draft.id,catalog).eligible,true);});
 await test('unknown or missing projection fails closed',()=>{for(const make of [s=>delete s.protocols,s=>s.quickPlans=null,s=>s.protocols=[{id:1,status:'unknown',compounds:[]}],s=>s.protocols=[{id:1,status:'active',compounds:[{name:'unknown'}]}],s=>s.peptides[A]={status:'unknown'}]){const s=seed();make(s);assert.throws(()=>projectOwners(s,catalog));}});
 await test('duplicate full IDs and duplicate compound reject',()=>{const s=seed();s.protocols=[{id:1,status:'draft',compounds:[]},{id:'1',status:'draft',compounds:[]}];assert.throws(()=>projectOwners(s,catalog));s.protocols=[{id:1,status:'active',compounds:[{name:A},{name:A}]}];assert.throws(()=>projectOwners(s,catalog));});
 await test('empty full draft identity also blocks collision',()=>{const s=seed();s.protocols=[{id:draft.id,status:'draft',compounds:[]}];assert.throws(()=>planDraftChange(s,op,catalog));});
 await test('draft link anomaly rejects instead of rewriting logs',()=>{const s=saved();s.peptides[A]={status:'archived',doses:[{id:1,quickPlanId:draft.id}]};assert.throws(()=>planDraftChange(s,{kind:'edit-draft',expectedRevision:1,draft},catalog));});
 await test('nested collection rejected, no silent data loss',()=>{const s=seed();s.plans.quickPlans=[];assert.throws(()=>planDraftChange(s,op,catalog));});
 await test('actual main migrate preserves top-level drafts on reload',()=>{
   const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
   const source=fs.readFileSync(path.join(__dirname,'../assets/js/03-nexus.js'),'utf8');
   const a=source.indexOf('function defaultState()'),b=source.indexOf('// "Since your last visit"',a);
   assert.ok(a>=0&&b>a);
   const sandbox={PEPTIDES:{}};vm.createContext(sandbox);vm.runInContext(source.slice(a,b),sandbox);
   const s=saved(),after=sandbox.migrate(copy(s));
   assert.deepEqual(copy(after.quickPlans),s.quickPlans);
   assert.deepEqual(copy(after.plans.goals),s.plans.goals);
   const beforeEmpty=sandbox.migrate(copy(seed()));assert.equal(beforeEmpty.quickPlans,undefined);
 });
 await test('real exclusive writer saves exactly once and verified state matches',async()=>{const s=seed(),h=harness(s),before=copy(s),r=await saveDraft(h.writer,s,op,catalog);assert.equal(h.writes(),1);assert.deepEqual(JSON.parse(h.raw()),r.next);assert.deepEqual(s,before);});
 await test('stale tab preserves externally updated data; no write',async()=>{const s=seed(),h=harness(s);h.external({...s,settings:{theme:'light'}});await assert.rejects(saveDraft(h.writer,s,op,catalog));assert.equal(h.writes(),0);assert.equal(JSON.parse(h.raw()).settings.theme,'light');});
 await test('quota and missing lock fail closed with no mutation',async()=>{for(const flags of [{quota:true},{noLock:true}]){const s=seed(),h=harness(s,flags),before=copy(s);await assert.rejects(saveDraft(h.writer,s,op,catalog));assert.equal(h.writes(),0);assert.deepEqual(s,before);assert.deepEqual(JSON.parse(h.raw()),before);}});
 await test('uncertain readback never reports success; writer blocks retries',async()=>{const s=seed(),h=harness(s,{readbackMismatch:true});await assert.rejects(saveDraft(h.writer,s,op,catalog));assert.equal(h.writes(),1);assert.equal(h.writer.status().blocked,true);await assert.rejects(saveDraft(h.writer,s,op,catalog));assert.equal(h.writes(),1);assert.equal(s.quickPlans,undefined);});
 await test('invalid operation writes nothing under actual coordinator',async()=>{const s=seed(),h=harness(s);await assert.rejects(saveDraft(h.writer,s,{...op,draft:{...draft,weeklyTarget:0}},catalog));assert.equal(h.writes(),0);});
 await test('captured form cannot mutate while lock awaits',async()=>{const s=seed();let raw=JSON.stringify(s),release;const writer=create({read:()=>raw,write:v=>{raw=v},initialSnapshot:raw,lock:async(_,f)=>{await new Promise(r=>{release=r});return f()}});const operation=copy(op);const pending=saveDraft(writer,s,operation,catalog);operation.draft.notes='changed while awaiting lock';release();const r=await pending;assert.equal(r.plan.notes,'');});
 console.log('Quick Plans scoped persistence: '+count+'/'+count+' PASS; fictional snapshots, real coordinator, no runtime integration.');
})().catch(e=>{console.error(e);process.exitCode=1});
