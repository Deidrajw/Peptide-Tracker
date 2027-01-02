'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A='Fictional A',B='Fictional B',today='2026-12-30';
const clone=v=>JSON.parse(JSON.stringify(v));
const src=fs.readFileSync('assets/js/01-nexus.js','utf8');
const bundle=fs.readFileSync('assets/js/11-nexus.js','utf8');
const doseUI=fs.readFileSync("assets/js/05-nexus.js","utf8");
const schedule=fs.readFileSync("assets/js/03-nexus.js","utf8");
const dates=fs.readFileSync('assets/js/04-nexus.js','utf8');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i);return s.slice(i,j);};
const seed=()=>({peptides:{},customPeptides:{},protocols:[],plans:{},settings:{dayRolloverHour:4},quickPlans:[{id:'qp-a',revision:2,status:'active',type:'flexible',weeklyTarget:2,compoundKey:A,startDate:today,endDate:null}],supplies:[{id:1,name:A,activeKit:true,preparationMethod:'Injectable',vials:[{id:2,status:'open',remainingMg:4,vialMg:4}]}],dailyLogs:[{id:100}]});
const intent={planId:'qp-a',expectedRevision:2},dose={id:9,date:today+'T12:00',dose:'1',trackingMode:'untracked'};
const entry={name:A,builtin:true,dose:{...dose,trackingMode:'backed',method:'SubQ'},method:'SubQ',steps:[{kitId:1,vialId:2,mg:1}],nativeUnit:'mg',expectedMassMg:1};
function harness(s,{demo=false,quota=false,lock=null,recoveryFail=false}={}){
 let raw=JSON.stringify(s),writes=0,recoveryWrites=0,recoveryReads=0;const recovery=new Map();
 const c=vm.createContext({raw,stateJSON:raw,STORE_KEY:"fictional-store",localStorage:{setItem:(k,v)=>{recoveryWrites++;if(recoveryFail)throw Error("quota");recovery.set(k,v)},getItem:k=>{recoveryReads++;return recovery.get(k)??null}},_demoActive:demo,_nexusLastSavedSnapshot:null,PEPTIDES:{[A]:{},[B]:{}},LIBRARY:[],cfg:()=>({defaultSchedule:7,unit:"mg"}),console:{error:()=>{}},showSaveWarning:()=>{},showErrorBanner:()=>{},clearSaveWarningAfterVerifiedWrite:()=>{},renderBody:()=>{},localDatetime:()=>today+"T12:00:00.000Z",read:()=>raw,write:v=>{if(quota)throw Error('quota');raw=v;writes++;},lock:lock||((_,f)=>f())});
 vm.runInContext(`const OriginalDate=Date; Date=class extends OriginalDate {constructor(...a){super(...(a.length?a:['2026-12-30T19:00:00Z']))}static now(){return new OriginalDate('2026-12-30T19:00:00Z').getTime();}};let state=JSON.parse(stateJSON); _nexusLastSavedSnapshot=stateJSON;`,c);
 vm.runInContext(fs.readFileSync('assets/js/nexus-write-coordinator.js','utf8'),c);
 vm.runInContext('const writer=NexusWriteCoordinator.create({read,write,lock,initialSnapshot:raw});function nexusWriter(){return writer;}',c);
 vm.runInContext(slice(dates,'const shiftedDayKey =','const dayKey =')+';const dayKey=d=>shiftedDayKey(d,4)',c);
 vm.runInContext(slice(bundle,'// BEGIN GENERATED QUICK PLANS DOMAIN','// END GENERATED QUICK PLANS DOMAIN'),c);
 vm.runInContext(slice(src,'function nexusQuickComboLedger(','// Explicit Quick Protocol attribution'),c);
 vm.runInContext(slice(src,'function nexusPlanQuickAwareDose(','function enterDemoMode('),c);
 vm.runInContext(slice(schedule,'function defaultState(','// "Since your last visit"'),c);
 vm.runInContext(slice(schedule,'function isInStack(','// Full-library compound browser:')+slice(schedule,'function convertBuilderSchedule(','// Read-only protocol association:'),c);
 vm.runInContext(fs.readFileSync('assets/js/nexus-prepared-dose-transaction.js','utf8'),c);
 vm.runInContext(fs.readFileSync('assets/js/nexus-formulation-stock.js','utf8'),c);
 vm.runInContext('const NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED=true;',c);
 vm.runInContext(slice(dates,'async function nexusCommitPreparedNasalOperation(','function getEligibleSourceKits('),c);
 vm.runInContext(slice(doseUI,'function nexusPlanOrdinaryCapsuleOperation(','function nexusCapsuleDoseModal('),c);
 vm.runInContext("let blendSequence=0;function uid(){return 'blend-ledger-'+(++blendSequence)}",c);
 vm.runInContext(slice(doseUI,'function nexusAdminSites(','function nexusAdminSiteLabel('),c);
 vm.runInContext(slice(schedule,'function getBlendKitRemainingMg(','// Balance correction:'),c);
 vm.runInContext(slice(dates,'function getKitActiveWasteMg(','function getKitActiveTransactions('),c);
 vm.runInContext(slice(dates,'function backfillVialMetadata(','// A vial\'s own remaining'),c);
 vm.runInContext(slice(dates,'function consumeCompoundInventory(','// Opens the next sealed vial'),c);

 vm.runInContext(slice(bundle,'async function nexusBulkProtocolAction(','\nfunction protocolsView()'),c);
 function call(kind,d=dose,i=intent,editing=false){
  c.inputJSON=JSON.stringify(d);c.intentJSON=JSON.stringify(i??null);c.editing=editing;c.name=d.name||A;
  return vm.runInContext(kind==='untracked'?'nexusCommitUntrackedDose(name,JSON.parse(inputJSON),editing,JSON.parse(intentJSON))':'nexusCommitBackedPhysicalDose(JSON.parse(inputJSON),JSON.parse(intentJSON))',c);
 }
 function correct(kind,patch={},operation='edit',expected=null){const current=JSON.parse(raw);const old=(demo?clone(vm.runInContext('state',c)):current).peptides[A]?.doses?.find(d=>d.id===9);c.correction=JSON.stringify({name:A,builtin:true,doseId:9,operation,nativeUnit:'mg',patch});c.correctionIntent=JSON.stringify(expected??{...intent,expectedDose:old});return vm.runInContext(kind==='backed'?'nexusCommitBackedDoseChange(JSON.parse(correction),JSON.parse(correctionIntent))':'nexusCommitQuickUntrackedDoseChange(JSON.parse(correction),JSON.parse(correctionIntent))',c);}
 function progress(){return vm.runInContext(`NexusQuickPlans.tracking.projectDay(state,{day:'2026-12-30',asOf:'2026-12-30'},['Fictional A','Fictional B']).tracking[0].progress.count`,c);}
 function restore(next,mode="manual"){c.restoreJSON=JSON.stringify(next);c.restoreMode=mode;return vm.runInContext('nexusCommitReviewedRestore(JSON.parse(restoreJSON),restoreMode)',c);}
 return {call,correct,progress,restore,recovery:()=>[...recovery.values()],recoveryWrites:()=>recoveryWrites,recoveryReads:()=>recoveryReads,raw:()=>JSON.parse(raw),state:()=>clone(vm.runInContext('state',c)),writes:()=>writes,external:v=>{raw=JSON.stringify(v)},c};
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
 await test("Quick exact physical debit refuses legacy near-empty rounding without a write",async()=>{
  const h=harness(seed());const e={...entry,dose:{...entry.dose,dose:"3.99"},steps:[{kitId:1,vialId:2,mg:3.99}],expectedMassMg:3.99};
  assert.equal(await h.call("backed",e),null);assert.deepEqual(h.raw(),seed());assert.equal(h.writes(),0);
 });
 await test("Quick physical correction refuses near-empty rounding and preserves original record",async()=>{
  const h=harness(seed());await h.call("backed",entry);const saved=h.raw();
  assert.equal(await h.correct("backed",{dose:"3.99"}),null);assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);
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
 await test('ordinary tagged backed correction and undo still blocked without explicit intent',async()=>{
  const h=harness(seed());await h.call('backed',entry);const saved=h.raw();
  for(const operation of ['edit','undo']){h.c.correction=JSON.stringify({name:A,builtin:true,doseId:9,operation,nativeUnit:'mg',patch:{dose:'2'}});assert.equal(await vm.runInContext('nexusCommitBackedDoseChange(JSON.parse(correction))',h.c),null);assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);}
 });
 await test('explicit backed edit preserves attribution and exact checkpoint; Undo restores same vial and count',async()=>{
  const h=harness(seed());await h.call('backed',entry);assert.equal(h.progress(),1);
  const edited=await h.correct('backed',{dose:'2',notes:'Fictional correction'});assert.ok(edited);
  assert.equal(h.raw().supplies[0].vials[0].remainingMg,2);
  assert.equal(h.raw().peptides[A].doses[0].allocations[0].afterRemainingMg,2);
  assert.equal(h.raw().peptides[A].doses[0].allocations[0].beforeRemainingMg,4);
  assert.equal(h.progress(),1);assert.equal(h.raw().nexusDoseAudit[0].previousDose.quickPlanId,'qp-a');
  const undone=await h.correct('backed',{},'undo');assert.ok(undone);assert.equal(h.raw().supplies[0].vials[0].remainingMg,4);assert.equal(h.progress(),0);assert.equal(h.raw().peptides[A].doses.length,0);assert.equal(h.writes(),3);
  assert.equal(await h.correct('backed',{},'undo'),null);assert.equal(h.writes(),3);
 });
 await test('explicit untracked edit and Undo preserve stock, original day, identity and progress',async()=>{
  const h=harness(seed());await h.call('untracked');assert.equal(h.progress(),1);
  const edited=await h.correct('untracked',{dose:'2'});assert.ok(edited);assert.equal(edited.dose.quickPlanId,'qp-a');assert.equal(edited.dose.quickPlanLocalDate,today);assert.equal(h.progress(),1);
  assert.ok(await h.correct('untracked',{},'undo'));assert.equal(h.progress(),0);assert.deepEqual(h.raw().supplies,seed().supplies);assert.equal(h.writes(),3);
 });
 await test('multi-source Undo is atomic; split edit is unsupported',async()=>{
  const s=seed();s.supplies[0].vials.push({id:3,status:'open',remainingMg:4,vialMg:4});
  const e={...entry,dose:{...entry.dose,dose:'2'},steps:[{kitId:1,vialId:2,mg:1},{kitId:1,vialId:3,mg:1}],expectedMassMg:2};
  const h=harness(s);assert.ok(await h.call('backed',e));const saved=h.raw();assert.equal(await h.correct('backed',{dose:'3'}),null);assert.deepEqual(h.raw(),saved);assert.ok(await h.correct('backed',{},'undo'));assert.deepEqual(h.raw().supplies,s.supplies);assert.equal(h.progress(),0);
 });
 await test('wrong revision, wrong original, tag/date/source patch, excess correction and double undo reject',async()=>{
  const h=harness(seed());await h.call('backed',entry);const saved=h.raw(),old=saved.peptides[A].doses[0];
  for(const [p,i] of [[{dose:'2'},{...intent,expectedRevision:1,expectedDose:old}],[{dose:'2'},{...intent,expectedDose:{...old,notes:'stale'}}],[{quickPlanId:'other'},null],[{date:'2026-12-31'},null],[{method:'IM'},null],[{dose:'20'},null]]){assert.equal(await h.correct('backed',p,'edit',i),null);assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);}
 });
 await test('changed exact vial checkpoint stops reversal, even when another vial exists',async()=>{
  const h=harness(seed());await h.call('backed',entry);const s=h.raw();s.supplies[0].vials[0].remainingMg=2;s.supplies[0].vials.push({id:3,status:'open',remainingMg:4,vialMg:4});
  const q=harness(s);assert.equal(await q.correct('backed',{},'undo'),null);assert.deepEqual(q.raw(),s);assert.equal(q.writes(),0);
 });
 await test('stale tab, quota failure, and DEMO isolation for correction',async()=>{
  const h=harness(seed());await h.call('backed',entry);const s=h.raw(),other=clone(s);other.dailyLogs.push({id:201});h.external(other);
  assert.equal(await h.correct('backed',{},'undo'),null);assert.deepEqual(h.raw(),other);assert.equal(h.writes(),1);
  const q=harness(s,{quota:true});assert.equal(await q.correct('backed',{},'undo'),null);assert.deepEqual(q.raw(),s);assert.deepEqual(q.state(),s);assert.equal(q.writes(),0);
  const d=harness(s,{demo:true});assert.ok(await d.correct('backed',{},'undo'));assert.equal(d.progress(),0);assert.equal(d.writes(),0);assert.deepEqual(d.raw(),s);
 });
 await test('actual Track and Full Protocol sync cannot durably create another owner; rollback restores exact previous state',async()=>{
  for(const status of ['planned','active','paused']){
   for(const action of ['initCompoundTracking("Fictional A")','state.protocols.push({id:8,status:"active",compounds:[{name:"Fictional A"}]});syncProtocolToCompoundData(state.protocols[0])']){
    const s=seed();s.quickPlans[0].status=status;const h=harness(s);
    vm.runInContext(action,h.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',h.c),false);assert.equal(h.writes(),0);assert.deepEqual(h.raw(),s);assert.deepEqual(h.state(),s);
   }
  }
 });
 await test('unrelated Track, historical Full/Legacy overlap and ordinary draft save stay supported',async()=>{
  for(const status of ['draft','active']){
   const s=seed();s.quickPlans[0].status=status;s.protocols.push({id:8,status:'active',compounds:[{name:B}]});s.peptides[B]={status:'active',doses:[]};
   const h=harness(s);vm.runInContext(status==='draft'?'initCompoundTracking("Fictional A")':'state.dailyLogs.push({id:101})',h.c);
   assert.equal(await vm.runInContext('nexusCommitCurrentState()',h.c),true);assert.equal(h.writes(),1);assert.deepEqual(h.raw().quickPlans,s.quickPlans);
  }
 });
 await test('ordinary save cannot insert, delete or change Quick records or nested collection',async()=>{
  for(const action of ['delete state.quickPlans','state.quickPlans[0].revision++','state.plans.quickPlans=[]','state.quickPlans.push({...state.quickPlans[0],id:"qp-b"})']){
   const h=harness(seed());vm.runInContext(action,h.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',h.c),false);assert.deepEqual(h.raw(),seed());assert.deepEqual(h.state(),seed());assert.equal(h.writes(),0);
  }
  const s=seed();delete s.quickPlans;const h=harness(s);h.c.inject=JSON.stringify(seed().quickPlans);vm.runInContext('state.quickPlans=JSON.parse(inject)',h.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',h.c),false);assert.deepEqual(h.raw(),s);
 });
 await test('actual scoped status resume and Full pause/resume refuse conflicting imported ownership; unrelated pauses persist',async()=>{
  const resume='nexusCommitScopedStateChange({kind:"compound-status",name:"Fictional A",builtin:true,from:"paused",to:"active",at:"2026-12-30T12:00:00.000Z"})';
  const s=seed();s.peptides[A]={status:'paused',doses:[]};const h=harness(s);assert.equal(await vm.runInContext(resume,h.c),false);assert.equal(h.writes(),0);assert.deepEqual(h.state(),s);
  for(const conflicted of [true,false]){
   const t=seed();t.protocols.push({id:8,status:'paused',pausedAt:'2026-12-29T12:00:00.000Z',compounds:[{name:conflicted?A:B}]});const q=harness(t);
   assert.equal(await vm.runInContext('nexusBulkProtocolAction("resume",8)',q.c),!conflicted);assert.equal(q.writes(),conflicted?0:1);assert.deepEqual(q.raw().quickPlans,t.quickPlans);
   if(conflicted)assert.deepEqual(q.raw(),t);
  }
 });
 await test('ordinary guarded save rejects stale tabs and quota failure without modifying saved records',async()=>{
  for(const quota of [true,false]){
   const h=harness(seed(),{quota});const other=seed();other.dailyLogs.push({id:202});if(!quota)h.external(other);
   vm.runInContext('state.dailyLogs.push({id:201})',h.c);
   assert.equal(await vm.runInContext('nexusCommitCurrentState()',h.c),false);assert.equal(h.writes(),0);assert.deepEqual(h.raw(),quota?seed():other);assert.deepEqual(h.state(),seed());
  }
 });
 await test('actual reviewed manual restore preserves legacy records and exact recovery bytes; source backup unchanged',async()=>{
  const legacy=seed();delete legacy.quickPlans;const incoming=clone(legacy);incoming.dailyLogs.push({id:999});const original=clone(incoming);
  const h=harness(legacy);const result=await h.restore(incoming);assert.equal(result.hadRecovery,true);assert.equal(h.writes(),1);assert.equal(h.recoveryWrites(),1);assert.deepEqual(h.recovery(),[JSON.stringify(legacy)]);assert.deepEqual(h.raw().dailyLogs,incoming.dailyLogs);assert.deepEqual(incoming,original);
 });
 await test('reviewed draft restore accepts valid draft and preserves exact current drafts',async()=>{
  const legacy=seed();delete legacy.quickPlans;const draft={...seed().quickPlans[0],status:'draft',name:'Fictional plan',notes:''};
  const incoming={...clone(legacy),quickPlans:[draft]};const h=harness(legacy);await h.restore(incoming);assert.deepEqual(h.raw().quickPlans,[draft]);
  const saved=h.raw(),again=clone(saved);again.dailyLogs.push({id:999});
  const q=harness(saved);await q.restore(again);assert.deepEqual(q.raw().quickPlans,[draft]);assert.equal(q.writes(),1);
  for(const bad of [legacy,{...again,quickPlans:[{...draft,revision:3}]},{...again,quickPlans:[]}]){
   const r=harness(saved);await assert.rejects(r.restore(bad),/remove or change/);assert.equal(r.writes(),0);assert.equal(r.recoveryWrites(),0);assert.deepEqual(r.raw(),saved);
  }
 });
 await test('restore blocks lifecycle bypass, orphan tags and malformed raw drafts before any storage write',async()=>{
  const legacy=seed();delete legacy.quickPlans;const draft={...seed().quickPlans[0],status:'draft',name:'Fictional plan',notes:''};
  for(const incoming of [seed(),{...legacy,quickPlans:[draft,draft]},{...legacy,plans:{quickPlans:[draft]}},{...legacy,quickPlans:[{...draft,status:'draft',compoundKey:'unknown'}]},{...legacy,peptides:{[A]:{status:'log_only',quickProtocolLogOnly:true,doses:[]}}},{...legacy,peptides:{[A]:{status:'active',doses:[{id:9,quickPlanLocalDate:today}]}}},{...legacy,quickPlans:[draft],protocols:[{id:draft.id,status:'draft',compounds:[]}]}]){
   const h=harness(legacy);await assert.rejects(h.restore(incoming));assert.equal(h.writes(),0);assert.equal(h.recoveryWrites(),0);assert.deepEqual(h.raw(),legacy);
  }
  const active=harness(seed());await assert.rejects(active.restore(legacy));assert.equal(active.writes(),0);assert.equal(active.recoveryWrites(),0);
 });
 await test('onboarding restore only replaces empty setup; custom, history and Quick drafts block it under lock',async()=>{
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};const legacy=seed();delete legacy.quickPlans;
  const h=harness(blank);await h.restore(legacy,'onboarding');assert.equal(h.raw().profile.onboardingDone,true);assert.equal(h.writes(),1);
  for(const s of [{...blank,customPeptides:{[A]:{doses:[]}}},{...blank,weightLogs:[{id:1}]},{...blank,quickPlans:[{...seed().quickPlans[0],status:'draft',name:'Fictional plan',notes:''}]}]){
   const q=harness(s);await assert.rejects(q.restore(legacy,'onboarding'),/Existing Nexus records/);assert.equal(q.writes(),0);assert.equal(q.recoveryWrites(),0);
  }
 });
 await test('restore stale tab, recovery quota, main quota and DEMO cannot silently replace real data',async()=>{
  const legacy=seed();delete legacy.quickPlans;const next=clone(legacy);next.dailyLogs.push({id:123});
  const h=harness(legacy);h.external(next);await assert.rejects(h.restore(legacy));assert.equal(h.recoveryWrites(),0);assert.equal(h.writes(),0);assert.deepEqual(h.raw(),next);
  for(const opts of [{recoveryFail:true},{quota:true},{demo:true}]){
   const q=harness(legacy,opts);await assert.rejects(q.restore(next));assert.equal(q.writes(),0);assert.deepEqual(q.raw(),legacy);assert.deepEqual(q.state(),legacy);
   if(opts.demo){assert.equal(q.recoveryWrites(),0);assert.equal(q.recoveryReads(),0);}
   if(opts.quota)assert.deepEqual(q.recovery(),[JSON.stringify(legacy)]);
  }
 });
 await test('ordinary CAS cannot edit, remove, duplicate or forge attributed history, including after plan ends',async()=>{
  const h=harness(seed());assert.equal(await h.call('untracked'),true);const s=h.raw();
  for(const status of ['active','ended']){
   const baseline=clone(s);baseline.quickPlans[0].status=status;
   for(const action of ['state.peptides["Fictional A"].doses[0].dose="2"','state.peptides["Fictional A"].doses=[]','state.peptides["Fictional A"].doses.push({...state.peptides["Fictional A"].doses[0],id:99})','delete state.peptides["Fictional A"].doses[0].quickPlanId','state.customPeptides["Fictional A"]=state.peptides["Fictional A"];delete state.peptides["Fictional A"]']){
    const q=harness(baseline);vm.runInContext(action,q.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',q.c),false);assert.equal(q.writes(),0);assert.deepEqual(q.raw(),baseline);assert.deepEqual(q.state(),baseline);
   }
   const q=harness(baseline);vm.runInContext('state.dailyLogs.push({id:111})',q.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',q.c),true);assert.equal(q.writes(),1);assert.deepEqual(q.raw().peptides,baseline.peptides);
  }
  const legacy=seed();delete legacy.quickPlans;const q=harness(legacy);vm.runInContext('state.peptides["Fictional A"]={status:"active",doses:[{id:1,quickPlanId:"qp-fake"}]}',q.c);assert.equal(await vm.runInContext('nexusCommitCurrentState()',q.c),false);assert.deepEqual(q.raw(),legacy);
 });
 await test('actual prepared nasal ordinary writer and exact capsule planner reject reserved compounds without stock or history writes',async()=>{
  const s=seed();s.formulationStocks=[
   {id:"nasal",compound:A,containerType:"nasal-bottle",method:"Nasal",remainingMg:4,remainingMl:2,mgPerSpray:.1,mlPerSpray:.05,transactions:[]},
   {id:"capsule",compound:A,containerType:"capsule-bottle",method:"Oral",remainingCount:5,mgPerCapsule:1,transactions:[]}];
  for(const recorded of [false,true]){
   const h=harness(s);if(recorded)assert.equal(await h.call('untracked'),true);const before=h.raw(),writes=h.writes();
   h.c.nasal=JSON.stringify({type:"dose",tx:{id:"nasal-t",doseId:"nasal-d",compound:A,sourceId:"nasal",sprays:1,method:"Nasal",trackingMode:"backed",sourceKind:"formulation-container",nativeUnit:"mg",date:today+"T12:00"}});
   h.c.capsule=JSON.stringify({id:"capsule-t",doseId:"capsule-d",sourceId:"capsule",compound:A,count:1,date:today+"T12:00",nativeUnit:"mg"});
   await assert.rejects(vm.runInContext('nexusCommitPreparedNasalOperation(JSON.parse(nasal))',h.c));
   await assert.rejects(vm.runInContext('nexusWriter().transaction(state,prior=>nexusPlanOrdinaryCapsuleOperation(prior,JSON.parse(capsule)))',h.c));
   assert.equal(h.writes(),writes);assert.deepEqual(h.raw(),before);assert.deepEqual(h.state(),before);
  }
 });
 await test('unrelated prepared and capsule commits and exact undo preserve Quick history and vial stock',async()=>{
  const s=seed();s.peptides[B]={status:"active",doses:[]};s.formulationStocks=[
   {id:"nasal",compound:B,containerType:"nasal-bottle",method:"Nasal",remainingMg:4,remainingMl:2,mgPerSpray:.1,mlPerSpray:.05,transactions:[]},
   {id:"capsule",compound:B,containerType:"capsule-bottle",method:"Oral",remainingCount:5,mgPerCapsule:1,transactions:[]}];
  const h=harness(s);assert.equal(await h.call('untracked'),true);const before=h.raw();
  h.c.nasal=JSON.stringify({type:"dose",tx:{id:"nasal-t",doseId:"nasal-d",compound:B,sourceId:"nasal",sprays:1,method:"Nasal",trackingMode:"backed",sourceKind:"formulation-container",nativeUnit:"mg",date:today+"T12:00"}});
  h.c.capsule=JSON.stringify({id:"capsule-t",doseId:"capsule-d",sourceId:"capsule",compound:B,count:1,date:today+"T12:00",nativeUnit:"mg"});
  await vm.runInContext('nexusCommitPreparedNasalOperation(JSON.parse(nasal))',h.c);
  await vm.runInContext('(async()=>{const r=await nexusWriter().transaction(state,prior=>nexusPlanOrdinaryCapsuleOperation(prior,JSON.parse(capsule)));state=r.next;})()',h.c);
  assert.equal(h.raw().formulationStocks[0].remainingMg,3.9);assert.equal(h.raw().formulationStocks[1].remainingCount,4);
  h.c.nasalUndo=JSON.stringify({type:"reverse",tx:{transactionId:"nasal-t",reversalId:"nasal-u",compound:B,doseId:"nasal-d",sourceId:"nasal"}});
  h.c.capsuleUndo=JSON.stringify({transactionId:"capsule-t",reversalId:"capsule-u",compound:B,doseId:"capsule-d",sourceId:"capsule"});
  await vm.runInContext('nexusCommitPreparedNasalOperation(JSON.parse(nasalUndo))',h.c);
  await vm.runInContext('(async()=>{const r=await nexusWriter().transaction(state,prior=>nexusPlanOrdinaryCapsuleOperation(prior,JSON.parse(capsuleUndo),true));state=r.next;})()',h.c);
  const after=h.raw();assert.equal(after.formulationStocks[0].remainingMg,4);assert.equal(after.formulationStocks[1].remainingCount,5);assert.deepEqual(after.peptides,before.peptides);assert.deepEqual(after.supplies,before.supplies);assert.deepEqual(after.quickPlans,before.quickPlans);assert.equal(h.writes(),5);
 });
 function formulationFixture(kind){
  const s=seed();s.formulationStocks=[kind==='nasal'?
   {id:"source",compound:A,containerType:"nasal-bottle",method:"Nasal",remainingMg:4,remainingMl:2,mgPerSpray:.1,mlPerSpray:.05,transactions:[]}:
   {id:"source",compound:A,containerType:"capsule-bottle",method:"Oral",remainingCount:5,mgPerCapsule:1,transactions:[]}];
  return s;
 }
 function formulationTx(kind,extra={}){
  return {type:"dose",tx:{id:"form-t",doseId:"form-d",sourceId:"source",compound:A,date:today+"T12:00",nativeUnit:"mg",...(kind==='nasal'?{sprays:1,method:"Nasal",trackingMode:"backed",sourceKind:"formulation-container"}:{count:1}),...extra}};
 }
 function formulationCall(h,kind,operation,i=intent){
  h.c.formKind=kind;h.c.formOperation=JSON.stringify(operation);h.c.formIntent=JSON.stringify(i);
  return vm.runInContext('nexusCommitQuickFormulationOperation(formKind,JSON.parse(formOperation),JSON.parse(formIntent))',h.c);
 }
 function formulationUndo(h,kind,override={}){
  const s=h.state(),old=s.peptides[A].doses[0];return formulationCall(h,kind,{type:"reverse",tx:{transactionId:"form-t",reversalId:"form-u",compound:A,doseId:"form-d",sourceId:"source"}},{...intent,expectedDose:old,...override});
 }
 await test('explicit prepared nasal and capsule attribution is one atomic stock/history/ledger commit and exact Undo',async()=>{
  for(const kind of ['nasal','capsule']){
   const initial=formulationFixture(kind),h=harness(initial);const r=await formulationCall(h,kind,formulationTx(kind));
   assert.equal(h.writes(),1);assert.equal(r.dose.quickPlanId,'qp-a');assert.equal(h.progress(),1);
   const saved=h.raw(),stock=saved.formulationStocks[0],old=saved.peptides[A].doses[0];
   assert.deepEqual(stock.transactions[0].doseSnapshot,old);assert.equal(old.quickPlanId,'qp-a');assert.equal(old.quickPlanLocalDate,today);
   assert.deepEqual(saved.supplies,initial.supplies);assert.equal(saved.peptides[A].status,'log_only');
   if(kind==='nasal'){assert.equal(stock.remainingMg,3.9);assert.equal(stock.remainingMl,1.95);}else assert.equal(stock.remainingCount,4);
   await assert.rejects(formulationCall(h,kind,formulationTx(kind)));assert.equal(h.writes(),1);
   await formulationUndo(h,kind);assert.equal(h.progress(),0);assert.equal(h.writes(),2);assert.equal(h.raw().peptides[A].doses.length,0);
   const after=h.raw().formulationStocks[0];assert.equal(after.transactions.length,2);
   if(kind==='nasal'){assert.equal(after.remainingMg,4);assert.equal(after.remainingMl,2);}else assert.equal(after.remainingCount,5);
   assert.deepEqual(h.raw().supplies,initial.supplies);
   await assert.rejects(formulationUndo(h,kind));assert.equal(h.writes(),2);
  }
 });
 await test('explicit formulation rejects stale revisions, inactive plans, incorrect date, insufficient stock and wrong source without writes',async()=>{
  for(const kind of ['nasal','capsule']){
   for(const [op,i] of [[formulationTx(kind),{...intent,expectedRevision:1}],[formulationTx(kind,{date:'2026-12-29T12:00'}),intent],[formulationTx(kind,{sourceId:'wrong'}),intent],[formulationTx(kind,kind==='nasal'?{sprays:100}:{count:100}),intent]]){
    const s=formulationFixture(kind),h=harness(s);await assert.rejects(formulationCall(h,kind,op,i));assert.equal(h.writes(),0);assert.deepEqual(h.raw(),s);
   }
   const s=formulationFixture(kind);s.quickPlans[0].status='paused';const h=harness(s);await assert.rejects(formulationCall(h,kind,formulationTx(kind)));assert.equal(h.writes(),0);
  }
 });
 await test('formulation Undo rejects stale original, changed checkpoint, later source event and ordinary reversal',async()=>{
  for(const kind of ['nasal','capsule']){
   const h=harness(formulationFixture(kind));await formulationCall(h,kind,formulationTx(kind));const saved=h.raw();
   await assert.rejects(formulationUndo(h,kind,{expectedRevision:1}));await assert.rejects(formulationUndo(h,kind,{expectedDose:{...saved.peptides[A].doses[0],notes:'changed'}}));
   const reversal={transactionId:"form-t",reversalId:"ordinary-u",compound:A,doseId:"form-d",sourceId:"source"};
   h.c.ordinaryUndo=JSON.stringify(reversal);
   await assert.rejects(vm.runInContext(kind==='nasal'?'nexusCommitPreparedNasalOperation({type:"reverse",tx:JSON.parse(ordinaryUndo)})':'nexusWriter().transaction(state,prior=>nexusPlanOrdinaryCapsuleOperation(prior,JSON.parse(ordinaryUndo),true))',h.c));
   assert.equal(h.writes(),1);assert.deepEqual(h.raw(),saved);
   for(const change of ['balance','ledger','proof']){
    const s=clone(saved),stock=s.formulationStocks[0];
    if(change==='balance'){if(kind==='nasal')stock.remainingMg-=.1;else stock.remainingCount--;}
    else if(change==='ledger')stock.transactions.push({id:'later'});
    else delete stock.transactions[0].quickProtocolCheckpoint;
    const q=harness(s);await assert.rejects(formulationUndo(q,kind));assert.equal(q.writes(),0);assert.deepEqual(q.raw(),s);
   }
  }
 });
 await test('formulation stale tab, quota and isolated DEMO do not change real saved records',async()=>{
  for(const kind of ['nasal','capsule']){
   const s=formulationFixture(kind),q=harness(s,{quota:true});await assert.rejects(formulationCall(q,kind,formulationTx(kind)));assert.equal(q.writes(),0);assert.deepEqual(q.state(),s);
   const h=harness(s),other=clone(s);other.dailyLogs.push({id:501});h.external(other);await assert.rejects(formulationCall(h,kind,formulationTx(kind)));assert.equal(h.writes(),0);assert.deepEqual(h.raw(),other);
   const d=harness(s,{demo:true});await formulationCall(d,kind,formulationTx(kind));assert.equal(d.progress(),1);await formulationUndo(d,kind);assert.equal(d.progress(),0);assert.equal(d.writes(),0);assert.deepEqual(d.raw(),s);
  }
 });
 function editFormulation(h,kind,patch={},overrides={}){
  const old=h.state().peptides[A].doses.at(-1);
  const tx={transactionId:"form-t",reversalId:"form-edit-r",compound:A,doseId:"form-d",sourceId:"source"};
  const replacement={...formulationTx(kind,kind==="nasal"?{sprays:2}:{count:2}).tx,id:"form-edit-t",doseId:"form-edit-d",...patch};
  return formulationCall(h,kind,{type:"edit",tx,replacement},{...intent,expectedDose:old,...overrides});
 }
 await test('specialized edit reverses and replaces within one write, preserves audit and subsequently undoes exact replacement',async()=>{
  for(const kind of ['nasal','capsule']){
   const initial=formulationFixture(kind),h=harness(initial);
   await formulationCall(h,kind,formulationTx(kind));
   const original=h.raw().formulationStocks[0].transactions[0];
   const result=await editFormulation(h,kind,{notes:"Correction"});
   assert.equal(h.writes(),2);assert.equal(h.progress(),1);
   const saved=h.raw(),stock=saved.formulationStocks[0],edited=saved.peptides[A].doses[0];
   assert.equal(edited.id,"form-edit-d");assert.equal(edited.quickPlanId,"qp-a");assert.equal(edited.notes,"Correction");
   assert.deepEqual(stock.transactions[0],original);assert.equal(stock.transactions[1].reverses,"form-t");
   assert.equal(stock.transactions[2].replacesDoseId,"form-d");assert.deepEqual(stock.transactions[2].doseSnapshot,edited);
   assert.deepEqual(saved.supplies,initial.supplies);assert.deepEqual(saved.quickPlans,initial.quickPlans);
   if(kind==="nasal"){assert.equal(stock.remainingMg,3.8);assert.equal(stock.remainingMl,1.9);}else assert.equal(stock.remainingCount,3);
   await formulationCall(h,kind,{type:"reverse",tx:{transactionId:"form-edit-t",reversalId:"form-edit-u",compound:A,doseId:"form-edit-d",sourceId:"source"}},{...intent,expectedDose:edited});
   assert.equal(h.progress(),0);assert.equal(h.writes(),3);
   if(kind==="nasal")assert.equal(h.raw().formulationStocks[0].remainingMg,4);else assert.equal(h.raw().formulationStocks[0].remainingCount,5);
  }
 });
 await test('specialized edit blocks source, date, unit, original ID, stale revision and insufficient replacement atomically',async()=>{
  for(const kind of ['nasal','capsule']){
   const h=harness(formulationFixture(kind));await formulationCall(h,kind,formulationTx(kind));const saved=h.raw();
   for(const patch of [{sourceId:"other"},{date:"2026-12-30T13:00"},{nativeUnit:"mcg"},{doseId:"form-d"},kind==="nasal"?{sprays:100}:{count:100}]){
    await assert.rejects(editFormulation(h,kind,patch));assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);
   }
   await assert.rejects(editFormulation(h,kind,{}, {expectedRevision:1}));assert.deepEqual(h.raw(),saved);
   const q=harness(saved,{quota:true});await assert.rejects(editFormulation(q,kind));assert.equal(q.writes(),0);assert.deepEqual(q.state(),saved);
   const d=harness(saved,{demo:true});await editFormulation(d,kind);assert.equal(d.writes(),0);assert.deepEqual(d.raw(),saved);assert.equal(d.progress(),1);
  }
 });
 function comboFixture(mode){
  const s=seed();s.quickPlans.push({...s.quickPlans[0],id:"qp-b",compoundKey:B});
  const vial={id:4,status:"open",remainingMg:4,vialMg:4,reconDate:today,sequenceNumber:1,legacyUsedMg:0};
  const kit={id:3,name:B,activeKit:true,preparationMethod:"Injectable",vials:[vial]};
  if(mode!=="physical")Object.assign(kit,{isBlend:true,composition:[{compound:"Fictional ingredient 1",mg:2},{compound:"Fictional ingredient 2",mg:2}],vialMg:4,totalVials:1,emptyVials:0,reconDate:today,doseLog:[],_vialsBackfilled:true,_vialsSeqOrderRepaired:true,_vialsRepaired:true,...(mode==="legacy-v2"?{blendInventoryMode:mode}:{})});
  s.supplies.push(kit);return s;
 }
 function comboCommand(mode){
  const shared={comboId:"combo-session",date:today+"T12:00",method:"SubQ",grouping:"separate_injection"};
  const decorate=e=>({...e,dose:{...e.dose,comboId:shared.comboId,comboAdministration:shared.grouping,site:"Abdomen — mid-left"}});
  return {...shared,entries:[{kind:"physical",entry:decorate(entry),intent},{kind:mode==="physical"?"physical":"blend",entry:decorate({...entry,name:B,dose:{...entry.dose,id:10},steps:[{kitId:3,vialId:4,mg:1}]}),intent:{planId:"qp-b",expectedRevision:2}}]};
 }
 function comboCall(h,command){
  h.c.comboJSON=JSON.stringify(command);
  return vm.runInContext("nexusCommitQuickComboBatch(JSON.parse(comboJSON))",h.c);
 }
 await test('explicit exact-source combination commits all entries once, including whole premix ledger and legacy-v2 source',async()=>{
  for(const mode of ['physical','ledger','legacy-v2']){
   const initial=comboFixture(mode),h=harness(initial);
   const result=await comboCall(h,comboCommand(mode));const saved=h.raw();assert.equal(h.writes(),1);
   assert.equal(result.doses.length,2);assert.equal(saved.peptides[A].doses[0].quickPlanId,"qp-a");assert.equal(saved.peptides[B].doses[0].quickPlanId,"qp-b");
   assert.equal(saved.supplies[0].vials[0].remainingMg,3);
   if(mode==="physical")assert.equal(saved.supplies[1].vials[0].remainingMg,3);
   else{assert.equal(saved.supplies[1].doseLog[0].totalMgDrawn,1);assert.equal(saved.peptides[B].doses[0].allocations[0].ledgerId,saved.supplies[1].doseLog[0].id);assert.equal(saved.peptides[B].doses[0].isBlendDose,true);assert.equal(Object.keys(saved.peptides).length,2);if(mode==="legacy-v2")assert.equal(saved.supplies[1].vials[0].remainingMg,3);}
   assert.deepEqual(saved.quickPlans,initial.quickPlans);
   await assert.rejects(comboCall(h,comboCommand(mode)));assert.equal(h.writes(),1);
  }
 });
 await test('combo all-or-nothing rejects later insufficient/ambiguous source, missing intent, duplicate member and changed dose mass',async()=>{
  for(const mode of ['physical','ledger','legacy-v2']){
   for(const mutate of [c=>{c.entries[1].entry.steps[0].vialId=999},c=>{c.entries[1].intent=null},c=>{c.entries[1].entry.name=A},c=>{c.entries[1].entry.dose.dose="NaN"},c=>{c.entries[1].entry.dose.dose="2"}]){
    const initial=comboFixture(mode),h=harness(initial),c=comboCommand(mode);mutate(c);await assert.rejects(comboCall(h,c));assert.deepEqual(h.state(),initial);assert.deepEqual(h.raw(),initial);assert.equal(h.writes(),0);
   }
  }
  const s=comboFixture("ledger");s.supplies[1].doseLog.push({id:"old",totalMgDrawn:1,date:today});
  const h=harness(s);await assert.rejects(comboCall(h,comboCommand("ledger")));assert.equal(h.writes(),0);assert.deepEqual(h.raw(),s);
 });
 await test('combo writer rejects stale tab and quota, DEMO isolated',async()=>{
  const s=comboFixture("ledger"),command=comboCommand("ledger");
  const h=harness(s,{quota:true});await assert.rejects(comboCall(h,command));assert.deepEqual(h.state(),s);assert.equal(h.writes(),0);
  const q=harness(s),other=clone(s);other.dailyLogs.push({id:999});q.external(other);await assert.rejects(comboCall(q,command));assert.deepEqual(q.raw(),other);assert.equal(q.writes(),0);
  const d=harness(s,{demo:true});await comboCall(d,command);assert.deepEqual(d.raw(),s);assert.equal(d.writes(),0);assert.equal(d.state().peptides[B].doses[0].quickPlanId,"qp-b");
 });
 function lifecycleCall(h,kind,revision,extra={}){
  h.c.lifeJSON=JSON.stringify({kind,planId:"qp-a",expectedRevision:revision,...extra});
  return vm.runInContext("nexusCommitQuickLifecycleChange(JSON.parse(lifeJSON))",h.c);
 }
 await test('runtime lifecycle writer performs explicit transitions without changing original dates, stock or attributed history',async()=>{
  const s=seed();s.quickPlans[0]={...s.quickPlans[0],status:"draft",revision:1,name:"Fictional tracking",notes:""};
  const h=harness(s);assert.equal((await lifecycleCall(h,"activate-draft",1)).plan.status,"active");
  await h.call("backed",entry);const logged=h.raw();
  for(const [kind,rev,status] of [["pause",2,"paused"],["resume",3,"active"],["end",4,"ended"],["archive",5,"archived"]]){
   const r=await lifecycleCall(h,kind,rev);assert.equal(r.plan.status,status);assert.equal(r.plan.startDate,today);
   assert.deepEqual(h.raw().peptides,logged.peptides);assert.deepEqual(h.raw().supplies,logged.supplies);
  }
  assert.equal(h.writes(),6);
  const projection=clone(vm.runInContext("nexusProjectQuickProtocolDay(state,'2026-12-30')",h.c));
  assert.equal(projection.history.length,1);assert.equal(projection.tracking.length,0);assert.equal(projection.fixed.length,0);
 });
 await test('fresh reviewed restore preserves source-free active and historical Quick records and never infers inventory',async()=>{
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  const original=seed();original.quickPlans[0]={...original.quickPlans[0],name:"Fictional tracking",notes:""};
  const h=harness(original);await h.call("untracked");
  const active=h.raw(),fresh=harness(blank);
  await fresh.restore(active,"onboarding");
  assert.deepEqual(fresh.raw().quickPlans,active.quickPlans);assert.deepEqual(fresh.raw().peptides,active.peptides);
  assert.deepEqual(fresh.raw().supplies,active.supplies);assert.equal(fresh.recoveryWrites(),1);
  await lifecycleCall(h,"pause",2);await lifecycleCall(h,"end",3);await lifecycleCall(h,"archive",4);
  const archived=h.raw(),q=harness(blank);await q.restore(archived);
  assert.deepEqual(q.raw().quickPlans,archived.quickPlans);assert.deepEqual(q.raw().peptides,archived.peptides);
 });
 await test('same-current reviewed restore preserves exact physical allocation and lifecycle while allowing unrelated notes',async()=>{
  const s=seed();s.quickPlans[0]={...s.quickPlans[0],name:"Fictional tracking",notes:""};
  const h=harness(s);await h.call("backed",entry);await lifecycleCall(h,"pause",2);
  const saved=h.raw(),incoming=clone(saved);incoming.dailyLogs.push({id:999});
  const q=harness(saved);await q.restore(incoming);
  assert.deepEqual(q.raw().peptides,saved.peptides);assert.deepEqual(q.raw().supplies,saved.supplies);
  assert.deepEqual(q.raw().quickPlans,saved.quickPlans);assert.deepEqual(q.recovery(),[JSON.stringify(saved)]);
  for(const change of [v=>v.supplies[0].vials[0].remainingMg++,v=>v.peptides[A].doses[0].dose="2",v=>v.quickPlans[0].lifecycleEvents[0].day="2026-02-30",v=>v.settings.dayRolloverHour=3]){
   const bad=clone(saved);change(bad);const r=harness(saved);await assert.rejects(r.restore(bad));assert.equal(r.writes(),0);assert.equal(r.recoveryWrites(),0);
  }
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  const f=harness(blank);await f.restore(saved);assert.deepEqual(f.raw().supplies,saved.supplies);assert.deepEqual(f.raw().peptides,saved.peptides);
  const corrupt=clone(saved);corrupt.supplies[0].vials[0].remainingMg++;const bad=harness(blank);await assert.rejects(bad.restore(corrupt));assert.equal(bad.recoveryWrites(),0);
 });
 await test('fresh restore rejects forged lifecycle transitions, orphan source metadata and populated legacy replacement',async()=>{
  const s=seed();s.quickPlans[0]={...s.quickPlans[0],name:"Fictional tracking",notes:""};
  const h=harness(s);await h.call("untracked");await lifecycleCall(h,"pause",2);
  const saved=h.raw(),blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  for(const mutate of [v=>v.quickPlans[0].lifecycleEvents[0].from="draft",v=>v.quickPlans[0].lifecycleEvents[0].revision=5,
   v=>v.peptides[A].doses[0].kitId=1,v=>v.peptides[A].doses[0].sourceContainerId="unknown",v=>delete v.peptides[A].doses[0].quickPlanId]){
   const bad=clone(saved);mutate(bad);const q=harness(blank);await assert.rejects(q.restore(bad));assert.equal(q.recoveryWrites(),0);assert.equal(q.writes(),0);
  }
  const legacy=clone(s);delete legacy.quickPlans;const q=harness(legacy);await assert.rejects(q.restore(saved),/existing records/);assert.equal(q.recoveryWrites(),0);
 });
 await test('runtime lifecycle rejects stale revision, forged day, corrupt attribution, stale tab and quota; DEMO isolated',async()=>{
  const s=seed(),h=harness(s);await assert.rejects(lifecycleCall(h,"pause",1));await assert.rejects(lifecycleCall(h,"pause",2,{asOf:"2026-12-29"}));assert.equal(h.writes(),0);
  const q=harness(s,{quota:true});await assert.rejects(lifecycleCall(q,"pause",2));assert.deepEqual(q.state(),s);assert.equal(q.writes(),0);
  const d=harness(s,{demo:true});await lifecycleCall(d,"pause",2);assert.equal(d.writes(),0);assert.deepEqual(d.raw(),s);assert.equal(d.state().quickPlans[0].status,"paused");
  const other=clone(s);other.dailyLogs.push({id:1000});h.external(other);await assert.rejects(lifecycleCall(h,"pause",2));assert.deepEqual(h.raw(),other);
  const corrupt=clone(s);corrupt.peptides[A]={status:"log_only",quickProtocolLogOnly:true,doses:[{...dose,quickPlanId:"missing",quickPlanLocalDate:today}]};
  const c=harness(corrupt);await assert.rejects(lifecycleCall(c,"end",2));assert.equal(c.writes(),0);
 });
 function correctionCommand(h,operation="undo",sessionId="combo-session",replacement){
  const session=h.state().nexusQuickComboSessions.find(e=>e.kind==="session"&&e.id===sessionId);
  return {operation,comboId:sessionId,reversalId:sessionId+"-reversal",expectedMembers:session.members.map(m=>({
   name:m.name,bucket:m.bucket,dose:m.dose,expectedRevision:m.dose.quickPlanId?2:null})),...(replacement?{replacement}:{})};
 }
 function replacementCommand(mode,original=comboCommand(mode)){
  const c=clone(original);c.comboId="combo-replacement";
  for(const x of c.entries){x.entry.dose.id+=100;x.entry.dose.comboId=c.comboId;x.entry.dose.dose="2";
   x.entry.expectedMassMg=2;x.entry.steps[0].mg=2;}
  return c;
 }
 await test('grouped Undo restores all original physical and whole-blend sources and keeps original ledger in immutable provenance',async()=>{
  for(const mode of ['physical','ledger','legacy-v2']){
   const s=comboFixture(mode),h=harness(s);await comboCall(h,comboCommand(mode));const captured=h.raw();
   assert.equal(captured.nexusQuickComboSessions.length,1);
   const correction=correctionCommand(h);await comboCall(h,correction);const after=h.raw();
   assert.equal(h.writes(),2);assert.deepEqual(after.supplies,s.supplies);assert.deepEqual(after.peptides,s.peptides);
   assert.deepEqual(after.quickPlans,s.quickPlans);assert.deepEqual(after.dailyLogs,s.dailyLogs);
   assert.deepEqual(after.nexusQuickComboSessions[0],captured.nexusQuickComboSessions[0]);
   assert.equal(after.nexusQuickComboSessions[1].reverses,"combo-session");
   await assert.rejects(comboCall(h,correction));await assert.rejects(comboCall(h,comboCommand(mode)));assert.equal(h.writes(),2);
  }
 });
 await test('grouped edit atomically replaces original identities, keeps source and plan attribution, then supports exact replacement Undo',async()=>{
  for(const mode of ['physical','ledger','legacy-v2']){
   const s=comboFixture(mode),h=harness(s);await comboCall(h,comboCommand(mode));const original=h.raw().nexusQuickComboSessions[0];
   await comboCall(h,correctionCommand(h,"edit","combo-session",replacementCommand(mode)));const edited=h.raw();
   assert.equal(h.writes(),2);assert.equal(edited.peptides[A].doses.length,1);assert.equal(edited.peptides[A].doses[0].id,109);
   assert.equal(edited.peptides[B].doses[0].id,110);assert.equal(edited.peptides[B].doses[0].quickPlanId,"qp-b");
   assert.equal(edited.supplies[0].vials[0].remainingMg,2);assert.deepEqual(edited.nexusQuickComboSessions[0],original);
   assert.equal(edited.nexusQuickComboSessions[1].replacementId,"combo-replacement");assert.equal(edited.nexusQuickComboSessions[2].id,"combo-replacement");
   await comboCall(h,correctionCommand(h,"undo","combo-replacement"));assert.equal(h.writes(),3);
   assert.deepEqual(h.raw().supplies,s.supplies);assert.deepEqual(h.raw().peptides,s.peptides);assert.equal(h.raw().nexusQuickComboSessions.length,4);
  }
 });
 await test('standalone whole-blend session supports exact edit and Undo without logging ingredient records',async()=>{
  for(const mode of ['ledger','legacy-v2']){
   const s=comboFixture(mode),h=harness(s),command=comboCommand(mode);command.kind="blend-session";command.entries=command.entries.slice(1);
   await comboCall(h,command);assert.deepEqual(Object.keys(h.raw().peptides),[B]);assert.deepEqual(h.raw().supplies[0],s.supplies[0]);
   await comboCall(h,correctionCommand(h,"edit","combo-session",replacementCommand(mode,command)));
   await comboCall(h,correctionCommand(h,"undo","combo-replacement"));assert.deepEqual(h.raw().supplies,s.supplies);assert.deepEqual(h.raw().peptides,s.peptides);
  }
 });
 await test('partial session, changed member, plan revision, source or altered checkpoint refuses the entire reversal',async()=>{
  const h=harness(comboFixture("ledger"));await comboCall(h,comboCommand("ledger"));const saved=h.raw(),c=correctionCommand(h);
  for(const mutate of [x=>x.expectedMembers.pop(),x=>x.expectedMembers[1].expectedRevision=1,x=>x.expectedMembers[0].dose.notes="changed"]){
   const command=clone(c);mutate(command);await assert.rejects(comboCall(h,command));assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);
  }
  for(const mutate of [s=>s.supplies[0].vials[0].remainingMg-=1,s=>s.supplies[1].doseLog.push({id:"later",totalMgDrawn:1,vialId:4}),s=>s.peptides[B].doses[0].notes="later",s=>s.quickPlans[1].revision++,s=>s.nexusQuickComboSessions[0].sources[0].before.vials[0].remainingMg+=10,s=>delete s.nexusQuickComboSessions,s=>s.nexusQuickComboSessions[0].members.pop()]){
   const s=clone(saved);mutate(s);const q=harness(s);
   await assert.rejects(comboCall(q,c));assert.deepEqual(q.raw(),s);assert.deepEqual(q.state(),s);assert.equal(q.writes(),0);
  }
 });
 await test('replacement blocks changed sources, time, route, unit or ownership, reused identity and later shortfall atomically',async()=>{
  const h=harness(comboFixture("legacy-v2"));await comboCall(h,comboCommand("legacy-v2"));const saved=h.raw();
  for(const mutate of [c=>c.entries[1].entry.steps[0].vialId=99,c=>c.date="2026-12-30T13:00",c=>c.method="IM",c=>c.entries[1].entry.nativeUnit="mcg",c=>c.entries[1].intent=null,c=>c.entries[1].entry.dose.id=10,c=>{c.entries[1].entry.dose.dose="8";c.entries[1].entry.expectedMassMg=8;c.entries[1].entry.steps[0].mg=8;} ]){
   const replacement=replacementCommand("legacy-v2");mutate(replacement);
   await assert.rejects(comboCall(h,correctionCommand(h,"edit","combo-session",replacement)));assert.deepEqual(h.raw(),saved);assert.equal(h.writes(),1);
  }
 });
 await test('ordinary member correction, generic history changes, provenance deletion and incompatible restore are blocked',async()=>{
  const s=comboFixture("physical");s.quickPlans.pop();s.peptides[B]={status:"active",doses:[]};
  const h=harness(s),command=comboCommand("physical");command.entries[1].intent=null;await comboCall(h,command);const saved=h.raw();
  // Ordinary untagged member is still protected by the session, not inferred attribution.
  h.c.generic=JSON.stringify({name:B,builtin:true,doseId:10,operation:"undo",nativeUnit:"mg"});
  assert.equal(await vm.runInContext("nexusCommitBackedDoseChange(JSON.parse(generic))",h.c),null);
  assert.equal(await h.correct("backed",{},"undo"),null);
  vm.runInContext("state.peptides['Fictional B'].doses=[]",h.c);assert.equal(await vm.runInContext("nexusCommitCurrentState()",h.c),false);assert.deepEqual(h.state(),saved);
  vm.runInContext("delete state.nexusQuickComboSessions",h.c);assert.equal(await vm.runInContext("nexusCommitCurrentState()",h.c),false);
  await assert.rejects(h.restore(s));assert.equal(h.recoveryWrites(),0);assert.deepEqual(h.raw(),saved);
  await comboCall(h,correctionCommand(h));assert.deepEqual(h.raw().peptides,s.peptides);assert.deepEqual(h.raw().supplies,s.supplies);
 });
 await test('same-current grouped provenance restore preserves tagged and untagged members and rejects a changed ledger',async()=>{
  const s=comboFixture("physical");s.quickPlans.pop();s.quickPlans[0]={...s.quickPlans[0],name:"Fictional tracking",notes:""};s.peptides[B]={status:"active",doses:[]};
  const h=harness(s),command=comboCommand("physical");command.entries[1].intent=null;await comboCall(h,command);
  const saved=h.raw(),incoming=clone(saved);incoming.dailyLogs.push({id:999});
  const q=harness(saved);await q.restore(incoming);assert.deepEqual(q.raw().peptides,saved.peptides);assert.deepEqual(q.raw().nexusQuickComboSessions,saved.nexusQuickComboSessions);
  const bad=clone(incoming);bad.nexusQuickComboSessions[0].sources[0].id="tampered";
  const r=harness(saved);await assert.rejects(r.restore(bad));assert.equal(r.recoveryWrites(),0);
 });
 await test('fresh restore validates captured physical, blend and legacy-v2 grouped history, edited and reversed sessions',async()=>{
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  for(const mode of ['physical','ledger','legacy-v2']){
   const s=comboFixture(mode);s.quickPlans.forEach(p=>Object.assign(p,{name:p.id,notes:""}));
   const h=harness(s);await comboCall(h,comboCommand(mode));
   for(const operation of ["initial","edit","undo"]){
    if(operation==="edit")await comboCall(h,correctionCommand(h,"edit","combo-session",replacementCommand(mode)));
    if(operation==="undo")await comboCall(h,correctionCommand(h,"undo","combo-replacement"));
    const saved=h.raw(),q=harness(blank);await q.restore(saved,"onboarding");
    assert.deepEqual(q.raw().nexusQuickComboSessions,saved.nexusQuickComboSessions);assert.deepEqual(q.raw().supplies,saved.supplies);assert.deepEqual(q.raw().peptides,saved.peptides);
    for(const change of [v=>v.supplies[0].vials[0].remainingMg++,v=>v.nexusQuickComboSessions[0].sources[0].before.vials[0].remainingMg++,v=>v.nexusQuickComboSessions[0].members[0].dose.dose="9"]){
     const bad=clone(saved);change(bad);const r=harness(blank);await assert.rejects(r.restore(bad));assert.equal(r.recoveryWrites(),0);assert.equal(r.writes(),0);
    }
   }
  }
 });
 await test('fresh restore validates formulation original and correction ledgers and refuses changed terminal source',async()=>{
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  for(const kind of ["nasal","capsule"]){
   const s=formulationFixture(kind);Object.assign(s.quickPlans[0],{name:"Fictional tracking",notes:""});
   const h=harness(s);await formulationCall(h,kind,formulationTx(kind));
   const verify=async()=>{const saved=h.raw(),q=harness(blank);await q.restore(saved);assert.deepEqual(q.raw().formulationStocks,saved.formulationStocks);assert.deepEqual(q.raw().peptides,saved.peptides);
   for(const change of [v=>v.formulationStocks[0][kind==="nasal"?"remainingMg":"remainingCount"]++,v=>v.formulationStocks[0].transactions[0].quickProtocolCheckpoint.before[kind==="nasal"?"remainingMg":"remainingCount"]++,v=>v.formulationStocks[0].transactions[0].doseSnapshot.dose="999"]){
     const bad=clone(saved);change(bad);const r=harness(blank);await assert.rejects(r.restore(bad));assert.equal(r.recoveryWrites(),0);}};
   await verify();
   await editFormulation(h,kind);await verify();
   const edited=h.raw().peptides[A].doses[0];await formulationCall(h,kind,{type:"reverse",tx:{transactionId:"form-edit-t",reversalId:"form-edit-u",compound:A,doseId:"form-edit-d",sourceId:"source"}},{...intent,expectedDose:edited});await verify();
  }
 });
 await test('fresh restore verifies standalone backed edit and Undo audit against original physical source',async()=>{
  const blank={peptides:{},customPeptides:{},plans:{},protocols:[],supplies:[],dailyLogs:[]};
  const s=seed();Object.assign(s.quickPlans[0],{name:"Fictional tracking",notes:""});
  for(const kind of ["backed","untracked"]){
   const h=harness(s);await h.call(kind,kind==="backed"?entry:dose);
   await h.correct(kind,{dose:"2"},"edit");
   for(const operation of ["edit","undo"]){
    if(operation==="undo")await h.correct(kind,{},"undo");
    const saved=h.raw(),q=harness(blank);await q.restore(saved);assert.deepEqual(q.raw().nexusDoseAudit,saved.nexusDoseAudit);assert.deepEqual(q.raw().supplies,saved.supplies);
    const bad=clone(saved);bad.nexusDoseAudit[0].previousDose.quickPlanId="missing";const r=harness(blank);await assert.rejects(r.restore(bad));assert.equal(r.recoveryWrites(),0);
   }
  }
 });
 await test('generic fictional save cannot remove protected Quick history after explicit logging; durable real state untouched',async()=>{
  const s=seed(),h=harness(s,{demo:true});await h.call("untracked");
  const saved=h.state();vm.runInContext("state.peptides['Fictional A'].doses=[]",h.c);
  assert.equal(await vm.runInContext("nexusCommitCurrentState()",h.c),false);
  assert.deepEqual(h.state(),saved);assert.deepEqual(h.raw(),s);assert.equal(h.writes(),0);
  vm.runInContext("state.dailyLogs.push({id:111})",h.c);assert.equal(await vm.runInContext("nexusCommitCurrentState()",h.c),true);
  assert.equal(h.state().dailyLogs.length,s.dailyLogs.length+1);assert.deepEqual(h.raw(),s);
 });
 await test('grouped correction rejects quota and stale competing tabs; isolated DEMO restores only fictional stock',async()=>{
  const s=comboFixture("ledger"),h=harness(s);await comboCall(h,comboCommand("ledger"));const saved=h.raw();
  const q=harness(saved,{quota:true});await assert.rejects(comboCall(q,correctionCommand(q)));assert.deepEqual(q.state(),saved);assert.equal(q.writes(),0);
  const stale=harness(saved),other=clone(saved);other.dailyLogs.push({id:999});stale.external(other);
  await assert.rejects(comboCall(stale,correctionCommand(stale)));assert.deepEqual(stale.raw(),other);assert.equal(stale.writes(),0);
  const d=harness(saved,{demo:true});await comboCall(d,correctionCommand(d));assert.deepEqual(d.raw(),saved);assert.deepEqual(d.state().supplies,s.supplies);assert.equal(d.writes(),0);
 });
 await test('split physical sources and fully depleted whole blend reverse exactly without touching sealed or unrelated vials',async()=>{
  for(const mode of ['ledger','legacy-v2']){
   const s=comboFixture(mode);
   s.supplies[0].vials.push({id:5,status:"open",remainingMg:4,vialMg:4});
   const command=comboCommand(mode);command.entries[0].entry.steps=[{kitId:1,vialId:2,mg:.5},{kitId:1,vialId:5,mg:.5}];
   command.entries[1].entry.expectedMassMg=4;command.entries[1].entry.dose.dose="4";command.entries[1].entry.steps[0].mg=4;
   const h=harness(s);await comboCall(h,command);assert.equal(h.raw().supplies[1].vials[0].status,"empty");
   assert.equal(h.raw().supplies[0].vials[0].remainingMg,3.5);assert.equal(h.raw().supplies[0].vials[1].remainingMg,3.5);
   await comboCall(h,correctionCommand(h));assert.deepEqual(h.raw().supplies,s.supplies);
  }
 });
 await test('altered checkpoint unrelated metadata or inconsistent grouping cannot be used for a physical or blend correction',async()=>{
  const s=comboFixture("ledger"),h=harness(s);await comboCall(h,comboCommand("ledger"));const saved=h.raw(),c=correctionCommand(h);
  for(const change of [x=>x.nexusQuickComboSessions[0].sources[0].before.notes="fabricated",x=>x.nexusQuickComboSessions[0].members[0].beforeMeta={status:"paused"}]){
   const tampered=clone(saved);change(tampered);const q=harness(tampered);await assert.rejects(comboCall(q,c));assert.equal(q.writes(),0);assert.deepEqual(q.raw(),tampered);
  }
  const bad=comboCommand("ledger");bad.grouping="mixed_syringe";
  for(const x of bad.entries)x.entry.dose.comboAdministration=bad.grouping;
  bad.entries[1].entry.dose.site="Abdomen — mid-right";
  const q=harness(s);await assert.rejects(comboCall(q,bad));assert.equal(q.writes(),0);
 });

 const preparedFixture=(mixed=false)=>{
  const s=seed(),a={compoundName:A,amount:1,unit:"mg",allocations:[{kitId:1,vialId:2,amount:1}]};
  s.supplies[0].vials[0].remainingMg=3;
  s.preparedDoses=[{id:"prep-one",createdAt:today+"T09:00",count:1,remainingCount:1,status:"prepared",components:[a]}];
  if(mixed){
   s.quickPlans.push({...s.quickPlans[0],id:"qp-b",compoundKey:B});
   s.supplies.push({id:3,name:B,activeKit:true,preparationMethod:"Injectable",vials:[{id:4,status:"open",remainingMg:2,vialMg:4}]});
   s.preparedDoses[0].components.push({compoundName:B,amount:2,unit:"mg",allocations:[{kitId:3,vialId:4,amount:2}]});
  }
  return s;
 };
 const preparedCommand=s=>({id:"session-prep-1",operation:"administer",preparedId:"prep-one",expectedPrepared:s.preparedDoses[0],date:today+"T12:00",method:"SubQ",site:"Abdomen — mid-right",members:s.preparedDoses[0].components.map((c,i)=>({name:c.compoundName,doseId:"prep-dose-"+i,intent:{planId:i?"qp-b":"qp-a",expectedRevision:2}}))});
 const preparedCall=(h,command)=>{h.c.preparedCommandJSON=JSON.stringify(command);return vm.runInContext("nexusCommitQuickPreparedOperation(JSON.parse(preparedCommandJSON))",h.c);};
 const preparedUndo=s=>({id:"session-prep-undo",operation:"undo",sessionId:"session-prep-1",members:s.nexusQuickPreparedSessions[0].members.map(m=>({name:m.name,expectedDose:m.dose,intent:{planId:m.dose.quickPlanId,expectedRevision:2}}))});
 await test("prepared single and mixed syringe use exact original allocation without double debit; grouped Undo restores only prepared count",async()=>{
  for(const mixed of [false,true]){
   const s=preparedFixture(mixed),h=harness(s),c=preparedCommand(s);
   await preparedCall(h,c);const logged=h.raw();
   assert.equal(h.writes(),1);assert.deepEqual(logged.supplies,s.supplies);assert.equal(logged.preparedDoses[0].remainingCount,0);
   assert.equal(logged.peptides[A].doses[0].quickPlanId,"qp-a");assert.deepEqual(logged.peptides[A].doses[0].allocations,s.preparedDoses[0].components[0].allocations);
   if(mixed)assert.equal(logged.peptides[B].doses[0].quickPlanId,"qp-b");
   await assert.rejects(preparedCall(h,c));assert.equal(h.writes(),1);
   const undo=preparedUndo(logged);await preparedCall(h,undo);const restored=h.raw();
   assert.deepEqual(restored.supplies,s.supplies);assert.deepEqual(restored.preparedDoses,s.preparedDoses);assert.equal(restored.peptides[A].doses.length,0);
   if(mixed)assert.equal(restored.peptides[B].doses.length,0);
   assert.equal(h.writes(),2);await assert.rejects(preparedCall(h,undo));assert.equal(h.writes(),2);
   const repeat={...c,id:"session-prep-repeat",members:c.members.map(m=>({...m,doseId:m.doseId+"-repeat"}))};
   await preparedCall(h,repeat);assert.equal(h.writes(),3);assert.deepEqual(h.raw().supplies,s.supplies);
  }
 });
 await test("prepared batch totals, missing vial, partial mixed selection, stale revision and mismatched allocation all reject without writes",async()=>{
  for(const mutate of [s=>{s.preparedDoses[0].count=2;s.preparedDoses[0].remainingCount=2;},s=>{delete s.preparedDoses[0].components[0].allocations[0].vialId;},s=>{s.preparedDoses[0].components[0].allocations[0].amount=.5;},s=>{s.supplies[0].vials[0].remainingMg=4;}]){
   const s=preparedFixture(true);mutate(s);const h=harness(s);await assert.rejects(preparedCall(h,preparedCommand(s)));assert.equal(h.writes(),0);assert.deepEqual(h.raw(),s);
  }
  for(const mutate of [c=>c.members.pop(),c=>c.members[1].intent.expectedRevision=1,c=>c.expectedPrepared.remainingCount=0]){
   const s=preparedFixture(true),h=harness(s),c=clone(preparedCommand(s));mutate(c);await assert.rejects(preparedCall(h,c));assert.equal(h.writes(),0);assert.deepEqual(h.raw(),s);
  }
 });
 await test("prepared exact blend ledger stays unchanged and refuses fabricated ledger identity",async()=>{
  const s=preparedFixture(),k=s.supplies[0];k.isBlend=true;k.doseLog=[{id:"prep-ledger",kind:"prepared",vialId:2,totalMgDrawn:1}];s.preparedDoses[0].components[0].allocations[0].ledgerId="prep-ledger";
  const h=harness(s);await preparedCall(h,preparedCommand(s));await preparedCall(h,preparedUndo(h.raw()));assert.deepEqual(h.raw().supplies,s.supplies);
  const bad=clone(s);bad.preparedDoses[0].components[0].allocations[0].ledgerId="missing";const q=harness(bad);await assert.rejects(preparedCall(q,preparedCommand(bad)));assert.equal(q.writes(),0);
 });
 await test("prepared grouped Undo blocks changed original stock or partial member history; ordinary prepared edits blocked",async()=>{
  const s=preparedFixture(true),h=harness(s);await preparedCall(h,preparedCommand(s));const saved=h.raw(),undo=preparedUndo(saved);
  for(const change of [x=>x.supplies[0].vials[0].remainingMg=2,x=>x.peptides[B].doses[0].notes="modified",x=>x.preparedDoses[0].remainingCount=1]){
   const changed=clone(saved);change(changed);const q=harness(changed);await assert.rejects(preparedCall(q,undo));assert.equal(q.writes(),0);assert.deepEqual(q.raw(),changed);
  }
  h.c.mutatedJSON=JSON.stringify({...saved,preparedDoses:[]});
  assert.throws(()=>vm.runInContext("nexusPlanOrdinaryTransition(state,JSON.parse(mutatedJSON))",h.c));assert.equal(h.writes(),1);
 });
 await test("prepared source fresh restore proof accepts exact saved and reversed states; tamper, quota and competing tab are no-write",async()=>{
  const s=preparedFixture(true),h=harness(s);await preparedCall(h,preparedCommand(s));const saved=h.raw();
  h.c.prepProofJSON=JSON.stringify(saved);assert.doesNotThrow(()=>vm.runInContext("nexusValidateFreshQuickSources(JSON.parse(prepProofJSON))",h.c));
  for(const change of [x=>x.preparedDoses[0].remainingCount=1,x=>x.supplies[0].vials[0].remainingMg=2,x=>delete x.peptides[A].doses[0].allocations]){
   const bad=clone(saved);change(bad);h.c.prepProofJSON=JSON.stringify(bad);assert.throws(()=>vm.runInContext("nexusValidateFreshQuickSources(JSON.parse(prepProofJSON))",h.c));
  }
  await preparedCall(h,preparedUndo(saved));h.c.prepProofJSON=JSON.stringify(h.raw());assert.doesNotThrow(()=>vm.runInContext("nexusValidateFreshQuickSources(JSON.parse(prepProofJSON))",h.c));
  const quota=harness(s,{quota:true});await assert.rejects(preparedCall(quota,preparedCommand(s)));assert.equal(quota.writes(),0);assert.deepEqual(quota.state(),s);
  const tab=harness(s),changed=clone(s);changed.dailyLogs.push({id:101});tab.external(changed);await assert.rejects(preparedCall(tab,preparedCommand(s)));assert.equal(tab.writes(),0);assert.deepEqual(tab.raw(),changed);
 });
 await test("prepared DEMO uses isolated explicit writer and never writes production storage",async()=>{
  const s=preparedFixture(),h=harness(s,{demo:true});await preparedCall(h,preparedCommand(s));assert.equal(h.state().preparedDoses[0].remainingCount,0);assert.deepEqual(h.raw(),s);assert.equal(h.writes(),0);
  await preparedCall(h,preparedUndo(h.state()));assert.deepEqual(h.state().preparedDoses,s.preparedDoses);assert.equal(h.writes(),0);
 });
 await test("explicit Start now changes only reviewed draft start, keeps end, history, inventory and revision guards",async()=>{
  const s=seed();Object.assign(s.quickPlans[0],{status:"draft",revision:1,name:"Fictional start",notes:"",startDate:"2027-01-02",endDate:"2027-01-10"});
  const h=harness(s);
  const start=()=>vm.runInContext('nexusCommitQuickLifecycleChange({kind:"start-draft-now",planId:"qp-a",expectedRevision:1})',h.c);
  await start();const next=h.raw();assert.equal(next.quickPlans[0].startDate,today);assert.equal(next.quickPlans[0].endDate,"2027-01-10");assert.equal(next.quickPlans[0].status,"active");assert.equal(next.quickPlans[0].revision,2);
  assert.deepEqual(next.supplies,s.supplies);assert.deepEqual(next.dailyLogs,s.dailyLogs);assert.deepEqual(next.peptides,s.peptides);
  await assert.rejects(start());assert.equal(h.writes(),1);
 });
 console.log(count+'/'+count+' real runtime writer contract checks PASS; runtime contract only');
})().catch(e=>{console.error(e);process.exitCode=1;});
