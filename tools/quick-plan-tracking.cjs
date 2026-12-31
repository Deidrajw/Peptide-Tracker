'use strict';
// Read/attribution contract. Bundled for explicit writer integration; activation remains disabled.
const model=require('./quick-plan-model.cjs');
const {projectOwners}=require('./quick-plan-persistence.cjs');
const {assertQuickOwnership,assertOrdinaryTransition}=require('./quick-plan-activation.cjs');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const copy=v=>JSON.parse(JSON.stringify(v));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fail=m=>{throw Error(m)};
const exactDay=d=>{model.validate({id:'day',compoundKey:'day',status:'draft',type:'as_needed',startDate:d});return d;};
const identity=id=>typeof id==='string'&&id.trim()===id&&id.length?id:Number.isSafeInteger(id)?String(id):fail('Stable original dose identity required');
function plans(snapshot,catalog){
 projectOwners(snapshot,catalog);assertQuickOwnership(snapshot,catalog);
 return snapshot.quickPlans||[];
}
function rows(snapshot){
 const result=[];
 for(const bucket of ['peptides','customPeptides'])for(const [compound,record] of Object.entries(snapshot[bucket])){
  if(record.doses!=null&&!Array.isArray(record.doses))fail('Dose history needs review');
  for(const dose of record.doses||[]){
   if(!dose||typeof dose!=='object'||Array.isArray(dose))fail('Invalid original dose record');
   result.push({bucket,compound,dose});
  }
 }
 return result;
}
function key(row){return JSON.stringify([row.bucket,row.compound,identity(row.dose.id)]);}
function attributed(snapshot,catalog){
 const list=plans(snapshot,catalog),all=rows(snapshot),result=[];
 const matches=new Map(),counts=new Map();
 for(const row of all){
  const d=row.dose;
  if(d.id!=null){const id=key(row);counts.set(id,(counts.get(id)||0)+1);}
  if(!own(d,'quickPlanId')&&!own(d,'quickPlanLocalDate'))continue;
  const plan=list.find(p=>p.id===d.quickPlanId);
  if(!plan||plan.status==='draft'||plan.compoundKey!==row.compound)fail('Invalid explicit Quick Protocol attribution');
  const date=exactDay(d.quickPlanLocalDate);
  if(date<plan.startDate||(plan.endDate!=null&&date>plan.endDate))fail('Attribution outside plan dates');
  const id=key(row);matches.set(id,(matches.get(id)||0)+1);
  result.push({id,planId:plan.id,compoundKey:row.compound,date,state:'recorded'});
 }
 // Reject duplicate original records (including an untagged duplicate of a tagged ID).
 for(const id of matches.keys())if(counts.get(id)!==1)fail('Duplicate attributed original dose identity');
 return result;
}
function projectDay(snapshot,{day,asOf},catalog){
 exactDay(day);exactDay(asOf);
 const list=plans(snapshot,catalog),records=attributed(snapshot,catalog);
 // No retrospective reconstruction of expected tasks. Past rows are actual records only.
 const fixed=day<asOf?[]:list.filter(p=>model.onCalendar(p,day)).map(p=>({planId:p.id,compoundKey:p.compoundKey,date:day}));
 const tracking=list.filter(p=>['active','paused','planned'].includes(p.status)).map(p=>({
  planId:p.id,compoundKey:p.compoundKey,status:p.status,type:p.type,
  needsLifecycleReview:(p.status==='planned'&&p.startDate<=asOf)||(p.endDate!=null&&p.endDate<asOf),
  progress:model.progress(p,asOf,records)
 }));
 return {fixed,tracking,history:records.filter(r=>r.date===day&&day<=asOf)};
}
// Trusted dose planner candidate only: annotates one newly appended original record,
// never creates a log container, never relinks history, does not perform a write or
// validate vial arithmetic. The caller must use the real locked writer and its
// authoritative local-day resolver when eventually integrating this contract.
function annotateNewDose(prior,next,command,catalog,resolveLocalDay){
 if(!command||Object.keys(command).some(k=>!['planId','expectedRevision','bucket','compoundKey','doseId','localDate','asOf'].includes(k))||
    !['peptides','customPeptides'].includes(command.bucket)||typeof resolveLocalDay!=='function')fail('Explicit dose attribution intent required');
 const {planId,expectedRevision,bucket,compoundKey,doseId,localDate,asOf}=command;
 exactDay(localDate);exactDay(asOf);
 const current=plans(prior,catalog).find(p=>p.id===planId);
 if(!current||current.status!=='active'||current.revision!==expectedRevision||current.compoundKey!==compoundKey)fail('Active matching plan revision required');
 if(localDate<current.startDate||localDate>asOf||(current.endDate!=null&&localDate>current.endDate))fail('Dose date outside active date bounds');
 assertOrdinaryTransition(prior,next,catalog);
 const original=prior[bucket][compoundKey],candidate=next[bucket][compoundKey];
 if(!original||!candidate)fail('Existing non-reserving log container required');
 const before=rows(prior),after=rows(next),target=JSON.stringify([bucket,compoundKey,identity(doseId)]);
 const found=after.filter(r=>key(r)===target);
 if(before.some(r=>key(r)===target)||found.length!==1||after.length!==before.length+1)fail('Exactly one new original dose required');
 if(!same(before.map(r=>[key(r),r.dose]),after.filter(r=>key(r)!==target).map(r=>[key(r),r.dose])))fail('Existing dose history changed');
 const d=found[0].dose;
 if(own(d,'quickPlanId')||own(d,'quickPlanLocalDate')||resolveLocalDay(d.date)!==localDate)fail('Original local day or attribution mismatch');
 const result=copy(next);
 const log=result[bucket][compoundKey].doses.find(r=>identity(r.id)===identity(doseId));
 log.quickPlanId=planId;log.quickPlanLocalDate=localDate;
 attributed(result,catalog);
 return result;
}
// Explicit transaction adapter: stage an explicit non-scheduling container within
// the same proposed transaction, then run the existing trusted dose planner.
// No ordinary action or existing legacy record can be silently converted.
function planQuickDose(prior,command,catalog,resolveLocalDay,planner){
 if(typeof planner!=='function'||!command||!['peptides','customPeptides'].includes(command.bucket))fail('Trusted dose planner and explicit bucket required');
 const plan=plans(prior,catalog).find(p=>p.id===command.planId);
 if(!plan||plan.status!=='active'||plan.revision!==command.expectedRevision||plan.compoundKey!==command.compoundKey)fail('Active matching plan revision required');
 const staged=copy(prior),bucket=staged[command.bucket],name=command.compoundKey;
 if(!own(bucket,name)){
  if(own(staged[command.bucket==='peptides'?'customPeptides':'peptides'],name))fail('Existing compound belongs to another bucket');
  bucket[name]={status:'log_only',quickProtocolLogOnly:true,doses:[]};
 }
 const next=planner(copy(staged));
 // A trusted planner may debit stock; it must not change the original container shape.
 const before=staged[command.bucket][name],after=next?.[command.bucket]?.[name];
 if(!after||!same(Object.fromEntries(Object.entries(before).filter(([k])=>k!=='doses')),Object.fromEntries(Object.entries(after).filter(([k])=>k!=='doses'))))fail('Log container metadata changed');
 return annotateNewDose(staged,next,command,catalog,resolveLocalDay);
}
module.exports=Object.freeze({attributed,projectDay,annotateNewDose,planQuickDose});
