'use strict';
// Isolated ownership/lifecycle qualification only. NOT bundled, exposed to UI,
// or called by production. An activation is not safe until the real reverse
// writers, schedule readers, attribution, and lifecycle paths are integrated.
const model=require('./quick-plan-model.cjs');
const persistence=require('./quick-plan-persistence.cjs');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const clone=v=>JSON.parse(JSON.stringify(v));
const reserved=new Set(['planned','active','paused']);
function fail(message){throw Error(message);}
function quickList(snapshot){
 if(!object(snapshot)||!object(snapshot.plans))fail('Complete Nexus state required');
 if(own(snapshot.plans,'quickPlans'))fail('Unexpected nested Quick Protocol collection');
 const list=own(snapshot,'quickPlans')?snapshot.quickPlans:[];
 if(!Array.isArray(list))fail('Quick Protocol collection invalid');
 const ids=new Set();
 for(const plan of list){
  model.validate(plan);
  if(ids.has(plan.id)||!Number.isSafeInteger(plan.revision)||plan.revision<1)fail('Invalid Quick Protocol identity or revision');
  ids.add(plan.id);
 }
 return list;
}
// Deliberately not a universal legacy uniqueness rule. Existing Full/Legacy
// overlaps remain untouched; only a reserved Quick Protocol requires a
// complete projection and exclusive ownership. Do not infer schedule transfer.
function assertQuickOwnership(snapshot,catalog){
 const plans=quickList(snapshot).filter(p=>reserved.has(p.status));
 if(!plans.length)return true;
 const owners=persistence.projectOwners(snapshot,catalog);
 // projectOwners emits per-compound full records; also check empty drafts.
 const fullIds=new Set(snapshot.protocols.map(p=>String(p.id)));
 for(const plan of plans){
  if(fullIds.has(plan.id))fail('Quick Protocol identity collides with Full Protocol');
  model.assertSingleOwner(plan,owners);
 }
 return true;
}
// For an ordinary, non-Quick operation, the Quick collection must be unchanged
// and the proposed result must not create an additional owner. Call inside the
// same lock before any write; this is only a pure contract, not a wired guard.
function assertOrdinaryTransition(prior,next,catalog){
 quickList(prior);quickList(next);
 if(own(prior,'quickPlans')!==own(next,'quickPlans')||
    JSON.stringify(prior.quickPlans)!==JSON.stringify(next.quickPlans))
  fail('Ordinary save cannot change Quick Protocol records');
 return assertQuickOwnership(next,catalog);
}
function exactDay(value){
 // Reuse canonical date validation via a deliberately inert validation probe.
 model.validate({id:'date-check',compoundKey:'date-check',status:'draft',type:'as_needed',startDate:value});
 return value;
}
function planActivation(snapshot,command,catalog){
 if(!object(command)||command.kind!=='activate-draft'||
    Object.keys(command).some(k=>!['kind','planId','expectedRevision','asOf'].includes(k))||
    typeof command.planId!=='string'||!command.planId||
    !Number.isSafeInteger(command.expectedRevision)||command.expectedRevision<1)
  fail('Explicit draft activation and revision required');
 const asOf=exactDay(command.asOf);
 const current=quickList(snapshot).find(p=>p.id===command.planId);
 if(!current||current.status!=='draft'||current.revision!==command.expectedRevision)
  fail('Draft changed; reopen before activation');
 // No retrospective obligations, silently adjusted dates, or expired activation.
 // Future dates remain planned; promotion is a separate, not-yet-wired lifecycle step.
 if(current.startDate<asOf)fail('Choose a start date on or after today before activation');
 if(current.endDate!=null&&current.endDate<asOf)fail('Draft end date has passed');
 persistence.previewActivation(snapshot,current.id,catalog);
 // Reuse the existing strict draft shape/identity/revision/no historical link
 // checks without any storage write; the returned draft is a copy.
 const {revision,...draft}=current;
 const result=persistence.planDraftChange(snapshot,{kind:'edit-draft',expectedRevision:revision,draft},catalog);
 const record={...result.plan,status:current.startDate===asOf?'active':'planned'};
 result.next.quickPlans=result.next.quickPlans.map(p=>p.id===record.id?record:p);
 assertQuickOwnership(result.next,catalog);
 return {next:result.next,plan:clone(record)};
}
async function saveActivation(writer,snapshot,command,catalog){
 if(!writer||typeof writer.transaction!=='function')fail('Shared exclusive writer required');
 const before=clone(snapshot),intent=clone(command),names=clone(catalog);
 return writer.transaction(before,prior=>planActivation(prior,intent,names));
}
module.exports=Object.freeze({assertQuickOwnership,assertOrdinaryTransition,planActivation,saveActivation});
