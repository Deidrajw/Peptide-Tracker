'use strict';
// Candidate-only: uses real shared writer contract in tests. Not loaded in LIVE/DEMO.
const model=require('./quick-plan-model.cjs');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const text=v=>typeof v==='string'&&v.length>0&&v.trim()===v;
const identity=v=>text(v)?v:Number.isSafeInteger(v)?String(v):null;
const clone=v=>JSON.parse(JSON.stringify(v));
const fullStatus=Object.freeze({draft:'draft',planned:'planned',active:'active',in_progress:'active',paused:'paused',completed:'ended',archived:'archived'});
// Explicit history-only records are not legacy schedule owners. Reject ambiguous
// shapes; an existing active/paused/archived record is never converted automatically.
function isQuickLogOnly(data){
  if(data?.status!=='log_only')return false;
  if(data.quickProtocolLogOnly!==true||!Array.isArray(data.doses)||
     Object.keys(data).some(k=>!['status','quickProtocolLogOnly','doses','unit','customColor'].includes(k)))
    fail('Ambiguous Quick Protocol history-only container');
  return true;
}
const legacyStatus=Object.freeze({active:'active',paused:'paused',archived:'archived'});
function fail(message){throw Error(message);}
function collections(snapshot){
  if(!object(snapshot)||!object(snapshot.plans)||!object(snapshot.peptides)||!object(snapshot.customPeptides)||!Array.isArray(snapshot.protocols))fail('Complete Nexus state required');
  // Existing migrate() reconstructs nested plans and drops unknown nested keys.
  // Keep the additive collection at the top level of the SAME shared state key.
  if(own(snapshot.plans,'quickPlans'))fail('Unexpected nested Quick Plans collection; review before saving');
  const quick=own(snapshot,'quickPlans')?snapshot.quickPlans:[];
  if(!Array.isArray(quick))fail('Quick Plan collection invalid');
  return quick;
}
function compoundResolver(snapshot,catalog){
  if(!Array.isArray(catalog))fail('Complete explicit compound catalogue required');
  const exact=new Set(),folded=new Map();
  for(const name of [...catalog,...Object.keys(snapshot.peptides),...Object.keys(snapshot.customPeptides)]){
    if(!text(name))fail('Invalid compound identity');
    const key=name.normalize('NFC').toLowerCase();
    if(folded.has(key)&&folded.get(key)!==name)fail('Ambiguous compound spelling; review before saving');
    exact.add(name);folded.set(key,name);
  }
  for(const name of Object.keys(snapshot.peptides))if(own(snapshot.customPeptides,name))fail('Compound exists in both storage buckets; reconcile before saving');
  return name=>{if(!exact.has(name))fail('Unrecognized exact compound identity');return name;};
}
function projectOwners(snapshot,catalog){
  const quick=collections(snapshot),resolve=compoundResolver(snapshot,catalog);
  const result=[],ids=new Set();
  for(const p of snapshot.protocols){
    if(!object(p)||!identity(p.id)||!own(fullStatus,p.status)||!Array.isArray(p.compounds))fail('Unrecognized existing protocol');
    const id=identity(p.id);if(ids.has(id))fail('Duplicate protocol identity');ids.add(id);
    const compounds=new Set();
    for(const c of p.compounds){
      if(!object(c))fail('Invalid protocol compound');
      const compoundKey=resolve(c.name);
      if(compounds.has(compoundKey))fail('Duplicate compound inside protocol');compounds.add(compoundKey);
      result.push({kind:'full',id,compoundKey,status:fullStatus[p.status]});
    }
  }
  // Legacy compound schedule lacks reliable ownership for ordinary full protocols.
  // Reserve it even when a full plan also names the compound; do not guess that it's safe to transfer.
  for(const bucket of ['peptides','customPeptides']){
    for(const [name,data] of Object.entries(snapshot[bucket])){
      if(!object(data))fail('Invalid legacy compound record');
      if(isQuickLogOnly(data)){resolve(name);continue;}
      const status=own(data,'status')?data.status:'active'; // mirrors existing migration
      if(!own(legacyStatus,status))fail('Unrecognized legacy compound status');
      result.push({kind:'legacy',id:bucket+':'+name,compoundKey:resolve(name),status:legacyStatus[status]});
    }
  }
  for(const plan of quick){
    model.validate(plan);
    resolve(plan.compoundKey);
    if(ids.has(plan.id))fail('Duplicate plan identity');ids.add(plan.id);
    if(!Number.isSafeInteger(plan.revision)||plan.revision<1)fail('Invalid plan revision');
    result.push({kind:'quick',id:plan.id,compoundKey:plan.compoundKey,status:plan.status});
  }
  return result;
}
const FIELDS=new Set(['id','compoundKey','type','status','startDate','endDate','weekdays','weeklyTarget','name','notes']);
function cleanDraft(draft){
  if(!object(draft)||Object.keys(draft).some(k=>!FIELDS.has(k)))fail('Unexpected draft field');
  if(!/^qp-[A-Za-z0-9_-]{1,100}$/.test(draft.id||'')||draft.status!=='draft')fail('Explicit draft identity required');
  if(typeof draft.name!=='string'||draft.name.length>160||typeof draft.notes!=='string'||draft.notes.length>2000)fail('Invalid draft text');
  model.validate(draft);
  // No default compound, amount, frequency, time or clinical recommendations.
  return clone(draft);
}
function planDraftChange(snapshot,operation,catalog){
  if(!object(operation)||!['create-draft','edit-draft'].includes(operation.kind)||
     Object.keys(operation).some(k=>!['kind','draft','expectedRevision'].includes(k)))fail('Unsupported draft operation');
  const draft=cleanDraft(operation.draft),owners=projectOwners(snapshot,catalog);
  const resolve=compoundResolver(snapshot,catalog);resolve(draft.compoundKey);
  const quick=collections(snapshot);
  const existing=quick.find(p=>p.id===draft.id);
  let revision=1;
  if(operation.kind==='create-draft'){
    if(operation.expectedRevision!==undefined||existing||owners.some(o=>o.kind==='full'&&o.id===draft.id)||
       snapshot.protocols.some(p=>identity(p.id)===draft.id))fail('Draft identity already exists or stale create');
  }else{
    if(!existing||existing.status!=='draft'||existing.revision!==operation.expectedRevision)fail('Draft changed; reopen before editing');
    if(existing.compoundKey!==draft.compoundKey)fail('Compound identity cannot change on an existing draft');
    if(!Number.isSafeInteger(existing.revision+1))fail('Draft revision limit reached');
    revision=existing.revision+1;
  }
  // Unexpected historical links to a draft are anomalous; no modification or reattribution.
  for(const bucket of ['peptides','customPeptides'])for(const data of Object.values(snapshot[bucket])){
    if(data.doses!=null&&!Array.isArray(data.doses))fail('Dose history needs review');
    if((data.doses||[]).some(log=>log&&log.quickPlanId===draft.id))fail('Draft already has attributed history; review required');
  }
  const next=clone(snapshot),list=collections(next);
  const record={...draft,revision};
  next.quickPlans=operation.kind==='create-draft'?[...list,record]:list.map(p=>p.id===record.id?record:p);
  return {next,plan:clone(record)};
}
function previewActivation(snapshot,draftId,catalog){
  const quick=collections(snapshot),owners=projectOwners(snapshot,catalog);
  const plan=quick.find(p=>p.id===draftId);
  if(!plan||plan.status!=='draft')fail('Only an existing draft can be reviewed');
  const candidate={...plan,status:'active'};
  model.assertSingleOwner(candidate,owners);
  // Deliberately no activation mutation until schedule integration and reverse ownership
  // guard in full/legacy paths are qualified.
  return {eligible:true,planId:plan.id};
}
async function saveDraft(writer,snapshot,operation,catalog){
  if(!writer||typeof writer.transaction!=='function')fail('Shared exclusive writer required');
  // Capture the form before waiting; use unchanged current snapshot for CAS.
  const command=clone(operation),names=clone(catalog),current=clone(snapshot);
  return writer.transaction(current,prior=>planDraftChange(prior,command,names));
}
module.exports=Object.freeze({projectOwners,planDraftChange,previewActivation,saveDraft});
