'use strict';
// Ownership and lifecycle contract. Activation is not exported through the browser
// bundle or wired to UI; only the ownership checks support the staged log writer.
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
// same lock before any ordinary schedule write; scoped runtime callers use this contract.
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
 if(!object(command)||!['activate-draft','start-draft-now'].includes(command.kind)||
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
 if(command.kind!=='start-draft-now'&&current.startDate<asOf)fail('Choose a start date on or after today before activation');
 if(current.endDate!=null&&current.endDate<asOf)fail('Draft end date has passed');
 persistence.previewActivation(snapshot,current.id,catalog);
 // Reuse the existing strict draft shape/identity/revision/no historical link
 // checks without any storage write; the returned draft is a copy.
 const {revision,...draft}=current;
 const result=persistence.planDraftChange(snapshot,{kind:'edit-draft',expectedRevision:revision,draft:command.kind==='start-draft-now'?{...draft,startDate:asOf}:draft},catalog);
 const record={...result.plan,status:result.plan.startDate===asOf?'active':'planned'};
 result.next.quickPlans=result.next.quickPlans.map(p=>p.id===record.id?record:p);
 assertQuickOwnership(result.next,catalog);
 return {next:result.next,plan:clone(record)};
}
async function saveActivation(writer,snapshot,command,catalog){
 if(!writer||typeof writer.transaction!=='function')fail('Shared exclusive writer required');
 const before=clone(snapshot),intent=clone(command),names=clone(catalog);
 return writer.transaction(before,prior=>planActivation(prior,intent,names));
}
// Candidate lifecycle only: no automatic promotion, catch-up obligations,
// retrospective log attribution, schedule transfer or UI exposure.
function planLifecycle(snapshot,command,catalog){
 if(!object(command)||Object.keys(command).some(k=>!['kind','planId','expectedRevision','asOf'].includes(k))||
    !['start-planned','pause','resume','end','archive'].includes(command.kind)||
    typeof command.planId!=='string'||!command.planId||!Number.isSafeInteger(command.expectedRevision)||command.expectedRevision<1)
  fail('Explicit lifecycle action and revision required');
 const asOf=exactDay(command.asOf),current=quickList(snapshot).find(p=>p.id===command.planId);
 if(!current||current.revision!==command.expectedRevision||!Number.isSafeInteger(current.revision+1))
  fail('Plan changed; reopen before lifecycle action');
 // Validate original ownership and identities even if the operation releases a reservation.
 persistence.projectOwners(snapshot,catalog);assertQuickOwnership(snapshot,catalog);
 if(snapshot.protocols.some(p=>String(p.id)===current.id))fail('Quick Protocol identity collides with Full Protocol');
 const within=asOf>=current.startDate&&(current.endDate==null||asOf<=current.endDate);
 const transition=(from,kind)=>({
  'planned:start-planned':'active','active:pause':'paused','paused:resume':'active',
  'planned:end':'ended','active:end':'ended','paused:end':'ended','ended:archive':'archived'
 })[from+':'+kind];
 const nextStatus=transition(current.status,command.kind);
 if(!nextStatus)fail('Lifecycle action not available for current status');
 if(['start-planned','pause','resume'].includes(command.kind)&&!within)fail('Lifecycle action outside chosen dates');
 if(['active','paused'].includes(current.status)&&asOf<current.startDate)fail('Lifecycle action predates start');
 const history=own(current,'lifecycleEvents')?current.lifecycleEvents:[];
 if(!Array.isArray(history))fail('Lifecycle history needs review');
 let last=null;
 for(const event of history){
  if(!object(event)||Object.keys(event).some(k=>!['kind','from','to','day','revision'].includes(k))||
     transition(event.from,event.kind)!==event.to||!Number.isSafeInteger(event.revision)||event.revision<2||
     exactDay(event.day)>asOf||(last&&(last.to!==event.from||last.day>event.day||last.revision+1!==event.revision)))
   fail('Lifecycle history cannot be verified');
  last=event;
 }
 if(last&&(last.to!==current.status||last.revision!==current.revision))fail('Lifecycle history differs from current plan');
 // Record only the explicit state change, preserving original schedule dates,
 // every dose and every inventory record. Pause intervals are not yet consumed
 // by app schedule readers; do not expose activation until those are qualified.
 const record={...clone(current),status:nextStatus,revision:current.revision+1,
   lifecycleEvents:[...clone(history),{kind:command.kind,from:current.status,to:nextStatus,day:asOf,revision:current.revision+1}]};
 const next=clone(snapshot);next.quickPlans=next.quickPlans.map(p=>p.id===record.id?record:p);
 assertQuickOwnership(next,catalog);
 return {next,plan:clone(record)};
}
async function saveLifecycle(writer,snapshot,command,catalog){
 if(!writer||typeof writer.transaction!=='function')fail('Shared exclusive writer required');
 const before=clone(snapshot),intent=clone(command),names=clone(catalog);
 return writer.transaction(before,prior=>planLifecycle(prior,intent,names));
}
module.exports=Object.freeze({assertQuickOwnership,assertOrdinaryTransition,planActivation,saveActivation,planLifecycle,saveLifecycle});
