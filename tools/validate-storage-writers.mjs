import fs from 'node:fs';
const files=Array.from({length:12},(_,i)=>'assets/js/'+String(i+1).padStart(2,'0')+'-nexus.js');
let count=0;
for(const file of files){
 const text=fs.readFileSync(file,'utf8');
 const writes=[...text.matchAll(/localStorage\s*\.\s*(setItem|removeItem)\s*\(\s*STORE_KEY\s*[,)]/g)];
 if(file==='assets/js/01-nexus.js'){
   if(writes.length!==2)throw Error('Canonical storage gateway missing/duplicated: '+writes.length);
   if(!text.includes('await writer.eraseExclusive(state)')||
      !text.includes('await writer.transaction(before,prior=>nexusPlanOrdinaryTransition(prior,proposed))')||
      /\bfunction\s+saveState\s*\(/.test(text)||
      /\b(?:saveLegacy|removeLegacy)\s*\(/.test(text))
     throw Error('Unlocked writer gateway detected or exclusive save/erase missing');
 }else if(writes.length)throw Error(file+' has '+writes.length+' direct main storage writes outside coordinator');
 count+=writes.length;
}
for(const file of ['assets/js/04-nexus.js','assets/js/10-nexus.js','assets/js/11-nexus.js','assets/js/12-nexus.js']){
 const text=fs.readFileSync(file,'utf8');
 if(file.includes('04-')&&!text.includes('writer.transaction(state,'))
   throw Error('Prepared/source transactions bypass shared writer');
 if(file.includes('10-')&&(!text.includes('await writer.transaction(saved,')||!text.includes('saveButton.disabled=true')))
   throw Error('Formulation stock bypasses exclusive shared writer');
 if(file.includes('11-')&&(!text.includes('await nexusCommitReviewedRestore(incoming,"manual")')||text.includes('writer.saveLegacy(next)')))
   throw Error('Manual restore must use the exclusive reviewed restoration gateway');
 if(file.includes('12-')&&(!text.includes('await nexusCommitReviewedRestore(restoreCandidate,"onboarding")')||text.includes('writer.saveLegacy(next)')))
   throw Error('Onboarding restoration must use exclusive reviewed restoration gateway');
}
// Fresh inventory-backed dose corrections and Undo must never fall back to a
// direct synchronous stock refund or history-only edit.
const doseRuntime=fs.readFileSync('assets/js/05-nexus.js','utf8');
const doseCore=fs.readFileSync('assets/js/01-nexus.js','utf8');
const restoreWriter=doseCore.slice(doseCore.indexOf('async function nexusCommitReviewedRestore('),doseCore.indexOf('/* Transitional exclusive CAS'));
let restorePosition=-1;
for(const expression of ['if(_demoActive)throw Error','const writer=nexusWriter(),originalRaw=writer.expected()','await writer.transaction(original,prior=>','nexusPlanReviewedRestore(prior,next,mode)','localStorage.setItem(recoveryKey,originalRaw)','localStorage.getItem(recoveryKey)!==originalRaw','state=result.next;_nexusLastSavedSnapshot=writer.expected()']){
 restorePosition=restoreWriter.indexOf(expression,restorePosition+1);
 if(restorePosition<0)throw Error('Restore must guard isolation, exact durable snapshot, recovery readback and commit acknowledgement: '+expression);
}
const correctionWriter=doseCore.slice(doseCore.indexOf('async function nexusCommitBackedDoseChange('),doseCore.indexOf('function enterDemoMode('));
const orderedCorrection=[
 'const plan=prior=>intent!==null?nexusPlanQuickDoseCorrection(prior,entry,intent,true):nexusPlanBackedDoseChange(prior,entry)',
 'const expected=intent!==null?writer.expected():null',
 'if(intent!==null&&typeof expected!=="string")throw Error',
 'await writer.transaction(intent!==null?JSON.parse(expected):state,plan)',
 'state=result.next;_nexusLastSavedSnapshot=writer.expected();return result'
];
let position=-1;
for(const expression of orderedCorrection){
 position=correctionWriter.indexOf(expression,position+1);
 if(position<0)throw Error('Backed correction must route and acknowledge an exclusive transaction: '+expression);
}
if(!doseCore.includes('function nexusPlanBackedDoseChange(snapshot,entry')||
   !doseCore.includes('function nexusPlanQuickDoseCorrection(')||
   !doseCore.includes('Original exact source missing')||
   !doseCore.includes('Only the most recent dose can be corrected through this safety path')||
   !doseRuntime.includes('changed=await nexusCommitBackedDoseChange({')||
   !doseRuntime.includes('const undone=await nexusCommitBackedDoseChange({')||
   !doseRuntime.includes('operation:"undo"'))
 throw Error('Backed dose edit/undo must use exact original vial and exclusive history transaction');
const runtime=fs.readFileSync('assets/js/04-nexus.js','utf8');
// The migrated Add to Open Vial flow must not fall back to last-entry
// history removal or uncoordinated legacy stock persistence.
if(!runtime.includes('planAddToOpenVial(snapshot,input)')||
   !runtime.includes('planUndoAddToOpenVial(snapshot,inverse)')||
   !runtime.includes('const writer=nexusWriter();')||
   !runtime.includes('await writer.transaction(saved,snapshot=>planAddToOpenVial(snapshot,input))')||
   !runtime.includes('await writer.transaction(JSON.parse(raw),')||
   runtime.includes('kit.wasteLog.pop(); // removes the addition-audit entry'))
  throw Error('Exact-vial addition/undo does not use exclusive event-addressed writer');

if(!runtime.includes('await writer.transaction(saved,snapshot=>planExclusiveVialRestock(snapshot,event))')||
   !runtime.includes('snapshot=>planUndoExclusiveVialRestock(snapshot,inverse)')||
   !runtime.includes('This kit needs inventory reconciliation before exclusive restocking')||
   !runtime.includes('Added vial has attached history; automatic undo blocked'))
  throw Error('Add Vials restock/Undo must use exclusive exact-ID transaction');

// Manual vial correction must stay inside the same exclusive writer; reject
// accidental fallback to legacy synchronous save or non-attributed history.
if(!runtime.includes('function planExclusiveVialAdjustment(snapshot,input)')||
   !runtime.includes('await writer.transaction(saved,snapshot=>planExclusiveVialAdjustment(snapshot,input))')||
   !runtime.includes('A reason is required for every correction')||
   !runtime.includes('adjustmentDeltaMg:deltaMg,stockBefore:before,stockAfter:after')||
   !runtime.includes('Transferred source must use the source-transfer reversal'))
  throw Error('Adjust Remaining Amount bypasses exclusive exact-vial/required-reason correction');

const physicalOutflow=fs.readFileSync('assets/js/09-nexus.js','utf8');
if(!physicalOutflow.includes('function planExclusivePhysicalOutflow(snapshot,input)')||
   !physicalOutflow.includes('function planUndoExclusivePhysicalOutflow(snapshot,input)')||
   !physicalOutflow.includes('await writer.transaction(saved,snapshot=>planExclusivePhysicalOutflow(snapshot,input))')||
   !physicalOutflow.includes('return planUndoExclusivePhysicalOutflow(snapshot,{kitId,eventId:txId,undoEventId:input.inverseId,date:input.date,loggedAt:input.reversedAt})')||
   !physicalOutflow.includes('Exact source vial unavailable or duplicated')||
   !physicalOutflow.includes('Choose the exact physical source')||
   !physicalOutflow.includes('Later vial history exists; undo blocked'))
  throw Error('Log Outflow / Undo must retain exclusive exact-vial transaction and event history');

// Edits to historic physical outflows must not mutate the event independently
// of the exact physical vial, or fall back to saveState() without a Web Lock.
if(!physicalOutflow.includes('function planExclusivePhysicalOutflowEdit(snapshot,input)')||
   !physicalOutflow.includes('await writer.transaction(saved,snapshot=>planExclusivePhysicalOutflowEdit(snapshot,input))')||
   !physicalOutflow.includes('tx.editHistory.push(')||
   !physicalOutflow.includes('Source vial changed since outflow; edit blocked')||
   !physicalOutflow.includes('A sealed whole-vial transfer cannot have its physical amount edited'))
  throw Error('Edit Outflow must be an exclusive exact-source stock-and-history transaction');

// Whole-kit retirement must not zero every vial after a smaller, unallocated
// kit-level waste record. Require one Web-Locked state write and per-vial audit.
if(!physicalOutflow.includes('function planExclusiveMarkKitDone(snapshot,input)')||
   !physicalOutflow.includes('await writer.transaction(saved,snapshot=>planExclusiveMarkKitDone(snapshot,input))')||
   !physicalOutflow.includes('Entered waste amount must match all remaining physical vial stock')||
   !physicalOutflow.includes('outflowKind:"retired_kit_vial",retirementId:input.completionId')||
   !physicalOutflow.includes('kit.kitDoneHistory.push('))
  throw Error('Mark Kit Done must be exclusive and exact-vial attributed');

if(!runtime.includes('nexusOrdinaryWriter(writer),durable,operation,{enabled:true}')||
   !doseRuntime.includes('writer.transaction(state,snapshot=>nexusPlanOrdinaryCapsuleOperation(snapshot,tx))')||
   !doseRuntime.includes('writer.transaction(state,snapshot=>nexusPlanOrdinaryCapsuleOperation(snapshot,reversal,true))')||
   !doseRuntime.includes('nexusGuardOrdinaryResult(state,NexusPreparedDoseTransaction.planDose(state,tx))')||
   !doseRuntime.includes('nexusGuardOrdinaryResult(state,NexusPreparedDoseTransaction.reverseDose(state,undo))')||
   !doseCore.includes('nexusPlanOrdinaryTransition(prior,result.next)'))
 throw Error('Ordinary prepared and capsule paths must retain attribution protection before persistence');
if(!runtime.includes('NexusPreparedDoseTransaction.executeExclusive(') ||
   runtime.includes('NexusPreparedDoseTransaction.planDose(snapshot,') ||
   runtime.includes('NexusPreparedDoseTransaction.reverseDose(snapshot,'))
  throw Error('Prepared nasal runtime bypasses exclusive transaction execution boundary');
// This release branch intentionally enables ONLY prepared nasal administration.
// Preserve the unrelated generic-transfer gate OFF. Require a verified durable
// snapshot, rejection of unsaved persistent changes, exclusive writer and readback.
if(!runtime.includes('NEXUS_PREPARATION_TRANSFER_CONTROLS_ENABLED = false'))
 throw Error('Unapproved generic preparation transfer enablement');
if(!runtime.includes('NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED = true')||
   !runtime.includes('const serialized=writer.expected();')||
   !runtime.includes('if(persistent(state)!==persistent(durable))')||
   !runtime.includes('NexusPreparedDoseTransaction.executeExclusive(')||
   !runtime.includes('state={...result.next,...transient};')||
   !runtime.includes('_nexusLastSavedSnapshot=writer.expected();'))
 throw Error('Prepared nasal enablement requires canonical exclusive CAS and readback');
const coordinator=fs.readFileSync('assets/js/nexus-write-coordinator.js','utf8');
if(/\b(?:saveLegacy|removeLegacy)\s*[:(,}]/.test(coordinator))throw Error('Unlocked coordinator API still exposed');
for(const file of files){
 const text=fs.readFileSync(file,'utf8');
 const active=text.replace(/^\s*\/\/.*$/gm,'');
 if(/\bsaveState\s*\(/.test(active)||/\b(?:saveLegacy|removeLegacy)\s*\(/.test(active))throw Error('Legacy save caller remains: '+file);
 const bareErase=[...active.matchAll(/(?<!function\s)nexusEraseSavedState\s*\(/g)];
 for(const m of bareErase){const preceding=active.slice(Math.max(0,m.index-18),m.index);if(!/await\s*$/.test(preceding))throw Error('Destructive erase not awaited: '+file);}
}
console.log('PASS: no unlocked app-state save/erase gateway; canonical exclusive adapters='+count);

