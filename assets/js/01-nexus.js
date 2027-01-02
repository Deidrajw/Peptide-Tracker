
"use strict";

// ─── Theme ────────────────────────────────────────────────────────────────────
(function() {
  const saved = localStorage.getItem('pep-theme') || 'dark';
  if (saved === 'light') document.documentElement.dataset.theme = 'light';
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = saved === 'light' ? '🌙' : '☀️';
})();
function toggleTheme() {
  const isLight = document.documentElement.dataset.theme === 'light';
  const next = isLight ? 'dark' : 'light';
  if (next === 'dark') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = 'light';
  localStorage.setItem('pep-theme', next);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = next === 'light' ? '🌙' : '☀️';
}

// ─── Persistence (localStorage) ────────────────────────────────────────────
const STORE_KEY = "peptide-tracker-html-v1";
function loadState() {
  try { const r = localStorage.getItem(STORE_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
// ── DEVELOPER DEMO MODE ──────────────────────────────────────────────────────
let _realState = null;
let _demoActive = false;

function isDemoMode() { return _demoActive; }

// Safety foundation: retain the original browser data before this build writes/migrates it.
// The backup is local to this browser, created once, and never contains demo data.
const PRE_UPGRADE_BACKUP_KEY = STORE_KEY + "-pre-upgrade-backup-20261021";
function preserveOriginalState() {
  try {
    if (localStorage.getItem(PRE_UPGRADE_BACKUP_KEY) !== null) return;
    const original = localStorage.getItem(STORE_KEY);
    if (original !== null) localStorage.setItem(PRE_UPGRADE_BACKUP_KEY, original);
  } catch (e) { console.error("Unable to preserve pre-upgrade state", e); showSaveWarning(); }
}
let _saveWarningShown = false;
function showSaveWarning() {
  if (_saveWarningShown) return;
  _saveWarningShown = true;
  const warning = document.createElement('div');
  warning.id = 'nexus-storage-warning';
  warning.setAttribute('role', 'alert');
  warning.style.cssText = 'position:fixed;z-index:99999;left:12px;right:12px;bottom:calc(82px + env(safe-area-inset-bottom));padding:14px 16px;border-radius:12px;background:#702626;color:#fff;box-shadow:0 6px 25px #0007;font:600 14px/1.5 system-ui,sans-serif';
  const copy=document.createElement('span');
  copy.textContent='Changes could not be saved on this device. Check browser storage and export a backup before closing the app.';
  copy.style.cssText='display:block;padding-right:42px';
  const dismiss=document.createElement('button');
  dismiss.type='button';
  dismiss.setAttribute('aria-label','Dismiss storage warning');
  dismiss.style.cssText='position:absolute;right:8px;top:8px;min-width:44px;min-height:44px;border:1px solid #ffffff66;border-radius:10px;background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer';
  dismiss.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  dismiss.onclick=()=>{warning.remove();_saveWarningShown=false;};
  warning.append(copy,dismiss);
  document.body.appendChild(warning);
}
// A successful verified write resolves a previous save-error notice.
function clearSaveWarningAfterVerifiedWrite() {
  const banner=document.getElementById("nexus-storage-warning");
  if(banner)banner.remove();
  _saveWarningShown=false;
}
// All durable application state writes share one exclusive Web Lock and one
// storage key. The retired synchronous gateway is forbidden by CI. Reviewed
// optimistic legacy handlers await the exclusive write and roll back on failure.
// LIVE nasal controls remain separately disabled until release safety approval.
let _nexusLastSavedSnapshot = (()=>{try{return localStorage.getItem(STORE_KEY)}catch{return null}})();
let _nexusSharedWriter=null;
function nexusWriter() {
  if(!_nexusSharedWriter){
    if(!globalThis.NexusWriteCoordinator) throw Error("Shared state writer is unavailable");
    const lock=(typeof navigator!=="undefined"&&navigator.locks&&typeof navigator.locks.request==="function")
      ? (name,action)=>navigator.locks.request(name,{mode:"exclusive"},action):null;
    _nexusSharedWriter=globalThis.NexusWriteCoordinator.create({
      read:()=>localStorage.getItem(STORE_KEY),
      write:serialized=>localStorage.setItem(STORE_KEY,serialized),
      remove:()=>localStorage.removeItem(STORE_KEY),
      lock,lockName:STORE_KEY+":inventory-transfer",initialSnapshot:_nexusLastSavedSnapshot
    });
  }
  return _nexusSharedWriter;
}
async function nexusEraseSavedState() {
  if(_demoActive)throw Error("Cannot erase real data while demo is active");
  try {
    const writer=nexusWriter();
    await writer.eraseExclusive(state);
    _nexusLastSavedSnapshot=writer.expected();
    return true;
  }catch(error){
    console.error("Nexus erase rejected",error);
    showSaveWarning();
    return false;
  }
}
// The synchronous saveState gateway was retired: app writes require awaited exclusive readback.

// Ordinary schedule writes may not create a competing owner or modify Quick
// records. Keep legacy snapshots with no Quick collection on the existing path.
// Append-only provenance for newly captured exact sessions. Older combo rows
// have no proof and cannot enter the new grouped correction path.
function nexusQuickComboLedger(snapshot){
 const value=snapshot?.nexusQuickComboSessions;
 if(value===undefined)return [];
 if(!Array.isArray(value))throw Error("Combination provenance needs review");
 const ids=new Set(),sessions=new Set(),reversed=new Set();
 for(const e of value){
   if(!e||typeof e.id!=="string"||!e.id||ids.has(e.id))throw Error("Invalid combination provenance identity");
   ids.add(e.id);
   if(e.kind==="session"){
     if(!Array.isArray(e.members)||!e.members.length||!Array.isArray(e.sources)||!e.sources.length)
       throw Error("Incomplete combination provenance");
     sessions.add(e.id);
   }else if(e.kind==="reversal"){
     if(!sessions.has(e.reverses)||reversed.has(e.reverses))throw Error("Invalid combination reversal provenance");
     reversed.add(e.reverses);
   }else throw Error("Unknown combination provenance event");
 }
 return value;
}
function nexusIsProtectedQuickComboDose(snapshot,dose){
 return dose?.comboId!=null&&nexusQuickComboLedger(snapshot).some(e=>e.kind==="session"&&e.id===String(dose.comboId));
}
function nexusGuardQuickComboOrdinary(prior,next){
 const before=nexusQuickComboLedger(prior),after=nexusQuickComboLedger(next);
 if(JSON.stringify(before)!==JSON.stringify(after))throw Error("Combination provenance requires an explicit session operation");
 if(!before.length)return;
 const ids=new Set(before.filter(e=>e.kind==="session").map(e=>e.id));
 const rows=s=>["peptides","customPeptides"].flatMap(b=>Object.keys(s?.[b]||{}).sort().flatMap(n=>
   (s[b][n].doses||[]).filter(d=>ids.has(String(d.comboId))).map(d=>[b,n,d])));
 if(JSON.stringify(rows(prior))!==JSON.stringify(rows(next)))throw Error("Combination members require grouped correction");
}
// Prepared stock already left the vial at preparation. Only one explicitly
// identified syringe is eligible; a legacy batch total is not per-syringe proof.
function nexusQuickPreparedLedger(snapshot){
 const ledger=snapshot?.nexusQuickPreparedSessions;
 if(ledger===undefined)return [];
 if(!Array.isArray(ledger))throw Error("Prepared syringe provenance needs review");
 const ids=new Set(),sessions=new Map(),active=new Map();
 for(const e of ledger){
   if(!e||typeof e.id!=="string"||!e.id||ids.has(e.id))throw Error("Invalid prepared session identity");
   ids.add(e.id);
   if(e.kind==="session"){
     if(e.preparedId==null||!e.before||!e.after||!Array.isArray(e.members)||!e.members.length||!Array.isArray(e.sources)||!e.sources.length||active.has(String(e.preparedId)))throw Error("Incomplete prepared session");
     sessions.set(e.id,e);active.set(String(e.preparedId),e.id);
   }else if(e.kind==="undo"){
     const s=sessions.get(e.reverses);
     if(!s||active.get(String(s.preparedId))!==s.id||e.day!==s.day)throw Error("Invalid prepared reversal");
     active.delete(String(s.preparedId));
   }else throw Error("Unknown prepared session event");
 }
 return ledger;
}
function nexusQuickPreparedRows(snapshot){
 return ["peptides","customPeptides"].flatMap(bucket=>Object.entries(snapshot?.[bucket]||{}).flatMap(([name,r])=>(r.doses||[]).map(dose=>({bucket,name,dose}))));
}
function nexusGuardQuickPreparedOrdinary(prior,next){
 const before=nexusQuickPreparedLedger(prior),after=nexusQuickPreparedLedger(next);
 if(JSON.stringify(before)!==JSON.stringify(after))throw Error("Prepared syringe session requires explicit review");
 const ids=new Set(before.filter(e=>e.kind==="session").map(e=>String(e.preparedId)));
 const view=s=>[(s?.preparedDoses||[]).filter(p=>ids.has(String(p.id))),nexusQuickPreparedRows(s).filter(r=>r.dose.preparedSessionId!==undefined||ids.has(String(r.dose.fromPreparedId)))];
 if(JSON.stringify(view(prior))!==JSON.stringify(view(next)))throw Error("Prepared syringe and member history require grouped correction");
}
function nexusQuickPreparedProof(snapshot,p){
 const fail=m=>{throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const exact=(values,id)=>{const matches=(values||[]).filter(v=>String(v.id)===String(id));if(matches.length!==1)fail("Unique original source required");return matches[0];};
 if(!p||p.id==null||!Number.isFinite(Date.parse(p.createdAt))||p.count!==1||p.remainingCount!==1||
    (p.status!==undefined&&p.status!=="prepared")||p.administeredAt!==undefined)fail("Only an exact unused single syringe is supported");
 if(p.components!==undefined&&(!Array.isArray(p.components)||!p.components.length))fail("Invalid syringe components");
 const parts=p.components||[{compoundName:p.compound,amount:p.amountEach,unit:p.unit,allocations:p.allocations}];
 if(parts.length===1&&p.compound!==undefined&&(p.compound!==parts[0].compoundName||Number(p.amountEach)!==Number(parts[0].amount)||p.unit!==parts[0].unit||!same(p.allocations,parts[0].allocations)))fail("Prepared source mirrors differ");
 if(new Set(parts.map(c=>c.compoundName)).size!==parts.length)fail("Duplicate syringe compound");
 const kits=new Map(),seen=new Set();
 for(const c of parts){
   const amount=Number(c.amount);
   if(typeof c.compoundName!=="string"||!c.compoundName||!["mg","mcg"].includes(c.unit)||c.unit!==cfg(c.compoundName).unit||!Number.isFinite(amount)||amount<=0||!Array.isArray(c.allocations)||!c.allocations.length)fail("Exact recorded component and unit required");
   let total=0;
   for(const a of c.allocations){
     if(a.kitId==null||a.vialId==null||!Number.isFinite(Number(a.amount))||Number(a.amount)<=0)fail("Exact original vial allocation required");
     const k=exact(snapshot.supplies,a.kitId),v=exact(k.vials,a.vialId),key=JSON.stringify([String(k.id),String(v.id)]);
     const mg=Number(a.amount)/(c.unit==="mcg"?1000:1),capacity=Number(v.vialMg||k.vialMg);
     if(k.name!==c.compoundName||seen.has(key)||!Number.isFinite(capacity)||mg>capacity||!["open","active","empty"].includes(v.status))fail("Prepared source identity or capacity differs");
     if(k.isBlend){
       const log=exact(k.doseLog,a.ledgerId);
       if(a.ledgerId==null||log.kind!=="prepared"||String(log.vialId)!==String(v.id)||!Number.isFinite(Number(log.totalMgDrawn))||Math.abs(Number(log.totalMgDrawn)-mg)>0.000001)fail("Original prepared blend ledger differs");
     }else if(a.ledgerId!=null||!Number.isFinite(v.remainingMg)||v.remainingMg<0||v.remainingMg+mg>capacity+0.000001)fail("Original physical preparation cannot be reconciled");
     seen.add(key);kits.set(String(k.id),k);total+=Number(a.amount);
   }
   if(Math.abs(total-amount)>0.000001)fail("Prepared component allocation differs from recorded contents");
 }
 return {parts,sources:[...kits].map(([id,kit])=>({id,kit}))};
}
// Validate original prepared records, complete member sets and terminal
// prepared counts. Fresh restore additionally requires exact source snapshots.
function nexusValidateQuickPreparedSessions(snapshot,strictSources=false){
 const ledger=nexusQuickPreparedLedger(snapshot),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fail=m=>{throw Error(m)};
 const rows=nexusQuickPreparedRows(snapshot),reversed=new Set(ledger.filter(e=>e.kind==="undo").map(e=>e.reverses)),terminal=new Map(),keys=new Set(),recognized=new Set();
 for(const e of ledger){
   if(e.kind==="undo")continue;
   const sourceSnapshot={supplies:e.sources.map(s=>s.kit)},proof=nexusQuickPreparedProof(sourceSnapshot,e.before);
   const expected={...e.before,remainingCount:0,status:"administered",administeredAt:e.date};
   if(String(e.before.id)!==String(e.preparedId)||!same(e.after,expected)||!same(proof.sources,e.sources)||e.members.length!==proof.parts.length||!Number.isFinite(Date.parse(e.date))||Date.parse(e.date)<Date.parse(e.before.createdAt))fail("Prepared session checkpoint differs");
   const prior=terminal.get(String(e.preparedId));
   if(prior&&!same(prior,e.before))fail("Prepared reuse checkpoint differs");
   terminal.set(String(e.preparedId),reversed.has(e.id)?e.before:e.after);
   if(new Set(e.members.map(m=>m.dose?.site)).size!==1||new Set(e.members.map(m=>m.dose?.method)).size!==1)fail("Prepared member administration differs");
   const names=new Set();
   for(const m of e.members){
     const part=proof.parts.find(c=>c.compoundName===m.name),d=m.dose,p=snapshot.quickPlans?.find(p=>p.id===d?.quickPlanId);
     const key=JSON.stringify([m.bucket,m.name,String(d?.id)]);
     if(!part||names.has(m.name)||keys.has(key)||!["peptides","customPeptides"].includes(m.bucket)||m.bucket!==(PEPTIDES[m.name]?"peptides":"customPeptides")||!d||d.id==null||d.preparedSessionId!==e.id||String(d.fromPreparedId)!==String(e.preparedId)||d.trackingMode!=="backed"||d.date!==e.date||d.quickPlanLocalDate!==e.day||!["SubQ","IM"].includes(d.method)||!nexusAdminSites(d.method).includes(d.site)||!p||p.status==="draft"||p.compoundKey!==m.name||e.day<p.startDate||(p.endDate&&e.day>p.endDate)||Number(d.dose)!==Number(part.amount)||!same(d.allocations,part.allocations)||d.kitId!==null||d.comboId!=null||d.sourceKind!=null)fail("Prepared member proof differs");
     names.add(m.name);keys.add(key);
     const matches=rows.filter(r=>r.bucket===m.bucket&&r.name===m.name&&String(r.dose.id)===String(d.id));
     if(reversed.has(e.id)?matches.length!==0:matches.length!==1||!same(matches[0].dose,d))fail("Prepared member history differs");
     if(matches.length)recognized.add(key);
   }
   if(strictSources)for(const s of e.sources){
     const matches=(snapshot.supplies||[]).filter(k=>String(k.id)===s.id);
     if(matches.length!==1||!same(matches[0],s.kit))fail("Prepared source changed after recorded session");
   }
 }
 for(const [id,p] of terminal){
   const matches=(snapshot.preparedDoses||[]).filter(v=>String(v.id)===id);
   if(matches.length!==1||!same(matches[0],p))fail("Prepared terminal count differs");
 }
 for(const r of rows)if((r.dose.preparedSessionId!==undefined||terminal.has(String(r.dose.fromPreparedId)))&&!recognized.has(JSON.stringify([r.bucket,r.name,String(r.dose.id)])))fail("Unrecognized prepared session member");
 return recognized;
}

function nexusPlanOrdinaryTransition(prior,next){
 nexusGuardQuickPreparedOrdinary(prior,next);
 nexusGuardQuickComboOrdinary(prior,next);
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
 const buckets=["peptides","customPeptides"];
 const marked=(record)=>record?.status==="log_only"||own(record,"quickProtocolLogOnly");
 const tagged=(dose)=>own(dose,"quickPlanId")||own(dose,"quickPlanLocalDate");
 const hasQuick=value=>value!=null&&(own(value,"quickPlans")||own(value.plans,"quickPlans")||
   buckets.some(bucket=>Object.values(value[bucket]||{}).some(record=>marked(record)||
     (Array.isArray(record?.doses)&&record.doses.some(tagged)))));
 if(!hasQuick(prior)&&!hasQuick(next))return {next};
 if(prior===null)throw Error("Quick Protocol records require explicit creation or reviewed restore");
 const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),
   ...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{}),
   ...Object.keys(next.peptides||{}),...Object.keys(next.customPeptides||{})])];
 NexusQuickPlans.assertOrdinaryTransition(prior,next,catalogue);
 // Reserved compounds and history-only containers require an explicit
 // attributable transaction, even after the original plan has ended.
 const reserved=new Set((prior.quickPlans||[]).filter(p=>["planned","active","paused"].includes(p.status)).map(p=>p.compoundKey));
 const rows=value=>{
   const result=[];
   for(const bucket of buckets)for(const name of Object.keys(value[bucket]||{}).sort()){
     const record=value[bucket][name];
     if(reserved.has(name)||marked(record))result.push([bucket,name,"container",record]);
     else if(Array.isArray(record?.doses))for(const dose of record.doses)if(tagged(dose))
       result.push([bucket,name,"dose",dose]);
   }
   return result;
 };
 const before=rows(prior),after=rows(next);
 if(JSON.stringify(before)!==JSON.stringify(after))
   throw Error("Quick Protocol history requires an explicit attributed transaction");
 if(before.length){
   NexusQuickPlans.tracking.attributed(prior,catalogue);
   NexusQuickPlans.tracking.attributed(next,catalogue);
 }
 return {next};
}
function nexusGuardOrdinaryResult(prior,result){
 if(!result?.next)throw Error("Complete proposed state required");
 nexusPlanOrdinaryTransition(prior,result.next);
 return result;
}
function nexusOrdinaryWriter(writer){
 return {transaction:(snapshot,transform)=>writer.transaction(snapshot,prior=>nexusGuardOrdinaryResult(prior,transform(prior)))};
}

// Restore is a deliberately separate reviewed replacement, not ownership transfer or an
// inventory correction. Never infer a source or recreate attributed history.
function nexusRestoreQuickDrafts(snapshot){
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
 if(!snapshot)return [];
 const block=message=>{throw Error("Quick Protocol restore blocked: "+message);};
 if(own(snapshot.plans,"quickPlans"))block("Unexpected nested Quick Protocol collection.");
 const ledger=own(snapshot,"nexusQuickComboSessions")?nexusQuickComboLedger(snapshot):[];
 const preparedLedger=nexusQuickPreparedLedger(snapshot);
 if(preparedLedger.length)nexusValidateQuickPreparedSessions(snapshot);
 const records=Object.values(snapshot.peptides||{}).concat(Object.values(snapshot.customPeptides||{}));
 const marked=records.some(r=>r?.status==="log_only"||own(r,"quickProtocolLogOnly")||
   (Array.isArray(r?.doses)&&r.doses.some(d=>own(d,"quickPlanId")||own(d,"quickPlanLocalDate"))));
 if(!own(snapshot,"quickPlans")&&!marked&&!ledger.length&&!preparedLedger.length)return [];
 if(!Array.isArray(snapshot.quickPlans))block("Invalid Quick Protocol collection.");
 const ids=new Set(),transition=(from,kind)=>({
   "planned:start-planned":"active","active:pause":"paused","paused:resume":"active",
   "planned:end":"ended","active:end":"ended","paused:end":"ended","ended:archive":"archived"
 })[from+":"+kind];
 for(const p of snapshot.quickPlans){
   if(!p||!/^qp-[A-Za-z0-9_-]{1,100}$/.test(p.id||"")||
      !Number.isSafeInteger(p.revision)||p.revision<1||ids.has(p.id)||
      typeof p.name!=="string"||p.name.length>160||typeof p.notes!=="string"||p.notes.length>2000||
      Object.keys(p).some(k=>!["id","compoundKey","type","status","startDate","endDate","weekdays","weeklyTarget","name","notes","revision","lifecycleEvents"].includes(k)))
      block("Invalid Quick Protocol identity or fields.");
   NexusQuickPlans.model.validate(p);ids.add(p.id);
   const history=own(p,"lifecycleEvents")?p.lifecycleEvents:[];
   if(!Array.isArray(history)||(p.status==="draft"&&own(p,"lifecycleEvents"))||
      (p.status!=="draft"&&p.revision<2))block("Invalid lifecycle history.");
   let last=null;
   for(const e of history){
     if(!e||Object.keys(e).some(k=>!["kind","from","to","day","revision"].includes(k))||
        transition(e.from,e.kind)!==e.to||!Number.isSafeInteger(e.revision)||e.revision<3||
        (!last&&!["active","planned"].includes(e.from))||
        (last&&(last.to!==e.from||last.day>e.day||last.revision+1!==e.revision)))
       block("Invalid lifecycle transition chain.");
     NexusQuickPlans.model.validate({id:"day",compoundKey:"day",status:"draft",type:"as_needed",startDate:e.day});
     if((["start-planned","pause","resume"].includes(e.kind)&&(e.day<p.startDate||(p.endDate!=null&&e.day>p.endDate)))||
        (["active","paused"].includes(e.from)&&e.day<p.startDate))block("Lifecycle date outside protocol bounds.");
     last=e;
   }
   if(last?(last.to!==p.status||last.revision!==p.revision):!["draft","active","planned"].includes(p.status))
      block("Lifecycle history differs from current status.");
 }
 if(marked||ledger.length||preparedLedger.length||snapshot.quickPlans.some(p=>p.status!=="draft")){
   const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(snapshot.peptides||{}),...Object.keys(snapshot.customPeptides||{})])];
   NexusQuickPlans.tracking.attributed(snapshot,catalogue);
   for(const bucket of ["peptides","customPeptides"])for(const [name,r] of Object.entries(snapshot[bucket]||{})){
     if(r.status==="log_only"||own(r,"quickProtocolLogOnly")){
       if(r.status!=="log_only"||r.quickProtocolLogOnly!==true||
          !snapshot.quickPlans.some(p=>p.compoundKey===name&&p.status!=="draft")||
          (r.doses||[]).some(d=>!own(d,"quickPlanId")||!own(d,"quickPlanLocalDate")))block("Invalid history-only container.");
     }
     for(const d of r.doses||[])if(own(d,"quickPlanId")&&
       (typeof d.date!=="string"||!Number.isFinite(Date.parse(d.date))))block("Invalid original dose date.");
   }
 }
 return snapshot.quickPlans;
}
function nexusQuickRestoreEvidence(snapshot,plans){
 if(!plans.some(p=>p.status!=="draft")&&!(snapshot?.nexusQuickComboSessions||[]).length&&!(snapshot?.nexusQuickPreparedSessions||[]).length)return null;
 // Deliberately conservative: preserve all inventory, history and ownership
 // together, including untagged members of a captured combination session.
 return JSON.stringify([plans,snapshot.peptides||{},snapshot.customPeptides||{},snapshot.protocols||[],
   snapshot.supplies||[],snapshot.formulationStocks||[],snapshot.preparedDoses||[],
   snapshot.nexusDoseAudit||[],snapshot.nexusQuickComboSessions||[],snapshot.nexusQuickPreparedSessions||[],snapshot.settings?.dayRolloverHour??0]);
}
function nexusRestoreHasRecords(snapshot,plans){
 return !!snapshot&&(plans.length||Object.keys(snapshot.peptides||{}).length||Object.keys(snapshot.customPeptides||{}).length||
   ["dailyLogs","weightLogs","measurementLogs","activityLogs","macroLogs","supplementLogs","protocols","supplies","formulationStocks","equipmentItems","comboPresets","preparedDoses","nexusDoseAudit","nexusQuickComboSessions","nexusQuickPreparedSessions"].some(k=>Array.isArray(snapshot[k])&&snapshot[k].length)||
   ["goals","research","shopping"].some(k=>Array.isArray(snapshot.plans?.[k])&&snapshot.plans[k].length));
}
// Validate the supplied snapshot without replaying inventory mutations. Exact
// terminal checks are conservative: if a source changed outside the recorded
// chain, the backup remains review-only instead of manufacturing provenance.
function nexusValidateFreshQuickSources(snapshot){
 const fail=m=>{throw Error("Quick Protocol restore blocked: "+m);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const copy=v=>JSON.parse(JSON.stringify(v)),near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=0.000001;
 const exact=(a,id)=>{const matches=(a||[]).filter(x=>String(x.id)===String(id));if(matches.length!==1)fail("Unique original source required.");return matches[0];};
 const rows=["peptides","customPeptides"].flatMap(bucket=>Object.entries(snapshot[bucket]||{}).flatMap(([name,record])=>(record.doses||[]).map(dose=>({bucket,name,dose}))));
 const plans=snapshot.quickPlans||[],journal=nexusQuickComboLedger(snapshot);
 for(const k of ["supplies","formulationStocks","nexusDoseAudit","preparedDoses"])if(snapshot[k]!==undefined&&!Array.isArray(snapshot[k]))fail("Malformed source collection.");
 const rowKey=(bucket,name,d)=>JSON.stringify([bucket,name,String(d.id)]);
 const tagged=d=>d?.quickPlanId!==undefined;
 const identity=(name,d)=>{
   const p=plans.find(x=>x.id===d.quickPlanId);
   if(!p||p.status==="draft"||p.compoundKey!==name||typeof d.quickPlanLocalDate!=="string"||
      d.quickPlanLocalDate<p.startDate||(p.endDate&&d.quickPlanLocalDate>p.endDate)||
      typeof d.date!=="string"||!Number.isFinite(Date.parse(d.date)))fail("Original attribution proof invalid.");
 };
 const seenRows=nexusValidateQuickPreparedSessions(snapshot,true),groupKits=new Map(),physical=new Map(),formEvents=new Set();
 const physicalProof=(name,dose,source=undefined,unit=undefined,record=true)=>{
   if(dose.trackingMode!=="backed"||dose.isBlendDose||dose.fromPreparedId!=null||dose.sourceKind!=null||
      !Array.isArray(dose.allocations)||!dose.allocations.length||!Number.isFinite(Number(dose.dose))||Number(dose.dose)<=0)fail("Original physical allocation missing.");
   const used=new Set();let total=0,scale=unit==="mg"?1:unit==="mcg"?1000:null;
   for(const a of dose.allocations){
     if(a.kitId==null||a.vialId==null)fail("Original source identity missing.");
     const key=JSON.stringify([String(a.kitId),String(a.vialId)]),kit=source||exact(snapshot.supplies,a.kitId);
     const v=exact(kit.vials,a.vialId),mass=a.beforeRemainingMg-a.afterRemainingMg,amount=Number(a.amount);
     const capacity=Number(v.vialMg||kit.vialMg);
     if(used.has(key)||kit.name!==name||kit.isBlend||String(kit.id)!==String(a.kitId)||!Number.isFinite(capacity)||
        !Number.isFinite(a.beforeRemainingMg)||!Number.isFinite(a.afterRemainingMg)||a.beforeRemainingMg>capacity||a.afterRemainingMg<0||
        mass<=0||!Number.isFinite(amount)||amount<=0||!["open","active","empty"].includes(a.afterStatus)||
        (a.afterStatus==="empty")!==(a.afterRemainingMg===0))fail("Physical source checkpoint invalid.");
     const factor=near(amount,mass)?1:near(amount,mass*1000)?1000:null;
     if(!factor||(scale!==null&&scale!==factor))fail("Physical source amount differs from checkpoint.");
     scale=factor;used.add(key);total+=amount;
     if(!source&&record){
       const events=physical.get(key)||[];
       events.push({date:dose.date,before:a.beforeRemainingMg,after:a.afterRemainingMg,status:a.afterStatus,vial:v,kitId:String(a.kitId)});
       physical.set(key,events);
     }
   }
   if(!near(total,Number(dose.dose)))fail("Physical allocation does not match original dose.");
 };
 // Each captured group proves the full source delta and complete member set;
 // a reversed session has no remaining dose rows, but retains the same proof.
 const sessions=new Map(journal.filter(e=>e.kind==="session").map(e=>[e.id,e])),reversals=new Map(journal.filter(e=>e.kind==="reversal").map(e=>[e.reverses,e]));
 for(const e of journal){
   if(e.kind==="reversal"){
     const original=sessions.get(e.reverses);
     if(!original||e.day!==original.day||!["undo","edit"].includes(e.operation)||
       (e.operation==="edit"?(!sessions.has(e.replacementId)||journal.indexOf(sessions.get(e.replacementId))<=journal.indexOf(e)):e.replacementId!==undefined))fail("Invalid group reversal proof.");
     if(e.operation==="edit"){
       const replacement=sessions.get(e.replacementId),membership=x=>x.members.map(m=>[m.bucket,m.name,m.kind,m.nativeUnit,m.dose.quickPlanId??null,m.dose.site,m.sources]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
       if(replacement.sessionKind!==original.sessionKind||replacement.date!==original.date||replacement.method!==original.method||replacement.grouping!==original.grouping||!same(membership(replacement),membership(original)))fail("Replacement group membership differs.");
     }
     for(const s of original.sources){if(!same(groupKits.get(s.id),s.after))fail("Group source reversal chain differs.");groupKits.set(s.id,s.before);}
     continue;
   }
   const expected=new Map(),memberIds=new Set();
   if(!["combo","blend-session"].includes(e.sessionKind)||!["SubQ","IM"].includes(e.method)||!["mixed_syringe","separate_injection"].includes(e.grouping)||
      !Number.isFinite(Date.parse(e.date))||(e.sessionKind==="combo"?e.members.length<2:e.members.length!==1)||
      !e.members.some(m=>tagged(m.dose)))fail("Invalid group session proof.");
   for(const m of e.members){
     const d=m.dose,key=rowKey(m.bucket,m.name,d);
     if(memberIds.has(key)||seenRows.has(key)||!["peptides","customPeptides"].includes(m.bucket)||!["physical","blend"].includes(m.kind)||
       !["mg","mcg"].includes(m.nativeUnit)||d.trackingMode!=="backed"||d.fromPreparedId!=null||d.sourceKind!=null||
       (m.kind==="blend"?d.isBlendDose!==true:!!d.isBlendDose)||d.comboId!==e.id||d.date!==e.date||d.method!==e.method||d.comboAdministration!==e.grouping||
       !Array.isArray(d.allocations)||!d.allocations.length||!Array.isArray(m.sources)||m.sources.length!==d.allocations.length||
       !near(d.allocations.reduce((v,a)=>v+Number(a.amount),0),Number(d.dose)))fail("Invalid group member proof.");
     if(tagged(d)){identity(m.name,d);if(d.quickPlanLocalDate!==e.day)fail("Group attribution day differs.");}
     const actual=rows.filter(r=>rowKey(r.bucket,r.name,r.dose)===key);
     if(reversals.has(e.id)?actual.length!==0:actual.length!==1||!same(actual[0].dose,d))fail("Group member history differs.");
     memberIds.add(key);seenRows.add(key);
     const pairs=new Set();
     for(const a of d.allocations){
       const pair=JSON.stringify([String(a.kitId),String(a.vialId)]);
       if(pairs.has(pair)||!m.sources.some(s=>same(s,[String(a.kitId),String(a.vialId)])))fail("Group allocation identity differs.");
       pairs.add(pair);const list=expected.get(String(a.kitId))||[];list.push({a,m});expected.set(String(a.kitId),list);
     }
   }
   if(e.sources.length!==expected.size||new Set(e.sources.map(s=>s.id)).size!==e.sources.length)fail("Group source set differs.");
   for(const s of e.sources){
     const allocations=expected.get(s.id),before=s.before,after=s.after;
     if(!allocations?.length||String(before?.id)!==s.id||String(after?.id)!==s.id||before.name!==after.name||
       (groupKits.has(s.id)&&!same(groupKits.get(s.id),before)))fail("Group checkpoint chain differs.");
     const normalized=copy(after);
     for(const {a,m} of allocations){
       const old=exact(before.vials,a.vialId),changed=exact(after.vials,a.vialId),v=exact(normalized.vials,a.vialId);
       const mass=Number(a.amount)/(m.nativeUnit==="mcg"?1000:1);
       if(m.name!==before.name||!["open","active"].includes(old.status)||!["open","active","empty"].includes(changed.status)||!Number.isFinite(mass)||mass<=0)fail("Invalid group source.");
       v.remainingMg=old.remainingMg;v.status=old.status;
       if(m.kind==="physical"){
         if(before.isBlend||!near(old.remainingMg-changed.remainingMg,mass)||!near(old.remainingMg,a.beforeRemainingMg)||
           !near(changed.remainingMg,a.afterRemainingMg)||changed.status!==a.afterStatus||!Number.isFinite(Number(old.vialMg||before.vialMg))||old.remainingMg>Number(old.vialMg||before.vialMg))fail("Group physical debit differs.");
       }else{
         const ledger=after.doseLog?.at(-1),b=copy(before),n=copy(after);
         if(!before.isBlend||!m.dose.isBlendDose||allocations.length!==1||!ledger||ledger.id!==a.ledgerId||
           String(ledger.vialId)!==String(a.vialId)||ledger.transactionId!==e.id||!near(ledger.totalMgDrawn,mass)||
           !same(after.doseLog.slice(0,-1),before.doseLog)||!near(getBlendOpenVialRemainingMg(b)-(changed.status==="empty"?0:getBlendOpenVialRemainingMg(n)),mass)||
           !same(b,before)||!same(n,after))fail("Group blend ledger differs.");
         normalized.doseLog=before.doseLog;normalized.emptyVials=before.emptyVials;normalized.reconDate=before.reconDate;
       }
     }
     if(!same(normalized,before))fail("Group source contains unrelated changes.");
     groupKits.set(s.id,after);
   }
 }
 for(const [id,terminal] of groupKits)if(!same(exact(snapshot.supplies,id),terminal))fail("Group source terminal balance differs.");
 // Formulation events and their inverses retain exact tagged dose snapshots.
 for(const stock of snapshot.formulationStocks||[]){
   const events=stock.transactions||[];
   if(!Array.isArray(events))fail("Malformed formulation ledger.");
   const quick=events.filter(e=>tagged(e.doseSnapshot)||e.quickProtocolCheckpoint!==undefined);
   if(!quick.length)continue;
   exact(snapshot.formulationStocks,stock.id);
   const map=new Map(),reversed=new Set(),capsule=stock.containerType==="capsule-bottle",nasal=stock.containerType==="nasal-bottle";
   const fields=capsule?["remainingCount"]:["remainingMg","remainingMl"];
   let terminal=null;
   if(!capsule&&!nasal||new Set(events.map(e=>e.id)).size!==events.length)fail("Invalid formulation source ledger.");
   for(const event of events){
     if(!quick.includes(event)&&!map.has(event.reverses)){if(terminal)fail("Later formulation event needs review.");continue;}
     if(map.has(event.reverses)){
       const original=map.get(event.reverses);
       if(reversed.has(event.reverses)||event.kind!==(capsule?"reverse-capsules":"reverse-prepared-nasal")||
         String(event.doseId)!==String(original.doseId)||String(event.sourceContainerId)!==String(stock.id)||
         !same(terminal,original.quickProtocolCheckpoint.after)||
         (capsule?event.count!==original.count:!near(event.amountMg,original.amountMg)||!near(event.volumeMl,original.volumeMl)))fail("Formulation reversal differs.");
       reversed.add(event.reverses);terminal=original.quickProtocolCheckpoint.before;continue;
     }
     const d=event.doseSnapshot,p=event.quickProtocolCheckpoint;
     if(!tagged(d)||event.kind!==(capsule?"administer-capsules":"administer-prepared-nasal")||
       event.compound!==stock.compound||String(event.sourceContainerId)!==String(stock.id)||String(d.sourceContainerId)!==String(stock.id)||
       d.sourceKind!=="formulation-container"||d.trackingMode!=="backed"||String(d.id)!==String(event.doseId)||d.date!==event.date||
       (capsule?d.capsuleTransactionId:d.preparedTransactionId)!==event.id||!p||!p.before||!p.after||
       (terminal&&!same(terminal,p.before))||fields.some(k=>!Number.isFinite(p.before[k])||!Number.isFinite(p.after[k])||p.after[k]<0||p.before[k]<=p.after[k])||
       !near(d.amountMg,event.amountMg)||!(near(Number(d.dose),event.amountMg)||near(Number(d.dose),event.amountMg*1000)))fail("Formulation checkpoint differs.");
     if(capsule?(!Number.isSafeInteger(event.count)||event.count<=0||d.capsuleCount!==event.count||!near(p.before.remainingCount-p.after.remainingCount,event.count)||
       !near(event.count*event.mgPerCapsule,event.amountMg)||d.mgPerCapsule!==event.mgPerCapsule):
       (!Number.isSafeInteger(event.sprays)||event.sprays<=0||d.sprayCount!==event.sprays||!near(event.sprays*event.mgPerSpray,event.amountMg)||
       !near(event.sprays*event.mlPerSpray,event.volumeMl)||!near(d.volumeMl,event.volumeMl)||!near(p.before.remainingMg-p.after.remainingMg,event.amountMg)||
       !near(p.before.remainingMl-p.after.remainingMl,event.volumeMl)))fail("Formulation source debit differs.");
     if(event.replacesTransactionId!==undefined||event.replacesDoseId!==undefined){
       const replaced=map.get(event.replacesTransactionId);
       if(!replaced||!reversed.has(replaced.id)||String(replaced.doseId)!==String(event.replacesDoseId)||replaced.doseSnapshot.quickPlanId!==d.quickPlanId||replaced.date!==event.date)fail("Formulation replacement provenance differs.");
     }
     identity(stock.compound,d);map.set(event.id,event);terminal=p.after;
   }
   if(!terminal||fields.some(k=>!near(stock[k],terminal[k])))fail("Formulation terminal balance differs.");
   for(const [id,e] of map){
     const matches=rows.filter(r=>r.name===stock.compound&&String(r.dose.id)===String(e.doseId));
     if(reversed.has(id)?matches.length!==0:matches.length!==1||!same(matches[0].dose,e.doseSnapshot))fail("Formulation history differs.");
     if(matches.length)formEvents.add(rowKey(matches[0].bucket,matches[0].name,matches[0].dose));
   }
 }
 // Corrected standalone histories retain original audit rows; validate an
 // explicit undo or edit chain before considering current exact allocations.
 const audit=(snapshot.nexusDoseAudit||[]).filter(e=>tagged(e.previousDose));
 const finalAudit=new Map(),auditIds=new Set();
 const allocationMass=(a,mg)=>near(Number(a.amount),mg)||near(Number(a.amount),mg*1000);
 const sameSource=(a,b)=>String(a.kitId)===String(b.kitId)&&String(a.vialId)===String(b.vialId)&&near(a.beforeRemainingMg,b.beforeRemainingMg);
 for(const e of audit){
   const d=e.previousDose,key=JSON.stringify([e.compound,String(e.doseId)]),prior=finalAudit.get(key);
   identity(e.compound,d);
   if(!e.id||auditIds.has(e.id)||String(d.id)!==String(e.doseId)||!["edit","undo"].includes(e.operation)||prior?.operation==="undo")fail("Invalid dose correction audit.");
   auditIds.add(e.id);
   if(prior&&(prior.previousDose.quickPlanId!==d.quickPlanId||prior.previousDose.date!==d.date||prior.previousDose.trackingMode!==d.trackingMode))fail("Correction attribution changed.");
   if(d.trackingMode==="backed"){
     if(d.comboId!=null||d.sourceKind!=null)fail("Correction source proof missing.");
     physicalProof(e.compound,d,undefined,undefined,false);
     if(prior&&(!sameSource(prior.previousDose.allocations[0],d.allocations[0])||!allocationMass(d.allocations[0],prior.afterMg)))fail("Physical correction chain differs.");
     if(d.allocations.length===1){
       const a=d.allocations[0];
       if(String(a.kitId)!==String(e.kitId)||String(a.vialId)!==String(e.vialId)||
         !near(a.beforeRemainingMg-a.afterRemainingMg,e.beforeMg)||!allocationMass(a,e.beforeMg)||
         !Number.isFinite(e.afterMg)||e.afterMg<0||(e.operation==="undo"?e.afterMg!==0:e.afterMg<=0))fail("Correction source differs.");
     }else{
       if(e.operation!=="undo"||!Array.isArray(e.sources)||e.sources.length!==d.allocations.length)fail("Correction split-source proof missing.");
       for(const a of d.allocations){
         const matches=e.sources.filter(x=>String(x.kitId)===String(a.kitId)&&String(x.vialId)===String(a.vialId));
         if(matches.length!==1||!near(matches[0].beforeMg,a.afterRemainingMg)||!near(matches[0].afterMg,a.beforeRemainingMg)||
            !near(matches[0].restoredMg,a.beforeRemainingMg-a.afterRemainingMg))fail("Correction split-source proof differs.");
       }
     }
   }else if(d.trackingMode!=="untracked"||d.kitId!=null||d.allocations!=null||d.sourceKind!=null||d.comboId!=null)fail("Correction source cannot be verified.");
   finalAudit.set(key,e);
 }
 for(const [key,e] of finalAudit){
   const d=e.previousDose,matches=rows.filter(r=>JSON.stringify([r.name,String(r.dose.id)])===key);
   if(e.operation==="undo"?matches.length!==0:matches.length!==1||matches[0].dose.quickPlanId!==d.quickPlanId||matches[0].dose.date!==d.date||
      matches[0].dose.trackingMode!==d.trackingMode)fail("Correction history differs.");
   if(d.trackingMode==="backed"){
     if(e.operation==="edit"){
       const current=matches[0].dose;
       if(current.allocations?.length!==1||!sameSource(current.allocations[0],d.allocations[0])||!allocationMass(current.allocations[0],e.afterMg)||
         !near(current.allocations[0].beforeRemainingMg-current.allocations[0].afterRemainingMg,e.afterMg))fail("Edited original checkpoint differs.");
     }else for(const a of d.allocations){
       const kit=exact(snapshot.supplies,a.kitId),vial=exact(kit.vials,a.vialId),k=JSON.stringify([String(a.kitId),String(a.vialId)]);
       const events=physical.get(k)||[];
       // Net-zero event: the exact original debit was reversed. No stock is
       // credited during import; verify the selected backup already has it.
       events.push({date:d.date,before:a.beforeRemainingMg,after:a.beforeRemainingMg,status:null,vial,kitId:String(a.kitId)});
       physical.set(k,events);
     }
   }
 }
 for(const r of rows){
   const d=r.dose,key=rowKey(r.bucket,r.name,d);
   if(d.comboId!=null&&sessions.has(String(d.comboId))&&!seenRows.has(key))fail("Unrecognized group member.");
   if(!tagged(d)||seenRows.has(key)||formEvents.has(key))continue;
   identity(r.name,d);
   if(d.trackingMode==="untracked"){
     if(d.kitId!=null||d.allocations!=null||d.fromPreparedId!=null||d.sourceKind!=null||d.sourceContainerId!=null||d.comboId!=null||d.isBlendDose)fail("Untracked original has source metadata.");
   }else physicalProof(r.name,d);
 }
 for(const chain of physical.values()){
   chain.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
   for(let i=1;i<chain.length;i++)if(!near(chain[i-1].after,chain[i].before))fail("Physical source history chain differs.");
   const last=chain.at(-1);
   if(groupKits.has(last.kitId)||!near(last.vial.remainingMg,last.after)||(last.status===null?!["active","open"].includes(last.vial.status):last.vial.status!==last.status))fail("Physical source terminal balance differs.");
 }
}
function nexusPlanReviewedRestore(prior,next,mode){
 const previous=nexusRestoreQuickDrafts(prior),incoming=nexusRestoreQuickDrafts(next);
 const before=nexusQuickRestoreEvidence(prior,previous),after=nexusQuickRestoreEvidence(next,incoming);
 if(mode==="onboarding"&&nexusRestoreHasRecords(prior,previous))
   throw Error("Existing Nexus records were detected. Use Settings → Backup & Restore instead.");
 if(previous.some(p=>!incoming.some(q=>q.id===p.id&&JSON.stringify(q)===JSON.stringify(p))))
   throw Error("Quick Protocol restore blocked: the backup would remove or change an existing draft or protocol. Export your current records first.");
 if(before&&before!==after)throw Error("Quick Protocol restore blocked: protected history or source evidence differs from saved records.");
 if(after&&!before){
   if(nexusRestoreHasRecords(prior,previous))throw Error("Quick Protocol restore blocked: existing records require exact protected evidence.");
   nexusValidateFreshQuickSources(next);
 }
 if(incoming.length){
   const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(next.peptides||{}),...Object.keys(next.customPeptides||{})])];
   NexusQuickPlans.persistence.projectOwners(next,catalogue);
   if(incoming.some(p=>next.protocols.some(q=>String(q.id)===p.id)))
     throw Error("Quick Protocol restore blocked: a Full Protocol has the same identity.");
 }
 return {next};
}
async function nexusCommitReviewedRestore(incoming,mode){
 if(_demoActive)throw Error("Backup restore is disabled in DEMO. No saved records were accessed.");
 if(!["manual","onboarding"].includes(mode))throw Error("Explicit restore mode required");
 if(!incoming||typeof incoming!=="object"||Array.isArray(incoming)||!incoming.peptides||typeof incoming.peptides!=="object"||Array.isArray(incoming.peptides))throw Error("Unsupported backup format");
 // Validate raw metadata before migration can discard nested fields or heal
 // duplicates; never mutate the caller's selected backup.
 const originalDrafts=nexusRestoreQuickDrafts(incoming);
 const next=migrate(JSON.parse(JSON.stringify(incoming)));
 if(!next||!next.profile||!next.settings||!next.peptides)throw Error("Could not prepare backup");
 const migratedPlans=nexusRestoreQuickDrafts(next);
 if(JSON.stringify(migratedPlans)!==JSON.stringify(originalDrafts)||
    nexusQuickRestoreEvidence(incoming,originalDrafts)!==nexusQuickRestoreEvidence(next,migratedPlans))
   throw Error("Quick Protocol restore blocked: migration changed protected records.");
 if(mode==="onboarding")next.profile.onboardingDone=true;
 const writer=nexusWriter(),originalRaw=writer.expected();
 const original=originalRaw===null?null:JSON.parse(originalRaw);
 const recoveryKey=STORE_KEY+(mode==="manual"?"-before-manual-restore-":"-before-onboarding-import-")+new Date().toISOString().replace(/[:.]/g,"-");
 const result=await writer.transaction(original,prior=>{
   const planned=nexusPlanReviewedRestore(prior,next,mode);
   // The coordinator compares durable bytes under the lock before this
   // callback. Reject invalid restores before any recovery or primary write.
   if(originalRaw!==null){
     localStorage.setItem(recoveryKey,originalRaw);
     if(localStorage.getItem(recoveryKey)!==originalRaw)throw Error("Storage readback mismatch: recovery copy could not be verified");
   }
   return planned;
 });
 state=result.next;_nexusLastSavedSnapshot=writer.expected();
 clearSaveWarningAfterVerifiedWrite();
 return {hadRecovery:originalRaw!==null};
}

// DEMO has a separate, in-memory verified checkpoint. Never read the real
// storage snapshot to establish or roll back fictional protected history.
let _nexusDemoQuickCheckpoint=null;
function nexusDemoQuickRemember(next){
 if(!_demoActive)throw Error("Fictional checkpoint requires DEMO");
 state=next;
 if(_nexusDemoQuickCheckpoint!==null||Object.prototype.hasOwnProperty.call(next,"quickPlans")||
    (next.nexusQuickComboSessions||[]).length||(next.nexusQuickPreparedSessions||[]).length)_nexusDemoQuickCheckpoint=JSON.stringify(next);
 return next;
}
function nexusDemoQuickVerifyCurrent(){
 if(_nexusDemoQuickCheckpoint!==null)nexusPlanOrdinaryTransition(JSON.parse(_nexusDemoQuickCheckpoint),state);
}
function nexusDemoQuickOrdinaryCommit(){
 try{
   nexusDemoQuickVerifyCurrent();
   if(_nexusDemoQuickCheckpoint===null&&Object.prototype.hasOwnProperty.call(state,"quickPlans"))
     throw Error("Quick Protocol DEMO requires an explicit verified transaction");
   nexusDemoQuickRemember(state);return true;
 }catch(error){
   if(_nexusDemoQuickCheckpoint!==null)state=JSON.parse(_nexusDemoQuickCheckpoint);
   if(typeof showErrorBanner==="function")showErrorBanner("Fictional changes were not saved. Quick Protocol history requires explicit review.");
   return false;
 }
}
/* Transitional exclusive CAS for reviewed legacy handlers whose validated
 * mutation is already applied to app state. Snapshot the proposed state before
 * awaiting the shared lock, never silently merge another tab's changes.
 * The caller MUST await the boolean and cannot close/re-render on failure.
 */
async function nexusCommitCurrentState(){
 if(_demoActive)return nexusDemoQuickOrdinaryCommit();
 try{
  const writer=nexusWriter();
  const raw=writer.expected();
  const before=raw===null?null:JSON.parse(raw);
  const proposed=JSON.parse(JSON.stringify(state));
  const result=await writer.transaction(before,prior=>nexusPlanOrdinaryTransition(prior,proposed));
  state=result.next;
  _nexusLastSavedSnapshot=writer.expected();
  return true;
 }catch(error){
  // Legacy handlers can mutate the in-memory object before requesting an
  // exclusive commit. A rejected/uncertain write must not leave phantom
  // doses, status changes or stock edits visible in that tab. Preserve the
  // unsaved form DOM for correction; restore only the last verified snapshot.
  // Never silently rebase another tab's concurrent changes.
  try{
   if(typeof _nexusLastSavedSnapshot==="string")state=JSON.parse(_nexusLastSavedSnapshot);
  }catch(restoreError){console.error("Nexus last verified snapshot could not be restored",restoreError)}
  console.error("Nexus reviewed legacy transaction rejected",error);
  if(["QuotaExceededError","SecurityError","NotAllowedError"].includes(error?.name)||/Storage readback mismatch|Storage adapter required|quota|localStorage|storage write failed/i.test(String(error?.message||"")))showSaveWarning();
  else if(typeof showErrorBanner==="function")
    showErrorBanner("Save blocked: the current state could not be verified. Reload and review your data before retrying.");
  return false;
 }
}

/* P0 migration: strictly scoped settings and dated supplement-history saves.
 * No live state mutation before verified durable commit, no silent rebase.
 * All callers must await the result before displaying save success.
 */
function nexusPlanScopedStateChange(snapshot,operation){
 const fail=message=>{throw Error(message)};
 if(!snapshot||!operation||typeof operation!=="object")fail("Scoped save requires a complete state and operation");
 const next=JSON.parse(JSON.stringify(snapshot));
 if(operation.kind==="compound-status"){
  const {name,builtin,from,to,at}=operation;
  if(typeof name!=="string"||!name.trim()||name.length>180||typeof builtin!=="boolean")
    fail("Exact compound identifier required");
  if(!["active","paused"].includes(from)||!["active","paused"].includes(to)||from===to)
    fail("Valid compound status transition required");
  if(typeof at!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(at)||!Number.isFinite(Date.parse(at)))
    fail("Valid status change timestamp required");
  const bucket=builtin?"peptides":"customPeptides";
  const record=next[bucket]?.[name];
  if(!record||typeof record!=="object"||(record.status||"active")!==from)
    fail("Compound status changed; reopen and review before retrying");
  if(record.statusHistory!=null&&!Array.isArray(record.statusHistory))
    fail("Existing compound status history needs reconciliation");
  const history=record.statusHistory||[];
  if(history.length>=1000)fail("Status history limit reached; export before changing");
  if(history.some(x=>x?.at===at&&x?.to===to))fail("Duplicate status event");
  record.status=to;
  if(to==="paused")record.pausedAt=at;
  else record.resumedAt=at;
  record.statusHistory=history.concat([{at,from,to,source:"manual-confirmed"}]);
 }else if(operation.kind==="setting"){
  const allowed=["nexusApiKey","phaseRemindersEnabled","nxUsageEnabled","nxUsageCounts","measureUnit","weightUnit","dayRolloverHour","todayTrackingActivities","recentDiscoverViews","supplementTemplates","remindersEnabled","lastNotifyDate"];
  if(!allowed.includes(operation.key))fail("Setting not allowed in scoped writer");
  if(operation.key==="remindersEnabled"&&typeof operation.value!=="boolean")fail("Invalid notification toggle");
  if(operation.key==="lastNotifyDate"&&(typeof operation.value!=="string"||!/^(?:\d{4}-\d{2}-\d{2})?$/.test(operation.value)))fail("Invalid notification date");
  if(operation.key==="nexusApiKey"&&typeof operation.value!=="string")fail("Invalid API key");
  if(operation.key==="phaseRemindersEnabled"&&typeof operation.value!=="boolean")fail("Invalid reminder choice");
  if(operation.key==="nxUsageEnabled"&&typeof operation.value!=="boolean")fail("Invalid shortcut tracking choice");
  if(operation.key==="nxUsageCounts"&&(!operation.value||Array.isArray(operation.value)||typeof operation.value!=="object"||Object.keys(operation.value).some(key=>!/^[-a-zA-Z0-9_]{1,80}$/.test(key)||!Number.isSafeInteger(operation.value[key])||operation.value[key]<0)))fail("Invalid shortcut counters");
  if(operation.key==="measureUnit"&&!["in","cm"].includes(operation.value))fail("Invalid measurement unit");
  if(operation.key==="weightUnit"&&!["lbs","kg"].includes(operation.value))fail("Invalid weight unit");
  if(operation.key==="dayRolloverHour"&&(!Number.isInteger(operation.value)||operation.value<0||operation.value>12))fail("Invalid rollover hour");
  if(operation.key==="todayTrackingActivities"&&(!Array.isArray(operation.value)||operation.value.some(x=>!["checkin","supplements","weight","nutrition","measurements"].includes(x))||new Set(operation.value).size!==operation.value.length))fail("Invalid tracking activities");
  if(operation.key==="recentDiscoverViews"&&(!Array.isArray(operation.value)||operation.value.length>8||operation.value.some(x=>typeof x!=="string"||x.length>160)||new Set(operation.value).size!==operation.value.length))fail("Invalid recent discovery views");
  if(operation.key==="supplementTemplates"&&(!Array.isArray(operation.value)||operation.value.length>24||operation.value.some(t=>!t||typeof t.name!=="string"||!t.name.trim()||t.name.length>50||!Array.isArray(t.taken)||t.taken.length>40||t.taken.some(n=>typeof n!=="string"||!n.trim()||n.length>160)||new Set(t.taken).size!==t.taken.length)||new Set(operation.value.map(t=>t.name.trim().toLocaleLowerCase())).size!==operation.value.length))fail("Invalid supplement templates");
  if(!next.settings||typeof next.settings!=="object")fail("Settings unavailable");
  next.settings[operation.key]=operation.value;
 }else if(operation.kind==="bulk-delete"){
  const target=operation.target;
  const allowed=["del-health-all","del-health-imported","del-activity","del-doses","del-logs","del-stash","del-workouts"];
  if(!allowed.includes(target))fail("Unsupported destructive operation");
  const requireLog=field=>{if(!Array.isArray(next[field]))fail("Invalid "+field+" history");};
  const imported=r=>r.sourceType||r.notes?.includes("Apple Health")||r.notes==="Health Auto Export"||r.note==="Apple Health";
  if(target==="del-health-all"){
   for(const field of ["macroLogs","weightLogs","activityLogs","measurementLogs"]){requireLog(field);next[field]=[];}
  }else if(target==="del-health-imported"){
   for(const field of ["macroLogs","weightLogs","activityLogs","measurementLogs"]){requireLog(field);next[field]=next[field].filter(r=>!imported(r));}
  }else if(target==="del-activity"){requireLog("activityLogs");next.activityLogs=[];}
  else if(target==="del-logs"){requireLog("dailyLogs");next.dailyLogs=[];}
  else if(target==="del-stash"){requireLog("supplies");next.supplies=[];}
  else if(target==="del-workouts"){requireLog("activityLogs");next.activityLogs=next.activityLogs.filter(r=>!r.isWorkout);}
  else{
   if(!next.peptides||typeof next.peptides!=="object")fail("Dose history unavailable");
   for(const field of ["peptides","customPeptides"]){
    for(const item of Object.values(next[field]||{})){
     if(item){if(!Array.isArray(item.doses))fail("Invalid dose history");item.doses=[];}
    }
   }
  }
 }else if(operation.kind==="dated-log-upsert"){
  const field=operation.field,record=operation.record;
  if(!["macroLogs","weightLogs","measurementLogs"].includes(field))fail("Unsupported dated log");
  if(!Array.isArray(next[field])||!record||typeof record!=="object"||Array.isArray(record))fail("Invalid dated log record");
  if((typeof record.id!=="number"&&typeof record.id!=="string")||!String(record.id).trim())fail("Exact dated log ID required");
  if(typeof record.date!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(record.date))fail("Valid dated log date required");
  if(next[field].filter(x=>String(x.id)===String(record.id)).length>1)fail("Ambiguous dated log ID");
  if(field==="macroLogs"){
   next[field]=next[field].filter(x=>String(x.id)!==String(record.id)&&dayKey(x.date)!==dayKey(record.date));
  }else{
   next[field]=next[field].filter(x=>String(x.id)!==String(record.id));
  }
  next[field].push(JSON.parse(JSON.stringify(record)));
 }else if(operation.kind==="supplement-list-add"){
  const value=operation.name;
  if(typeof value!=="string"||!value.trim()||value.trim().length>160)fail("Valid supplement name required");
  if(!next.settings||typeof next.settings!=="object")fail("Settings unavailable");
  const list=next.settings.supplements||[];
  if(!Array.isArray(list))fail("Supplement preferences invalid");
  if(list.some(x=>String(x).toLocaleLowerCase()===value.trim().toLocaleLowerCase()))fail("Supplement already exists");
  next.settings.supplements=[...list,value.trim()].sort((a,b)=>a.localeCompare(b));
 }else if(operation.kind==="supplement-list-remove"){
  const list=next.settings?.supplements;
  if(!Array.isArray(list)||typeof operation.name!=="string"||!list.includes(operation.name))
    fail("Exact supplement name unavailable");
  next.settings.supplements=list.filter(x=>x!==operation.name);
  // Preserve dated supplement records verbatim.
 }else if(operation.kind==="supplement-log-upsert"){
  if(typeof operation.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(operation.date))fail("Valid exact date required");
  if(!Array.isArray(next.supplementLogs)||!Array.isArray(operation.taken))
    fail("Supplement history and selected items required");
  if(operation.taken.some(x=>typeof x!=="string"||!x.trim())||
     new Set(operation.taken).size!==operation.taken.length)fail("Invalid duplicate supplement selection");
  const matches=next.supplementLogs.filter(x=>dayKey(x.date)===operation.date);
  if(matches.length>1)fail("Ambiguous dated supplement history");
  if(operation.expectedId==null&&matches.length)fail("Dated supplement history changed since editor opened");
  if(operation.expectedId!=null&&(matches.length!==1||String(matches[0].id)!==String(operation.expectedId)))
    fail("Original dated supplement entry changed");
  next.supplementLogs=next.supplementLogs.filter(x=>dayKey(x.date)!==operation.date);
  if(operation.taken.length){
    if(operation.expectedId==null&&(operation.id==null||String(operation.id).trim()===""))fail("New history ID required");
    const id=operation.expectedId!=null?matches[0].id:operation.id;
    if(next.supplementLogs.some(x=>String(x.id)===String(id)))fail("Duplicate supplement history ID");
    next.supplementLogs.push({...matches[0],id,date:operation.date,taken:[...operation.taken]});
  }
 }else if(operation.kind==="supplement-log-delete"){
  if(typeof operation.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(operation.date))fail("Valid exact date required");
  if(!Array.isArray(next.supplementLogs))fail("Supplement log history unavailable");
  const existing=next.supplementLogs.filter(x=>dayKey(x.date)===operation.date);
  if(existing.length!==1)fail("Unique dated supplement record required");
  next.supplementLogs=next.supplementLogs.filter(x=>dayKey(x.date)!==operation.date);
 }else fail("Unsupported scoped save");
 return {next};
}
async function nexusCommitScopedStateChange(operation){
 if(_demoActive){
  const result=nexusPlanOrdinaryTransition(state,nexusPlanScopedStateChange(state,operation).next);
  nexusDemoQuickRemember(result.next);return true;
 }
 try{
  const writer=nexusWriter();
  const serialized=writer.expected();
  if(typeof serialized!=="string")throw Error("Durable scoped state unavailable; reload before saving");
  const durable=JSON.parse(serialized);
  // Rendering populates top-level _UI fields without saving them. They must
  // not make an unrelated settings edit fail, but unsaved persistent changes
  // must still fail closed instead of being silently discarded.
  const persistent=value=>{
    const copy={...value};
    for(const key of Object.keys(copy))if(key.startsWith("_"))delete copy[key];
    return JSON.stringify(copy);
  };
  if(persistent(state)!==persistent(durable))
    throw Error("Unsaved persistent changes are pending; reload before saving");
  const transient=Object.fromEntries(Object.entries(state).filter(([key])=>key.startsWith("_")));
  // Expected durable bytes are checked against live storage inside the same
  // exclusive lock. Another tab's edits can never be silently rebased.
  const result=await writer.transaction(durable,snapshot=>nexusPlanOrdinaryTransition(snapshot,nexusPlanScopedStateChange(snapshot,operation).next));
  state={...result.next,...transient};_nexusLastSavedSnapshot=writer.expected();
  if(typeof clearSaveWarningAfterVerifiedWrite==="function")clearSaveWarningAfterVerifiedWrite();
  return true;
 }catch(error){
  console.error("Scoped state save rejected",error);
  if(["QuotaExceededError","SecurityError","NotAllowedError"].includes(error?.name)||/Storage readback mismatch|Storage adapter required|quota|localStorage|storage write failed/i.test(String(error?.message||"")))showSaveWarning();
  else if(typeof showErrorBanner==="function")
    showErrorBanner("Changes were not saved because the current saved state could not be verified. Review the latest data before retrying.");
  return false;
 }
}

// Explicit Quick Protocol attribution is an internal writer contract, not an
// automatic compound match. Reviewed UI supplies this intent explicitly.
// It derives the logical day from the locked snapshot, never from a stale UI setting.
function nexusPlanQuickAwareDose(prior,name,builtin,dose,editing,intent,planner){
  if(!intent||typeof intent!=="object"||Array.isArray(intent))throw Error("Quick Protocol dose requires explicit attribution or history review");
  if(editing||Object.keys(intent).some(k=>!["planId","expectedRevision"].includes(k))||
     typeof intent.planId!=="string"||!Number.isSafeInteger(intent.expectedRevision)||
     builtin!==!!PEPTIDES[name]||dose?.quickPlanId!==undefined||dose?.quickPlanLocalDate!==undefined)
    throw Error("Invalid Quick Protocol dose intent");
  const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
  const resolve=value=>shiftedDayKey(value,rollover);
  const asOf=resolve(new Date()),localDate=resolve(dose.date);
  // Backdated attribution is disabled until lifecycle and pause-interval review.
  if(localDate!==asOf)throw Error("Quick Protocol recording currently requires the current logical day");
  const bucket=builtin?"peptides":"customPeptides";
  const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{})])];
  let result;
  const next=NexusQuickPlans.tracking.planQuickDose(prior,{...intent,bucket,compoundKey:name,doseId:dose.id,localDate,asOf},catalogue,resolve,staged=>{
    result=planner(staged);
    return result.next;
  });
  return {...result,next,dose:next[bucket][name].doses.find(d=>String(d.id)===String(dose.id))};
}

// Quick capture cannot inherit the legacy near-empty rounding rule.
function nexusPlanQuickPhysicalDose(prior,entry){
 const result=nexusPlanBackedPhysicalDose(prior,entry),divisor=entry.nativeUnit==="mcg"?1000:1;
 if(entry.nativeUnit!==cfg(entry.name).unit||Math.abs(Number(entry.dose.dose)/divisor-entry.expectedMassMg)>0.000001)throw Error("Recorded amount and native unit differ");
 for(const a of result.dose.allocations){
   const k=nexusQuickComboExactKit(prior,a.kitId),n=nexusQuickComboExactKit(result.next,a.kitId);
   const old=k.vials.filter(v=>String(v.id)===String(a.vialId)),next=n.vials.filter(v=>String(v.id)===String(a.vialId));
   if(old.length!==1||next.length!==1||!Number.isFinite(old[0].remainingMg)||!Number.isFinite(next[0].remainingMg)||
     !Number.isFinite(Number(old[0].vialMg||k.vialMg))||old[0].remainingMg>Number(old[0].vialMg||k.vialMg)||
     Math.abs(old[0].remainingMg-next[0].remainingMg-Number(a.amount)/divisor)>0.000001||
     old[0].remainingMg!==a.beforeRemainingMg||next[0].remainingMg!==a.afterRemainingMg)
     throw Error("Exact physical debit cannot be reconciled; review the vial.");
 }
 return result;
}

// Internal runtime lifecycle writer. The current logical day is determined
// from the exclusively locked snapshot; the caller cannot backdate a transition.
// Reviewed lifecycle controls use this same transaction boundary.
function nexusPlanQuickLifecycleChange(prior,command){
 if(!command||Object.keys(command).some(k=>!["kind","planId","expectedRevision"].includes(k)))
   throw Error("Explicit lifecycle action and revision required");
 const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
 const asOf=shiftedDayKey(new Date(),rollover);
 const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),
   ...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{})])];
 // Existing malformed attribution must not be hidden by ending a plan.
 NexusQuickPlans.tracking.attributed(prior,catalogue);
 const planner=["activate-draft","start-draft-now"].includes(command.kind)?NexusQuickPlans.planActivation:NexusQuickPlans.planLifecycle;
 const result=planner(prior,{...command,asOf},catalogue);
 NexusQuickPlans.tracking.attributed(result.next,catalogue);
 return result;
}
async function nexusCommitQuickLifecycleChange(command){
 const captured=JSON.parse(JSON.stringify(command)),plan=prior=>nexusPlanQuickLifecycleChange(prior,captured);
 if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
 const writer=nexusWriter(),raw=writer.expected();
 if(typeof raw!=="string")throw Error("Verified saved state unavailable");
 const durable=JSON.parse(raw),persistent=v=>Object.fromEntries(Object.entries(v).filter(([k])=>!k.startsWith("_")));
 if(JSON.stringify(persistent(state))!==JSON.stringify(persistent(durable)))throw Error("Unsaved persistent changes pending");
 const transient=Object.fromEntries(Object.entries(state).filter(([k])=>k.startsWith("_")));
 const result=await writer.transaction(durable,plan);
 state={...result.next,...transient};_nexusLastSavedSnapshot=writer.expected();return result;
}
// Read-only runtime projection for future Today/Calendar/Protocol integration.
// Historical rows derive solely from original explicit attribution.
function nexusProjectQuickProtocolDay(snapshot,day){
 const raw=Number(snapshot.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
 const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),
   ...Object.keys(snapshot.peptides||{}),...Object.keys(snapshot.customPeptides||{})])];
 return NexusQuickPlans.tracking.projectDay(snapshot,{day,asOf:shiftedDayKey(new Date(),rollover)},catalogue);
}
// Internal combination contract: an explicit intent for each attributed entry,
// exact physical sources only, and one all-or-nothing persisted session.
// A premixed blend is ONE compound record, never attributed to its ingredients.
function nexusPlanQuickBlendDose(prior,entry){
 const fail=m=>{throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const {name,builtin,dose,nativeUnit,expectedMassMg,method,steps}=entry;
 if(!Array.isArray(steps)||steps.length!==1||!["SubQ","IM"].includes(method)||
    !["mg","mcg"].includes(nativeUnit)||!Number.isFinite(expectedMassMg)||expectedMassMg<=0||
    Math.abs(expectedMassMg*1000-Math.round(expectedMassMg*1000))>0.000001||
    steps[0].mg!==expectedMassMg||steps[0].finished)
   fail("Explicit single-source premixed blend required");
 const next=JSON.parse(JSON.stringify(prior)),step=steps[0];
 const matches=(next.supplies||[]).filter(k=>String(k.id)===String(step.kitId));
 const kit=matches.length===1?matches[0]:null;
 if(!kit?.isBlend||kit.name!==name||!kit.activeKit||!Array.isArray(kit.vials)||!Array.isArray(kit.doseLog)||
    !kit._vialsBackfilled||!kit._vialsSeqOrderRepaired||!kit._vialsRepaired||
    !Array.isArray(kit.composition)||kit.composition.length<2||
    kit.composition.some(c=>!c.compound||!Number.isFinite(c.mg)||c.mg<=0)||
    new Set(kit.composition.map(c=>c.compound)).size!==kit.composition.length||
    Math.abs(kit.composition.reduce((a,c)=>a+c.mg,0)-Number(kit.vialMg))>0.000001)
   fail("Verified premixed blend composition and ledger required");
 const open=kit.vials.filter(v=>["open","active"].includes(v.status));
 const vial=open.length===1&&String(open[0].id)===String(step.vialId)?open[0]:null;
 if(!vial||new Set(kit.vials.map(v=>String(v.id))).size!==kit.vials.length||
    !nexusPhysicalVialCompatible(vial.intendedUse&&vial.intendedUse!=="undecided"?vial.intendedUse:kit.preparationMethod,method)||
    kit.blendInventoryMode!== "legacy-v2"&&(!kit.reconDate||!vial.reconDate)||
    kit.doseLog.some(e=>e.id==null||e.vialId==null||!Number.isFinite(e.totalMgDrawn)||e.totalMgDrawn<0||
      !kit.vials.some(v=>String(v.id)===String(e.vialId)))||
    new Set(kit.doseLog.map(e=>String(e.id))).size!==kit.doseLog.length||
    (kit.wasteLog||[]).some(e=>e.status!=="reversed"&&(e.vialId==null||!Number.isFinite(e.mg)||e.mg<0))||
    (kit.balanceCorrections||[]).some(e=>e.status!=="reversed"&&(e.vialId==null||!Number.isFinite(e.mg)||e.mg<0)))
   fail("Original blend vial or ledger attribution is ambiguous");
 // Canonical blend helpers may repair legacy metadata. Require a stable current
 // snapshot, never let a logging operation persist an implicit repair.
 const original=JSON.parse(JSON.stringify(kit)),available=getBlendOpenVialRemainingMg(kit);
 if(!equal(kit,original)||!Number.isFinite(available)||available<expectedMassMg)
   fail("Blend source requires review or has insufficient stock");
 const result=consumeCompoundInventory({kit,amountMg:expectedMassMg,reason:"administered",transactionId:dose.comboId});
 const allocation=result.allocations?.[0],event=kit.doseLog.at(-1);
 if(!result.committed||result.allocations.length!==1||String(allocation.vialId)!==String(vial.id)||
    allocation.amountMg!==expectedMassMg||event?.id!==allocation.ledgerId||
    event.transactionId!==dose.comboId||!equal(kit.doseLog.slice(0,-1),original.doseLog)||
    original.doseLog.some(e=>String(e.id)===String(event.id))||
    kit.doseLog.length!==original.doseLog.length+1)
   fail("Blend ledger did not record the exact source");
 const after=vial.status==="empty"?0:getBlendOpenVialRemainingMg(kit);
 const normalized=JSON.parse(JSON.stringify(kit));
 normalized.doseLog=original.doseLog;
 normalized.emptyVials=original.emptyVials;normalized.reconDate=original.reconDate;
 const normalizedVial=normalized.vials.find(v=>String(v.id)===String(vial.id));
 const originalVial=original.vials.find(v=>String(v.id)===String(vial.id));
 normalizedVial.status=originalVial.status;normalizedVial.remainingMg=originalVial.remainingMg;
 if(!equal(normalized,original)||Math.abs(available-after-expectedMassMg)>0.000001)
   fail("Blend source debit or unrelated vial state could not be reconciled");
 const bucket=builtin?"peptides":"customPeptides",record=next[bucket][name];
 if(!record||record.doses.some(d=>String(d.id)===String(dose.id)))fail("Exact blend history unavailable");
 const saved={...dose,isBlendDose:true,blendSource:kit.id,kitId:null,allocations:[{
   kitId:kit.id,vialId:vial.id,amount:nativeUnit==="mg"?expectedMassMg:expectedMassMg*1000,ledgerId:event.id}]};
 record.doses.push(saved);
 return {next,dose:saved};
}
function nexusQuickComboRecordMeta(record){
 return record==null?null:Object.fromEntries(Object.entries(record).filter(([key])=>key!=="doses"));
}
function nexusQuickComboExactKit(snapshot,id){
 const matches=(snapshot.supplies||[]).filter(k=>String(k.id)===String(id));
 if(matches.length!==1)throw Error("Unique original session kit required");
 return matches[0];
}
function nexusPlanQuickComboBatch(prior,command){
 const fail=m=>{throw Error(m)};
 const {comboId,date,method,grouping,entries,kind="combo"}=command||{};
 const journal=nexusQuickComboLedger(prior);
 if(typeof comboId!=="string"||!comboId.trim()||!["SubQ","IM"].includes(method)||
    !["mixed_syringe","separate_injection"].includes(grouping)||!Array.isArray(entries)||!["combo","blend-session"].includes(kind)||
    (kind==="combo"?entries.length<2:entries.length!==1||entries[0]?.kind!=="blend"||grouping!=="separate_injection")||
    !Number.isFinite(Date.parse(date))||!entries.some(x=>x.intent)||new Set(entries.map(x=>x.entry?.name)).size!==entries.length||
    new Set(entries.map(x=>String(x.entry?.dose?.id))).size!==entries.length||
    (grouping==="mixed_syringe"&&new Set(entries.map(x=>x.entry?.dose?.site)).size!==1))
   fail("Explicit unique combination session and attribution required");
 if(journal.some(e=>e.id===comboId)||["peptides","customPeptides"].some(b=>Object.values(prior[b]||{}).some(p=>(p.doses||[]).some(d=>String(d.comboId)===comboId))))
   fail("Combination session already recorded");
 let next=JSON.parse(JSON.stringify(prior));const doses=[],members=[],sourceIds=new Set();
 const historyIds=new Set(journal.filter(e=>e.kind==="session").flatMap(e=>e.members.map(m=>String(m.dose.id))));
 const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
 const asOf=shiftedDayKey(new Date(),rollover);
 if(shiftedDayKey(date,rollover)!==asOf)fail("Session must use the current logical day");
 for(const item of entries){
   const {entry,intent}=item,{name,builtin,dose,nativeUnit,expectedMassMg}=entry||{};
   if(!name||builtin!==!!PEPTIDES[name]||!dose||dose.id==null||historyIds.has(String(dose.id))||dose.date!==date||
      !["mg","mcg"].includes(nativeUnit)||!Number.isFinite(expectedMassMg)||expectedMassMg<=0||
      !Number.isFinite(Number(dose.dose))||Math.abs(Number(dose.dose)/(nativeUnit==="mcg"?1000:1)-expectedMassMg)>0.000001||
      entry.method!==method||dose.method!==method||dose.comboId!==comboId||dose.comboAdministration!==grouping||
      !nexusAdminSites(method).includes(dose.site)||dose.trackingMode!=="backed"||
      dose.isBlendDose||dose.fromPreparedId||dose.allocations!==undefined||dose.quickPlanId!==undefined||dose.quickPlanLocalDate!==undefined)
     fail("Combination entry does not match its explicit reviewed session");
   if(!Array.isArray(entry.steps)||!entry.steps.length)fail("Reviewed source allocation required");
   const bucket=builtin?"peptides":"customPeptides",beforeRecord=next[bucket]?.[name];
   for(const step of entry.steps){
     if(step.kitId==null||step.vialId==null||step.finished)fail("Exact original source required");
     const kit=nexusQuickComboExactKit(next,step.kitId);
     if(kit.name!==name||kit.vials.filter(v=>String(v.id)===String(step.vialId)).length!==1)
       fail("Unique original session vial required");
     sourceIds.add(String(step.kitId));
   }
   const planner=item.kind==="blend"?p=>nexusPlanQuickBlendDose(p,entry):
     item.kind==="physical"?p=>nexusPlanBackedPhysicalDose(p,entry):null;
   if(!planner)fail("Unsupported exact combination source");
   const r=intent?nexusPlanQuickAwareDose(next,name,builtin,dose,false,intent,planner):
      nexusGuardOrdinaryResult(next,planner(next));
   const afterRecord=r.next[bucket]?.[name];
   if(!afterRecord||!r.dose||!Array.isArray(r.dose.allocations)||r.dose.allocations.length!==entry.steps.length||
      JSON.stringify(afterRecord.doses.slice(0,-1))!==JSON.stringify(beforeRecord?.doses||[]))
     fail("Original session history changed unexpectedly");
   if(item.kind==="physical")for(const a of r.dose.allocations){
     const source=nexusQuickComboExactKit(next,a.kitId),target=nexusQuickComboExactKit(r.next,a.kitId);
     const from=source.vials.find(v=>String(v.id)===String(a.vialId)),to=target.vials.find(v=>String(v.id)===String(a.vialId));
     const amount=Number(a.amount)/(nativeUnit==="mcg"?1000:1);
     if(!Number.isFinite(from?.remainingMg)||!Number.isFinite(to?.remainingMg)||
        Math.abs(from.remainingMg-to.remainingMg-amount)>0.000001||from.remainingMg>Number(from.vialMg||source.vialMg)||
        !Number.isFinite(Number(from.vialMg||source.vialMg)))
       fail("Physical session debit or recorded capacity could not be reconciled");
   }
   members.push({name,bucket,kind:item.kind,nativeUnit,dose:r.dose,
     beforeMeta:nexusQuickComboRecordMeta(beforeRecord),afterMeta:nexusQuickComboRecordMeta(afterRecord),
     sources:entry.steps.map(step=>[String(step.kitId),String(step.vialId)])});
   next=r.next;doses.push(r.dose);
 }
 const event={kind:"session",id:comboId,sessionKind:kind,date,day:asOf,method,grouping,members,
   sources:[...sourceIds].map(id=>({id,before:nexusQuickComboExactKit(prior,id),after:nexusQuickComboExactKit(next,id)}))};
 next.nexusQuickComboSessions=[...journal,JSON.parse(JSON.stringify(event))];
 return {next,doses,session:event};
}
// Group correction deliberately requires the full original session, all current
// plan revisions and exact post-write source checkpoints. A replacement is a
// fresh verified session in the same transaction, with new immutable IDs.
function nexusPlanQuickComboCorrection(prior,command){
 const fail=m=>{throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),copy=v=>JSON.parse(JSON.stringify(v));
 if(!command||Object.keys(command).some(k=>!["operation","comboId","reversalId","expectedMembers","replacement"].includes(k))||
    !["undo","edit"].includes(command.operation)||typeof command.comboId!=="string"||
    typeof command.reversalId!=="string"||!command.reversalId.trim()||!Array.isArray(command.expectedMembers)||
    (command.operation==="undo"&&command.replacement!==undefined))
   fail("Explicit full-session correction required");
 const journal=nexusQuickComboLedger(prior),original=journal.find(e=>e.kind==="session"&&e.id===command.comboId);
 if(!original||journal.some(e=>e.id===command.reversalId||e.reverses===original.id))
   fail("Original captured session unavailable or already reversed");
 const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
 if(original.day!==shiftedDayKey(new Date(),rollover)||shiftedDayKey(original.date,rollover)!==original.day||
    command.expectedMembers.length!==original.members.length)
   fail("Original current-day full session required");
 const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{})])];
 const attributed=NexusQuickPlans.tracking.attributed(prior,catalogue);
 const next=copy(prior),removed=new Set(),memberKeys=new Set(),expectedSources=new Set();
 const actualRows=["peptides","customPeptides"].flatMap(b=>Object.entries(prior[b]||{}).flatMap(([name,r])=>
   (r.doses||[]).filter(d=>String(d.comboId)===original.id).map(d=>[b,name,d])));
 if(actualRows.length!==original.members.length)fail("Combination member set changed");
 for(const member of original.members){
   const {name,bucket,dose,beforeMeta,afterMeta,sources}=member,identity=JSON.stringify([bucket,name,String(dose.id)]);
   if(memberKeys.has(identity)||!["peptides","customPeptides"].includes(bucket)||!Array.isArray(sources)||!sources.length||
      !["physical","blend"].includes(member.kind)||!["mg","mcg"].includes(member.nativeUnit)||
      dose.comboId!==original.id||dose.date!==original.date)
     fail("Invalid original member provenance");
   memberKeys.add(identity);
   const expected=command.expectedMembers.filter(m=>m.name===name&&m.bucket===bucket);
   const record=prior[bucket]?.[name],matches=record?.doses?.filter(d=>String(d.id)===String(dose.id))||[];
   if(expected.length!==1||!equal(expected[0].dose,dose)||matches.length!==1||!equal(matches[0],dose)||
      !equal(record.doses.at(-1),dose)||!equal(nexusQuickComboRecordMeta(record),afterMeta))
     fail("Original session member or schedule metadata changed");
   if(dose.quickPlanId!==undefined){
     const p=prior.quickPlans?.find(x=>x.id===dose.quickPlanId);
     if(!p||p.status!=="active"||p.compoundKey!==name||p.revision!==expected[0].expectedRevision||
       dose.quickPlanLocalDate!==original.day||attributed.filter(x=>x.id===identity).length!==1)
       fail("Original attributed plan or revision changed");
     removed.add(identity);
   }else if(expected[0].expectedRevision!==null||prior.quickPlans?.some(p=>p.compoundKey===name&&["planned","active","paused"].includes(p.status)))
     fail("Ordinary session member ownership changed");
   const expectedMeta=beforeMeta===null?(dose.quickPlanId!==undefined?
     {status:"log_only",quickProtocolLogOnly:true}:{enabled:true,scheduleDays:7}):copy(beforeMeta);
   if(member.kind==="physical"){
     const reschedule=(expectedMeta.reschedules||[]).find(r=>!r.doseId&&String(r.newDate||"").slice(0,10)===String(dose.date).slice(0,10));
     if(reschedule)reschedule.doseId=dose.id;
   }
   if(!equal(expectedMeta,afterMeta)||!Array.isArray(dose.allocations)||dose.allocations.length!==sources.length||
      new Set(sources.map(x=>JSON.stringify(x))).size!==sources.length||
      !Number.isFinite(Number(dose.dose))||Math.abs(dose.allocations.reduce((sum,a)=>sum+Number(a.amount),0)-Number(dose.dose))>0.000001)
     fail("Original record or allocation provenance cannot be verified");
   for(const [kitId,vialId] of sources){
     const allocation=dose.allocations?.filter(a=>String(a.kitId)===kitId&&String(a.vialId)===vialId);
     if(allocation?.length!==1)fail("Original session allocation changed");
     expectedSources.add(kitId);
   }
   const target=next[bucket][name];target.doses.pop();
   if(beforeMeta===null){
     if(target.doses.length)fail("Original record creation cannot be reversed safely");
     delete next[bucket][name];
   }else next[bucket][name]={...copy(beforeMeta),doses:target.doses};
 }
 if(original.sources.length!==expectedSources.size||new Set(original.sources.map(x=>x.id)).size!==original.sources.length)
   fail("Original session source checkpoint set changed");
 for(const checkpoint of original.sources){
   const kit=nexusQuickComboExactKit(prior,checkpoint.id);
   if(!expectedSources.has(checkpoint.id)||String(checkpoint.before?.id)!==checkpoint.id||
      String(checkpoint.after?.id)!==checkpoint.id||checkpoint.before.name!==checkpoint.after.name||
      !equal(kit,checkpoint.after))
     fail("Original source changed; grouped correction blocked");
   // Confirm the stored original checkpoint is consistent with each exact
   // physical allocation or whole-premix ledger debit before restoration.
   const member=original.members.find(m=>m.name===kit.name);
   const allocations=member?.dose.allocations?.filter(a=>String(a.kitId)===checkpoint.id)||[];
   if(!allocations.length)fail("Original source has no verified allocation");
   const normalized=copy(checkpoint.after);
   if(member.kind==="blend"){
     normalized.doseLog=checkpoint.before.doseLog;
     normalized.emptyVials=checkpoint.before.emptyVials;normalized.reconDate=checkpoint.before.reconDate;
   }
   for(const a of allocations){
     const old=checkpoint.before.vials?.filter(v=>String(v.id)===String(a.vialId));
     const changed=checkpoint.after.vials?.filter(v=>String(v.id)===String(a.vialId));
     const mg=Number(a.amount)/(member.nativeUnit==="mcg"?1000:1);
     if(old?.length!==1||changed?.length!==1||!Number.isFinite(mg)||mg<=0)fail("Invalid session source checkpoint");
     const nv=normalized.vials.find(v=>String(v.id)===String(a.vialId));
     nv.remainingMg=old[0].remainingMg;nv.status=old[0].status;
     if(!["open","active"].includes(old[0].status)||!["open","active","empty"].includes(changed[0].status))
       fail("Source status checkpoint cannot be verified");
     if(member.kind==="physical"){
       if(checkpoint.before.isBlend||!Number.isFinite(old[0].remainingMg)||!Number.isFinite(changed[0].remainingMg)||
          Math.abs(old[0].remainingMg-changed[0].remainingMg-mg)>0.000001||
          old[0].remainingMg!==a.beforeRemainingMg||changed[0].remainingMg!==a.afterRemainingMg||
          changed[0].status!==a.afterStatus||old[0].remainingMg>Number(old[0].vialMg||kit.vialMg))
         fail("Physical session checkpoint cannot be verified");
     }else{
       const before=copy(checkpoint.before),after=copy(checkpoint.after),ledger=after.doseLog?.at(-1);
       if(!before.isBlend||!ledger||ledger.id!==a.ledgerId||String(ledger.vialId)!==String(a.vialId)||
          ledger.transactionId!==original.id||ledger.totalMgDrawn!==mg||
          !equal(after.doseLog.slice(0,-1),before.doseLog))
         fail("Blend ledger checkpoint cannot be verified");
       const b=getBlendOpenVialRemainingMg(before),n=changed[0].status==="empty"?0:getBlendOpenVialRemainingMg(after);
       if(!Number.isFinite(b)||!Number.isFinite(n)||Math.abs(b-n-mg)>0.000001||
          !equal(before,checkpoint.before)||!equal(after,checkpoint.after))
         fail("Blend balance checkpoint cannot be verified");
     }
   }
   if(!equal(normalized,checkpoint.before))fail("Source checkpoint would alter unrelated vial data");
   next.supplies[next.supplies.findIndex(k=>String(k.id)===checkpoint.id)]=copy(checkpoint.before);
 }
 if(!equal(NexusQuickPlans.tracking.attributed(next,catalogue),attributed.filter(x=>!removed.has(x.id)))||
    !equal(next.quickPlans,prior.quickPlans))fail("Unrelated history or plan changed");
 const reversal={kind:"reversal",id:command.reversalId,reverses:original.id,operation:command.operation,day:original.day};
 next.nexusQuickComboSessions=[...journal,reversal];
 if(command.operation==="undo")return {next,operation:"undo",doses:[],reversal};
 const replacement=command.replacement;
 if(!replacement||replacement.comboId===original.id||replacement.comboId===command.reversalId||
    (replacement.kind||"combo")!==original.sessionKind||replacement.date!==original.date||
    replacement.method!==original.method||replacement.grouping!==original.grouping||
    !Array.isArray(replacement.entries)||replacement.entries.length!==original.members.length)
   fail("Replacement must retain original session configuration");
 for(const member of original.members){
   const candidates=replacement.entries.filter(x=>x.entry?.name===member.name);
   const item=candidates.length===1?candidates[0]:null,e=item?.entry;
   const expected=command.expectedMembers.find(m=>m.name===member.name&&m.bucket===member.bucket);
   if(!e||item.kind!==member.kind||e.nativeUnit!==member.nativeUnit||e.dose?.site!==member.dose.site||
      !equal(e.steps?.map(x=>[String(x.kitId),String(x.vialId)]).sort(),copy(member.sources).sort())||
      (member.dose.quickPlanId!==undefined?item.intent?.planId!==member.dose.quickPlanId||
        item.intent?.expectedRevision!==expected.expectedRevision:item.intent!=null))
     fail("Replacement must retain original members, attribution and exact sources");
 }
 reversal.replacementId=replacement.comboId;
 const result=nexusPlanQuickComboBatch(next,replacement);
 return {...result,operation:"edit",reversal};
}
async function nexusCommitQuickComboBatch(command){
 const captured=JSON.parse(JSON.stringify(command)),plan=prior=>captured.operation?nexusPlanQuickComboCorrection(prior,captured):nexusPlanQuickComboBatch(prior,captured);
 if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
 const writer=nexusWriter(),raw=writer.expected();
 if(typeof raw!=="string")throw Error("Verified saved state unavailable");
 const durable=JSON.parse(raw),persistent=v=>Object.fromEntries(Object.entries(v).filter(([k])=>!k.startsWith("_")));
 if(JSON.stringify(persistent(state))!==JSON.stringify(persistent(durable)))throw Error("Unsaved persistent changes pending");
 const transient=Object.fromEntries(Object.entries(state).filter(([k])=>k.startsWith("_")));
 const result=await writer.transaction(durable,plan);
 state={...result.next,...transient};_nexusLastSavedSnapshot=writer.expected();return result;
}
// Explicit whole-syringe commit: no physical vial mutation at administration
// or reversal. All participating Quick Protocols require reviewed revisions.
function nexusPlanQuickPreparedOperation(prior,command){
 const fail=m=>{throw Error(m)},copy=v=>JSON.parse(JSON.stringify(v)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const journal=nexusQuickPreparedLedger(prior);
 nexusValidateQuickPreparedSessions(prior);
 if(!command||typeof command.id!=="string"||!command.id||journal.some(e=>e.id===command.id)||!["administer","undo"].includes(command.operation)||!Array.isArray(command.members))fail("Explicit prepared operation required");
 const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0,asOf=shiftedDayKey(new Date(),rollover);
 const exact=(values,id)=>{const matches=(values||[]).filter(v=>String(v.id)===String(id));if(matches.length!==1)fail("Unique exact prepared record required");return matches[0];};
 const checkIntent=(name,intent)=>{
   const p=prior.quickPlans?.find(p=>p.id===intent?.planId);
   if(!p||p.compoundKey!==name||p.status!=="active"||p.revision!==intent.expectedRevision||Object.keys(intent).some(k=>!["planId","expectedRevision"].includes(k)))fail("Active matching Quick Protocol revision required");
   return p;
 };
 let next=copy(prior);
 if(command.operation==="undo"){
   if(Object.keys(command).some(k=>!["id","operation","sessionId","members"].includes(k)))fail("Unexpected reversal fields");
   const original=journal.find(e=>e.kind==="session"&&e.id===command.sessionId);
   if(!original||original.day!==asOf||journal.some(e=>e.kind==="undo"&&e.reverses===original.id)||command.members.length!==original.members.length)fail("Whole original current-day prepared session required");
   const pd=exact(next.preparedDoses,original.preparedId);
   if(!same(pd,original.after))fail("Prepared source changed");
   for(const s of original.sources)if(!same(exact(prior.supplies,s.id),s.kit))fail("Original source changed; no stock or history was modified");
   for(const m of original.members){
     const request=command.members.filter(x=>x.name===m.name);
     if(request.length!==1||!same(request[0].expectedDose,m.dose)||checkIntent(m.name,request[0].intent).id!==m.dose.quickPlanId)fail("Review every original member");
     const r=next[m.bucket][m.name],d=exact(r.doses,m.dose.id);
     if(!same(d,m.dose))fail("Prepared member changed");
     r.doses=r.doses.filter(x=>String(x.id)!==String(d.id));
   }
   next.preparedDoses=next.preparedDoses.map(p=>String(p.id)===String(pd.id)?copy(original.before):p);
   next.nexusQuickPreparedSessions=[...journal,{kind:"undo",id:command.id,reverses:original.id,day:asOf}];
 }else{
   if(Object.keys(command).some(k=>!["id","operation","preparedId","expectedPrepared","date","method","site","members"].includes(k))||
      !Number.isFinite(Date.parse(command.date))||shiftedDayKey(command.date,rollover)!==asOf||
      !["SubQ","IM"].includes(command.method)||!nexusAdminSites(command.method).includes(command.site))fail("Current-day prepared administration and reviewed site required");
   const pd=exact(prior.preparedDoses,command.preparedId);
   if(!same(pd,command.expectedPrepared)||Date.parse(command.date)<Date.parse(pd.createdAt)||nexusQuickPreparedRows(prior).some(r=>String(r.dose.fromPreparedId)===String(pd.id)))fail("Prepared record changed or already administered");
   const proof=nexusQuickPreparedProof(prior,pd);
   if(command.members.length!==proof.parts.length||new Set(command.members.map(x=>String(x.doseId))).size!==proof.parts.length)fail("Review exactly one dose per prepared component");
   const usedIds=new Set([...nexusQuickPreparedRows(prior).map(r=>String(r.dose.id)),...journal.filter(e=>e.kind==="session").flatMap(e=>e.members.map(m=>String(m.dose.id)))]);
   const members=[];
   for(const part of proof.parts){
     const request=command.members.filter(x=>x.name===part.compoundName);
     if(request.length!==1)fail("Review every prepared component");
     const {name,doseId,intent}=request[0];
     if(doseId==null||usedIds.has(String(doseId))||Object.keys(request[0]).some(k=>!["name","doseId","intent"].includes(k)))fail("Fresh reviewed member identity required");
     checkIntent(name,intent);
     const builtin=!!PEPTIDES[name],bucket=builtin?"peptides":"customPeptides";
     const dose={id:doseId,date:command.date,dose:part.amount,method:command.method,site:command.site,symptoms:[],notes:"",escalation:false,kitId:null,trackingMode:"backed",allocations:copy(part.allocations),fromPreparedId:pd.id,syringeId:pd.id,preparedSessionId:command.id};
     const r=nexusPlanQuickAwareDose(next,name,builtin,dose,false,intent,staged=>{
       staged[bucket][name].doses.push(dose);return {next:staged};
     });
     next=r.next;members.push({bucket,name,dose:r.dose});
   }
   const after={...pd,remainingCount:0,status:"administered",administeredAt:command.date};
   next.preparedDoses=next.preparedDoses.map(p=>String(p.id)===String(pd.id)?after:p);
   next.nexusQuickPreparedSessions=[...journal,copy({kind:"session",id:command.id,preparedId:pd.id,date:command.date,day:asOf,before:pd,after,members,sources:proof.sources})];
 }
 if(!same(next.supplies,prior.supplies)||!same(next.formulationStocks,prior.formulationStocks))fail("Prepared administration must not move physical stock");
 nexusValidateQuickPreparedSessions(next);
 return {next,operation:command.operation};
}
async function nexusCommitQuickPreparedOperation(command){
 const captured=JSON.parse(JSON.stringify(command)),plan=prior=>nexusPlanQuickPreparedOperation(prior,captured);
 if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
 const writer=nexusWriter(),raw=writer.expected();
 if(typeof raw!=="string")throw Error("Verified saved state unavailable");
 const durable=JSON.parse(raw),persistent=v=>Object.fromEntries(Object.entries(v).filter(([k])=>!k.startsWith("_")));
 if(JSON.stringify(persistent(state))!==JSON.stringify(persistent(durable)))throw Error("Unsaved persistent changes pending");
 const transient=Object.fromEntries(Object.entries(state).filter(([k])=>k.startsWith("_")));
 const result=await writer.transaction(durable,plan);
 state={...result.next,...transient};_nexusLastSavedSnapshot=writer.expected();return result;
}

// Explicit internal Quick Protocol formulation use. Reuse the existing
// capsule/nasal arithmetic and exact-source ledger, never infer a route.
function nexusPlanQuickFormulationOperation(prior,kind,operation,intent){
 const fail=m=>{throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!["capsule","nasal"].includes(kind)||!operation||!["dose","reverse"].includes(operation.type)||
    !operation.tx||!intent||typeof intent!=="object"||Array.isArray(intent))
    fail("Explicit formulation operation and Quick Protocol intent required");
 const tx=operation.tx,name=tx.compound,bucket=PEPTIDES[name]?"peptides":"customPeptides";
 const api=kind==="capsule"?globalThis.NexusFormulationStock:globalThis.NexusPreparedDoseTransaction;
 if(!api)fail("Formulation transaction engine unavailable");
 const plan=kind==="capsule"?api.planCapsuleDose:api.planDose;
 const reverse=kind==="capsule"?api.reverseCapsuleDose:api.reverseDose;
 const sourceType=kind==="capsule"?"capsule-bottle":"nasal-bottle";
 const ledgerKind=kind==="capsule"?"administer-capsules":"administer-prepared-nasal";
 const fields=kind==="capsule"?["remainingCount"]:["remainingMg","remainingMl"];
 const exactSource=snapshot=>{
   const matches=(snapshot.formulationStocks||[]).filter(c=>String(c.id)===String(tx.sourceId));
   const stock=matches.length===1?matches[0]:null;
   if(!stock||stock.containerType!==sourceType||stock.compound!==name||!Array.isArray(stock.transactions))
     fail("Exact original formulation source unavailable");
   return stock;
 };
 const checkpoint=stock=>Object.fromEntries(fields.map(k=>{
   if(!Number.isFinite(stock[k])||stock[k]<0||(k==="remainingCount"&&!Number.isSafeInteger(stock[k])))
     fail("Invalid formulation checkpoint");
   return [k,stock[k]];
 }));
 const source=exactSource(prior),beforeStock=checkpoint(source);
 if(operation.type==="dose"){
   const result=nexusPlanQuickAwareDose(prior,name,!!PEPTIDES[name],{id:tx.doseId,date:tx.date},false,intent,staged=>plan(staged,tx));
   const stock=exactSource(result.next),matches=stock.transactions.filter(e=>e.id===tx.id&&e.kind===ledgerKind);
   const event=matches.length===1?matches[0]:null;
   if(!event||!result.dose||!equal(event.doseSnapshot,{...result.dose,quickPlanId:undefined,quickPlanLocalDate:undefined})||
      String(event.doseId)!==String(tx.doseId)||String(event.sourceContainerId)!==String(tx.sourceId)||
      stock.transactions.length!==source.transactions.length+1||
      !equal(stock.transactions.slice(0,-1),source.transactions))
     fail("Original formulation event cannot be verified");
   // Bind the exact same tagged record into the immutable ledger in this
   // single proposed write, so the existing reversal can verify it later.
   event.doseSnapshot=JSON.parse(JSON.stringify(result.dose));
   event.quickProtocolCheckpoint={before:beforeStock,after:checkpoint(stock),status:stock.status??null};
   return {...result,event};
 }
 if(Object.keys(intent).some(k=>!["planId","expectedRevision","expectedDose"].includes(k))||
    typeof intent.planId!=="string"||!Number.isSafeInteger(intent.expectedRevision))
   fail("Explicit original attributed dose required");
 const record=prior[bucket]?.[name],matches=record?.doses?.filter(d=>String(d.id)===String(tx.doseId))||[];
 const old=matches.length===1?matches[0]:null,current=prior.quickPlans?.find(p=>p.id===intent.planId);
 const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
 if(!old||!current||current.status!=="active"||current.compoundKey!==name||current.revision!==intent.expectedRevision||
    old.quickPlanId!==intent.planId||!equal(old,intent.expectedDose)||old.quickPlanLocalDate!==shiftedDayKey(new Date(),rollover)||
    old.trackingMode!=="backed"||old.sourceKind!=="formulation-container"||String(old.sourceContainerId)!==String(tx.sourceId))
   fail("Original attributed formulation dose or plan changed");
 const originals=source.transactions.filter(e=>e.id===tx.transactionId&&e.kind===ledgerKind&&String(e.doseId)===String(tx.doseId));
 const event=originals.length===1?originals[0]:null,proof=event?.quickProtocolCheckpoint;
 if(!event||source.transactions.at(-1)!==event||!proof||!equal(event.doseSnapshot,old)||
    !equal(beforeStock,proof.after)||(source.status??null)!==proof.status||
    !proof.before||!fields.every(k=>Number.isFinite(proof.before[k])&&proof.before[k]>=proof.after[k]))
   fail("Original formulation checkpoint changed; Undo blocked");
 const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{})])];
 const before=NexusQuickPlans.tracking.attributed(prior,catalogue),identity=JSON.stringify([bucket,name,String(tx.doseId)]);
 if(before.filter(r=>r.id===identity).length!==1)fail("Original attribution unavailable");
 const result=reverse(prior,tx),stock=exactSource(result.next),after=checkpoint(stock);
 const expected=JSON.parse(JSON.stringify(prior));
 expected[bucket][name].doses=expected[bucket][name].doses.filter(d=>String(d.id)!==String(tx.doseId));
 if(!fields.every(k=>Math.abs(after[k]-proof.before[k])<=0.000001)||
    !equal(result.next.peptides,expected.peptides)||!equal(result.next.customPeptides,expected.customPeptides)||
    !equal(result.next.supplies,prior.supplies)||!equal(result.next.quickPlans,prior.quickPlans)||
    !equal(NexusQuickPlans.tracking.attributed(result.next,catalogue),before.filter(r=>r.id!==identity)))
   fail("Formulation reversal altered unrelated records or the original checkpoint");
 return result;
}
// A correction is a single verified reversal + replacement, never an in-place
// rewrite of the original source ledger. Replacement gets a new immutable ID.
function nexusPlanQuickFormulationEdit(prior,kind,operation,intent){
 const fail=m=>{throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const tx=operation?.tx,replacement=operation?.replacement,old=intent?.expectedDose;
 if(!tx||!replacement||!old||!["nasal","capsule"].includes(kind)||
    Object.keys(operation).some(k=>!["type","tx","replacement"].includes(k))||
    typeof replacement.id!=="string"||!replacement.id.trim()||
    typeof replacement.doseId!=="string"||!replacement.doseId.trim()||
    String(replacement.doseId)===String(tx.doseId)||replacement.id===tx.reversalId||
    replacement.compound!==tx.compound||String(replacement.sourceId)!==String(tx.sourceId)||
    replacement.date!==old.date)
   fail("Correction requires the original source and time, and new immutable IDs");
 const allowed=["id","doseId","sourceId","compound","date","nativeUnit","notes",
   ...(kind==="nasal"?["sprays","method","trackingMode","sourceKind","site"]:["count"])];
 if(Object.keys(replacement).some(k=>!allowed.includes(k))||
    !["mg","mcg"].includes(replacement.nativeUnit)||
    Number(old.dose)!==(replacement.nativeUnit==="mg"?Number(old.amountMg):Number(old.amountMg)*1000))
   fail("Correction cannot alter source, units or the original administration route");
 const bucket=PEPTIDES[tx.compound]?"peptides":"customPeptides";
 const records=prior[bucket]?.[tx.compound]?.doses;
 if(!Array.isArray(records)||!equal(records.at(-1),old))
   fail("Only the latest original formulation dose is eligible for correction");
 const reversed=nexusPlanQuickFormulationOperation(prior,kind,{type:"reverse",tx},intent);
 const result=nexusPlanQuickFormulationOperation(reversed.next,kind,{type:"dose",tx:replacement},
   {planId:intent.planId,expectedRevision:intent.expectedRevision});
 const stock=result.next.formulationStocks.find(x=>String(x.id)===String(tx.sourceId));
 const event=stock.transactions.at(-1);
 if(event.id!==replacement.id||!equal(event.doseSnapshot,result.dose)||
    event.doseSnapshot.quickPlanLocalDate!==old.quickPlanLocalDate)
   fail("Replacement provenance could not be verified");
 event.replacesTransactionId=tx.transactionId;
 event.replacesDoseId=old.id;
 return {...result,event};
}
async function nexusCommitQuickFormulationOperation(kind,operation,intent){
 if(kind==="nasal"&&!NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED)throw Error("Prepared nasal logging is disabled");
 const command=JSON.parse(JSON.stringify(operation)),captured=JSON.parse(JSON.stringify(intent));
 const plan=prior=>command.type==="edit"?nexusPlanQuickFormulationEdit(prior,kind,command,captured):nexusPlanQuickFormulationOperation(prior,kind,command,captured);
 if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
 const writer=nexusWriter(),raw=writer.expected();
 if(typeof raw!=="string")throw Error("Verified saved state unavailable");
 const durable=JSON.parse(raw);
 const persistent=value=>Object.fromEntries(Object.entries(value).filter(([key])=>!key.startsWith("_")));
 if(JSON.stringify(persistent(state))!==JSON.stringify(persistent(durable)))
   throw Error("Unsaved persistent changes are pending; reload before formulation use");
 const transient=Object.fromEntries(Object.entries(state).filter(([key])=>key.startsWith("_")));
 const result=await writer.transaction(durable,plan);
 state={...result.next,...transient};_nexusLastSavedSnapshot=writer.expected();return result;
}

/* PR124 first exclusive Log Dose slice: untracked (no stock debit).
 * Keep the live in-memory state unchanged until the locked, durable commit
 * succeeds. Do not retry or rebase a stale tab's dose without review.
 */
async function nexusCommitUntrackedDose(name,dose,editing,quickIntent){
  const builtin=!!PEPTIDES[name];
  const bucket=builtin?"peptides":"customPeptides";
  const apply=next=>{
    if(!next[bucket])next[bucket]={};
    const record=next[bucket][name]||(next[bucket][name]={enabled:true,scheduleDays:cfg(name).defaultSchedule,doses:[]});
    const existing=(record.doses||[]).find(d=>String(d.id)===String(dose.id));
    if(existing?.comboId!=null&&next.nexusQuickComboSessions!==undefined&&nexusIsProtectedQuickComboDose(next,existing))throw Error("Combination member requires grouped correction");
    if(editing&&!existing)throw Error("Original untracked dose no longer exists");
    if(!editing&&existing)throw Error("Dose ID already exists");
    record.doses=(record.doses||[]).filter(d=>String(d.id)!==String(dose.id));
    record.doses.push({...dose});
    const fulfilled=(record.reschedules||[]).find(r=>!r.doseId&&dayKey(r.newDate)===dayKey(dose.date));
    if(fulfilled)fulfilled.doseId=dose.id;
    return next;
  };
  try{
    const intent=quickIntent==null?null:JSON.parse(JSON.stringify(quickIntent));
    if(intent!==null)dose=JSON.parse(JSON.stringify(dose));
    const plan=prior=>{
      const record=prior[bucket]?.[name],other=prior[builtin?"customPeptides":"peptides"]?.[name];
      const guarded=intent!==null||prior.quickPlans?.some(p=>p.compoundKey===name&&["planned","active","paused"].includes(p.status))||
        [record,other].some(r=>r?.status==="log_only"||r?.quickProtocolLogOnly===true||r?.doses?.some(d=>String(d.id)===String(dose.id)&&(d.quickPlanId!==undefined||d.quickPlanLocalDate!==undefined)))||
        dose.quickPlanId!==undefined||dose.quickPlanLocalDate!==undefined;
      return guarded?nexusPlanQuickAwareDose(prior,name,builtin,dose,editing,intent,p=>({next:apply(p)})):{next:apply(prior)};
    };
    if(_demoActive){
      // DEMO remains strictly in memory; no live localStorage writes or locks.
      nexusDemoQuickVerifyCurrent();nexusDemoQuickRemember(plan(JSON.parse(JSON.stringify(state))).next);
      return true;
    }
    const writer=nexusWriter();
    // The explicit route uses the last verified durable snapshot, like the
    // physical writer; form navigation is not a user-data change.
    const expected=intent!==null?writer.expected():null;
    if(intent!==null&&typeof expected!=="string")throw Error("Verified saved state unavailable");
    const result=await writer.transaction(intent!==null?JSON.parse(expected):state,plan);
    // The shared coordinator returns only after storage readback succeeded.
    state=result.next;
    _nexusLastSavedSnapshot=writer.expected();
    return true;
  }catch(e){
    console.error("Nexus exclusive untracked dose save failed",e);
    if(["QuotaExceededError","SecurityError","NotAllowedError"].includes(e?.name)||/Storage readback mismatch|Storage adapter required|quota|localStorage|storage write failed/i.test(String(e?.message||"")))showSaveWarning();
    else if(typeof showErrorBanner==="function")showErrorBanner("Dose was not saved. Check the saved history and source before retrying.");
    return false;
  }
}


/* Physical product classification is not the route used on an individual dose.
 * Legacy SubQ/IM labels are interpreted read-only as Injectable; no migration
 * or change to saved historical dose.method / exact source identifiers.
 * A nasal-source vial is an ingredient for preparation, NEVER a nasal bottle.
 */
function nexusPhysicalForm(value){
  const x=String(value||"").trim().toLowerCase();
  if(["injectable","subq","subcutaneous","sq","sc","im","intramuscular","iv","intravenous"].includes(x))return "Injectable";
  if(["oral","po"].includes(x))return "Oral";
  if(["topical"].includes(x))return "Topical";
  if(["nasal","intranasal"].includes(x))return "Nasal";
  if(["nasal-source","nasal preparation source"].includes(x))return "NasalSource";
  if(x==="other")return "Other";
  return null;
}
function nexusDoseMethodForm(method){
  return ["SubQ","IM","IV"].includes(method)?"Injectable":nexusPhysicalForm(method);
}
function nexusPhysicalVialCompatible(formLabel,doseMethod){
  // IV requires independently verified suitability; an injectable label alone
  // is insufficient and the current backed writer deliberately excludes IV.
  if(doseMethod==="IV"||doseMethod==="Nasal")return false;
  const form=nexusPhysicalForm(formLabel);
  return !!form&&form===nexusDoseMethodForm(doseMethod);
}

/* PR124 exclusive physical vial dose, new fresh doses only.
 * Explicit already-migrated open vial IDs; never infer sealed/legacy sources,
 * prepared stock, finished draft deductions or blend ledger allocations.
 */
function nexusPlanBackedPhysicalDose(snapshot,entry){
  const fail=m=>{throw Error(m)};
  const next=JSON.parse(JSON.stringify(snapshot));
  const {name,dose,method,steps,nativeUnit,expectedMassMg,builtin}=entry;
  if(!name||!dose||!dose.id||!dose.date||dose.trackingMode!=="backed")fail("Valid dose record required");
  if(!Array.isArray(steps)||!steps.length)fail("Exact source vial required");
  if(!Number.isFinite(expectedMassMg)||expectedMassMg<=0)fail("Invalid mass");
  if(!["mg","mcg"].includes(nativeUnit))fail("Unsupported mass unit for physical vial");
  if(!["SubQ","IM","Topical","Oral","Other"].includes(method))fail("Unsupported physical vial administration method");
  const bucket=builtin?"peptides":"customPeptides";
  const target=next[bucket]||(next[bucket]={});
  const record=target[name]||(target[name]={enabled:true,scheduleDays:7,doses:[]});
  if((record.doses||[]).some(d=>String(d.id)===String(dose.id)))fail("Duplicate dose ID");
  const allocations=[],seen=new Set();
  let total=0;
  for(const step of steps){
    if(step.finished)fail("Previously drawn vial requires separate reconciliation");
    if(step.kitId==null||step.vialId==null)fail("Unidentified physical vial");
    const key=String(step.kitId)+":"+String(step.vialId);
    if(seen.has(key))fail("Duplicate vial allocation");
    seen.add(key);
    if(!Number.isFinite(step.mg)||step.mg<=0)fail("Invalid source allocation");
    const kit=(next.supplies||[]).find(k=>String(k.id)===String(step.kitId));
    if(!kit||kit.name!==name||kit.isBlend||!kit.activeKit)fail("Incompatible physical kit");
    const vial=(kit.vials||[]).find(v=>String(v.id)===String(step.vialId));
    if(!vial||!["open","active"].includes(vial.status)||!Number.isFinite(vial.remainingMg)||vial.remainingMg<=0)fail("Open migrated vial required");
    const route=vial.intendedUse&&vial.intendedUse!=="undecided"?vial.intendedUse:
      (kit.preparationMethod||kit.administrationMethod||kit.route);
    if(!nexusPhysicalVialCompatible(route,method))fail("Vial formulation incompatible with this administration method");
    const mg=Math.round(step.mg*100)/100;
    if(Math.abs(mg-step.mg)>0.000001)fail("Unsupported source precision");
    if(mg>vial.remainingMg+0.000001)fail("Insufficient exact vial balance");
    vial.remainingMg=Math.round((vial.remainingMg-mg)*100)/100;
    if(vial.remainingMg<=0.01){vial.remainingMg=0;vial.status="empty";}
    const amount=nativeUnit==="mcg"?mg*1000:mg;
    // Committed exact physical source checkpoints, never inferred for historic doses.
    allocations.push({kitId:kit.id,vialId:vial.id,amount,
      beforeRemainingMg:Math.round((vial.remainingMg+mg)*100)/100,
      afterRemainingMg:vial.remainingMg,afterStatus:vial.status});
    total+=mg;
  }
  if(Math.abs(total-expectedMassMg)>0.001)fail("Source allocation must match dose");
  record.doses=(record.doses||[]).concat([{...dose,allocations,kitId:null,fromPreparedId:undefined}]);
  const reschedule=(record.reschedules||[]).find(r=>!r.doseId&&String(r.newDate||"").slice(0,10)===String(dose.date).slice(0,10));
  if(reschedule)reschedule.doseId=dose.id;
  return {next,dose:record.doses[record.doses.length-1],allocations};
}
let _nexusBackedPhysicalDoseFailure="";
function nexusBackedDoseStorageError(error){
  // CAS conflicts and planner rejections are NOT evidence that device storage failed.
  const code=String(error?.name||"");
  const message=String(error?.message||"");
  return ["QuotaExceededError","SecurityError","NotAllowedError"].includes(code)||
    /Storage readback mismatch|Storage adapter required|Unable to preserve pre-upgrade state|quota|localStorage|storage write failed/i.test(message);
}
function nexusBackedDoseFailureMessage(error){
  const message=String(error?.message||"");
  if(/Saved data changed|prior write was uncertain|Writes blocked until reloaded/i.test(message))
    return "Saved data changed or an earlier save is uncertain. No dose was saved. Keep your backup and reload before checking the exact vial.";
  if(/Inventory operation already pending/i.test(message))
    return "Another save is still pending. Nothing was saved. Keep this draft and check the recorded history before retrying.";
  if(/Quick Protocol dose requires explicit attribution|Invalid Quick Protocol dose intent/i.test(message))
    return "This compound is linked to a Quick Protocol. Reopen its Log dose action and review the protocol before saving. No dose was saved.";
  if(/Duplicate dose ID/i.test(message))
    return "This dose already has a saved record ID. Nothing was added. Check today's history to avoid a duplicate.";
  if(/Insufficient exact vial balance|Open migrated vial required|Unidentified physical vial|Incompatible physical kit|Vial formulation incompatible/i.test(message))
    return "The exact selected vial could not be verified for this entry. No dose was saved. Review the source vial and its preparation before retrying.";
  if(nexusBackedDoseStorageError(error))
    return "Device storage could not confirm this write. Nothing was confirmed saved. Export a backup and check browser storage.";
  return "This dose could not be verified or saved. Check the source and saved history before retrying. ("+message+")";
}
async function nexusCommitBackedPhysicalDose(entry,quickIntent){
  _nexusBackedPhysicalDoseFailure="";
  try{
    const intent=quickIntent==null?null:JSON.parse(JSON.stringify(quickIntent));
    if(intent!==null)entry=JSON.parse(JSON.stringify(entry));
    const plan=prior=>{
      const {name,builtin,dose}=entry;
      const record=prior[builtin?"peptides":"customPeptides"]?.[name],other=prior[builtin?"customPeptides":"peptides"]?.[name];
      const guarded=intent!==null||prior.quickPlans?.some(p=>p.compoundKey===name&&["planned","active","paused"].includes(p.status))||
        [record,other].some(r=>r?.status==="log_only"||r?.quickProtocolLogOnly===true||r?.doses?.some(d=>String(d.id)===String(dose.id)&&(d.quickPlanId!==undefined||d.quickPlanLocalDate!==undefined)))||
        dose.quickPlanId!==undefined||dose.quickPlanLocalDate!==undefined;
      return guarded?nexusPlanQuickAwareDose(prior,name,builtin,dose,false,intent,p=>intent?nexusPlanQuickPhysicalDose(p,entry):nexusPlanBackedPhysicalDose(p,entry)):nexusPlanBackedPhysicalDose(prior,entry);
    };
    if(_demoActive){
      nexusDemoQuickVerifyCurrent();const result=plan(state);
      nexusDemoQuickRemember(result.next);return result;
    }
    const writer=nexusWriter();
    // UI navigation, opened forms and filters can change transient state without
    // a durable write. Do not compare that working UI object byte-for-byte with
    // storage. The coordinator still performs exact CAS+lock+readback against
    // its own last verified snapshot, rejecting real cross-tab changes.
    const expected=writer.expected();
    if(typeof expected!=="string")throw Error("Verified saved state unavailable");
    const durable=JSON.parse(expected);
    const result=await writer.transaction(durable,plan);
    state=result.next;
    _nexusLastSavedSnapshot=writer.expected();
    if(typeof clearSaveWarningAfterVerifiedWrite==="function")clearSaveWarningAfterVerifiedWrite();
    return result;
  }catch(e){
    console.error("Nexus exclusive physical dose failed",e);
    _nexusBackedPhysicalDoseFailure=nexusBackedDoseFailureMessage(e);
    if(!_demoActive&&nexusBackedDoseStorageError(e))showSaveWarning();
    return null;
  }
}


/* Multi-source backed-dose Undo, exact source, all-or-nothing.
 * Validate every original source in a deep-cloned snapshot BEFORE restoring any.
 * The existing caller commits the result under the exclusive CAS/readback writer.
 */
function nexusPlanUndoMultiSourceBackedDose(snapshot,entry,quickValidated=false){
  const fail=m=>{throw Error(m)};
  const {name,doseId,nativeUnit,builtin}=entry;
  if(!name||doseId==null||!["mg","mcg"].includes(nativeUnit))fail("Valid exact dose and mass unit required");
  const next=JSON.parse(JSON.stringify(snapshot));
  const record=next[builtin?"peptides":"customPeptides"]?.[name];
  const index=record?.doses?.findIndex(d=>String(d.id)===String(doseId))??-1;
  if(index<0)fail("Original dose missing or already reversed");
  if(index!==record.doses.length-1)fail("Only the latest dose can be reversed");
  const old=record.doses[index];
  if(old.comboId!=null&&snapshot.nexusQuickComboSessions!==undefined&&nexusIsProtectedQuickComboDose(snapshot,old))fail("Combination member requires grouped correction");
  if(!quickValidated&&(old.quickPlanId!==undefined||old.quickPlanLocalDate!==undefined))fail("Quick Protocol correction requires attribution review");
  if(old.trackingMode!=="backed"||old.isBlendDose||old.fromPreparedId||
     !Array.isArray(old.allocations)||old.allocations.length<2)
    fail("Unsupported multi-source historical record");
  // This is an additive checkpoint on newly saved physical doses. An older
  // multi-source history cannot be reconstructed safely from kit totals.
  if(!old.allocations.every(a=>Number.isFinite(a.beforeRemainingMg)&&
       Number.isFinite(a.afterRemainingMg)&&["open","active","empty"].includes(a.afterStatus)))
    fail("Unsupported historic source: recovery checkpoints missing");
  if(!["SubQ","IM","Oral","Topical","Other"].includes(old.method))fail("Unsupported administration route");
  const expectedMg=nativeUnit==="mcg"?Number(old.dose)/1000:Number(old.dose);
  if(!Number.isFinite(expectedMg)||expectedMg<=0)fail("Invalid original dose mass");
  const seen=new Set(),restorations=[];
  let totalMg=0;
  for(const a of old.allocations){
    if(a.kitId==null||a.vialId==null)fail("Original exact source missing");
    const key=String(a.kitId)+":"+String(a.vialId);
    if(seen.has(key))fail("Duplicate physical source");
    seen.add(key);
    const massMg=nativeUnit==="mcg"?Number(a.amount)/1000:Number(a.amount);
    if(!Number.isFinite(massMg)||massMg<=0||Math.abs(massMg*100-Math.round(massMg*100))>0.00001)
      fail("Invalid original allocation precision");
    const kit=(next.supplies||[]).find(k=>String(k.id)===String(a.kitId));
    const vial=(kit?.vials||[]).find(v=>String(v.id)===String(a.vialId));
    if(!kit||kit.name!==name||kit.isBlend||!vial||
       !["open","active","empty"].includes(vial.status))fail("Original vial unavailable");
    const route=vial.intendedUse&&vial.intendedUse!=="undecided"?vial.intendedUse:
      (kit.preparationMethod||kit.administrationMethod||kit.route);
    if(!nexusPhysicalVialCompatible(route,old.method))fail("Original vial formulation changed");
    const before=Number(a.beforeRemainingMg),after=Number(a.afterRemainingMg);
    if(!Number.isFinite(before)||!Number.isFinite(after)||
       Math.abs(before-after-massMg)>0.000001||
       !Number.isFinite(vial.remainingMg)||Math.abs(vial.remainingMg-after)>0.000001||
       !["open","active","empty"].includes(a.afterStatus)||vial.status!==a.afterStatus)
      fail("Original source balance or state changed since dose; no reversal");
    const capacity=Number(vial.vialMg||kit.vialMg);
    if(!Number.isFinite(capacity)||capacity<=0||before>capacity+0.000001||before<0)
      fail("Vial restoration exceeds recorded capacity");
    restorations.push({kit,vial,before,after,massMg});
    totalMg+=massMg;
  }
  if(Math.abs(totalMg-expectedMg)>0.001)fail("Original allocations do not match dose");
  // All checks passed; only now mutate the clone. Any subsequent transaction
  // failure leaves the authoritative saved state and every vial unchanged.
  for(const x of restorations){
    x.vial.remainingMg=x.before;
    if(x.vial.status==="empty"&&x.before>0.01)x.vial.status="open";
  }
  record.doses.splice(index,1);
  (record.reschedules||[]).forEach(r=>{if(String(r.doseId)===String(old.id))r.doseId=null});
  next.nexusDoseAudit=next.nexusDoseAudit||[];
  next.nexusDoseAudit.push({id:String(doseId)+":undo-multi:"+String(next.nexusDoseAudit.length+1),
    doseId:old.id,compound:name,operation:"undo",sources:restorations.map(x=>({
      kitId:x.kit.id,vialId:x.vial.id,beforeMg:x.after,afterMg:x.before,
      restoredMg:x.massMg})),previousDose:JSON.parse(JSON.stringify(old))});
  return {next,operation:"undo",dose:null,sources:restorations.map(x=>({
    kitId:x.kit.id,vialId:x.vial.id,remainingMg:x.vial.remainingMg}))};
}

/* PR124 backed-dose correction boundary. Corrections are scoped to a recorded
 * exact physical source. Old prepared/blend/unknown-source histories fail closed.
 * No vial substitution or automatic historical source attribution is allowed.
 */
function nexusPlanBackedDoseChange(snapshot,entry,quickValidated=false){
  const fail=m=>{throw Error(m)};
  const next=JSON.parse(JSON.stringify(snapshot));
  const {name,doseId,operation,patch={},nativeUnit,builtin}=entry;
  if(!name||doseId==null||!["edit","undo"].includes(operation))fail("Backed dose correction required");
  if(!["mg","mcg"].includes(nativeUnit))fail("Verified mass unit required");
  const bucket=builtin?"peptides":"customPeptides";
  const record=next[bucket]?.[name];
  const index=record?.doses?.findIndex(d=>String(d.id)===String(doseId))??-1;
  if(index<0)fail("Original dose missing");
  const old=record.doses[index];
  if(old.comboId!=null&&snapshot.nexusQuickComboSessions!==undefined&&nexusIsProtectedQuickComboDose(snapshot,old))fail("Combination member requires grouped correction");
  if((!quickValidated&&(old.quickPlanId!==undefined||old.quickPlanLocalDate!==undefined))||patch.quickPlanId!==undefined||patch.quickPlanLocalDate!==undefined)fail("Quick Protocol correction requires attribution review");
  if(operation==="undo"&&Array.isArray(old.allocations)&&old.allocations.length>=2)
    return nexusPlanUndoMultiSourceBackedDose(snapshot,entry,quickValidated);
  if(old.trackingMode!=="backed"||old.isBlendDose||old.fromPreparedId||
     !Array.isArray(old.allocations)||old.allocations.length!==1)fail("Unsupported historic source: review manually");
  if(index!==record.doses.length-1)fail("Only the most recent dose can be corrected through this safety path");
  const original=old.allocations[0];
  if(original.kitId==null||original.vialId==null)fail("Original exact source missing");
  const originalAmount=Number(original.amount);
  const originalMg=nativeUnit==="mcg"?originalAmount/1000:originalAmount;
  if(!Number.isFinite(originalMg)||originalMg<=0)fail("Invalid original allocation");
  const kit=(next.supplies||[]).find(k=>String(k.id)===String(original.kitId));
  const vial=(kit?.vials||[]).find(v=>String(v.id)===String(original.vialId));
  if(!kit||kit.name!==name||kit.isBlend||!vial||!["open","active","empty"].includes(vial.status)||
     !Number.isFinite(vial.remainingMg))fail("Original vial unavailable; no correction");
  const matchedMethod=vial.intendedUse&&vial.intendedUse!=="undecided"?vial.intendedUse:
    (kit.preparationMethod||kit.administrationMethod||kit.route);
  if(!nexusPhysicalVialCompatible(matchedMethod,old.method))fail("Original vial formulation no longer matches the historical dose");
  const nextDose=operation==="undo"?null:{...old,...patch,id:old.id,
    allocations:old.allocations.map(a=>({...a}))};
  if(nextDose&&(nextDose.method!==old.method||nextDose.trackingMode!=="backed"||
     nextDose.fromPreparedId||nextDose.isBlendDose))fail("Dose source or method cannot change");
  const nextAmount=operation==="undo"?0:Number(nextDose.dose);
  const nextMg=operation==="undo"?0:nativeUnit==="mcg"?nextAmount/1000:nextAmount;
  if(!Number.isFinite(nextMg)||nextMg<0||(operation==="edit"&&nextMg<=0)||
     Math.abs(nextMg*100-Math.round(nextMg*100))>0.00001)fail("Invalid corrected mass");
  const delta=nextMg-originalMg;
  if(delta>vial.remainingMg+0.000001)fail("Insufficient original vial for correction");
  const restored=Math.round((vial.remainingMg-delta)*100)/100;
  if(restored<0||restored>Number(vial.vialMg||kit.vialMg||Infinity)+0.000001)
    fail("Correction exceeds original vial capacity");
  vial.remainingMg=restored;
  if(restored<=0.01){vial.remainingMg=0;vial.status="empty";}
  else if(vial.status==="empty")vial.status="open";
  if(operation==="undo"){
    record.doses.splice(index,1);
    (record.reschedules||[]).forEach(r=>{if(String(r.doseId)===String(old.id))r.doseId=null});
  }else{
    nextDose.allocations=[{...original,amount:nativeUnit==="mcg"?Math.round(nextMg*100000)/100:nextMg}];
    record.doses[index]=nextDose;
  }
  next.nexusDoseAudit=next.nexusDoseAudit||[];
  next.nexusDoseAudit.push({id:String(doseId)+":"+operation+":"+String(next.nexusDoseAudit.length+1),
    doseId:old.id,compound:name,operation,kitId:kit.id,vialId:vial.id,
    beforeMg:originalMg,afterMg:nextMg,previousDose:JSON.parse(JSON.stringify(old))});
  return {next,operation,dose:nextDose,source:{kitId:kit.id,vialId:vial.id,remainingMg:vial.remainingMg}};
}
// Intent is independent from the patch. Explicit original record and revision are
// compared inside the same lock; correction never moves attribution or time.
function nexusPlanQuickDoseCorrection(prior,entry,intent,backed){
  const fail=m=>{throw Error(m)};
  const {name,builtin,doseId,operation,patch={}}=entry;
  if(!intent||typeof intent!=="object"||Array.isArray(intent)||Object.keys(intent).some(k=>!["planId","expectedRevision","expectedDose"].includes(k))||
     !["edit","undo"].includes(operation)||typeof name!=="string"||builtin!==!!PEPTIDES[name]||
     typeof intent.planId!=="string"||!Number.isSafeInteger(intent.expectedRevision)||
     !patch||typeof patch!=="object"||Array.isArray(patch)||Object.keys(patch).some(k=>!["dose","notes"].includes(k))||
     (operation==="undo"&&Object.keys(patch).length)||("notes" in patch&&typeof patch.notes!=="string")||
     ("dose" in patch&&(!["number","string"].includes(typeof patch.dose)||!Number.isFinite(Number(patch.dose))||Number(patch.dose)<=0)))
    fail("Explicit Quick Protocol correction and original record required");
  const bucket=builtin?"peptides":"customPeptides",record=prior[bucket]?.[name];
  const old=record?.doses?.find(d=>String(d.id)===String(doseId));
  const plan=prior.quickPlans?.find(p=>p.id===intent.planId);
  if(!old||old.quickPlanId!==intent.planId||!plan||plan.status!=="active"||
     plan.compoundKey!==name||plan.revision!==intent.expectedRevision||
     JSON.stringify(old)!==JSON.stringify(intent.expectedDose))
    fail("Original dose or plan changed; reopen before correction");
  const raw=Number(prior.settings?.dayRolloverHour),rollover=raw>0&&raw<=12?raw:0;
  if(old.quickPlanLocalDate!==shiftedDayKey(new Date(),rollover))
    fail("Quick Protocol corrections currently require the original logical day");
  const catalogue=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(prior.peptides||{}),...Object.keys(prior.customPeptides||{})])];
  const before=NexusQuickPlans.tracking.attributed(prior,catalogue);
  const identity=JSON.stringify([bucket,name,String(doseId)]);
  if(before.filter(r=>r.id===identity).length!==1)fail("Original attribution cannot be verified");
  let result;
  if(backed){
    // Require the original physical checkpoint even for single-vial corrections.
    // Existing ordinary historical correction rules remain unchanged.
    if(old.trackingMode!=="backed"||!Array.isArray(old.allocations)||!old.allocations.length)fail("Exact original physical source required");
    const divisor=entry.nativeUnit==="mcg"?1000:entry.nativeUnit==="mg"?1:0;
    if(!divisor||entry.nativeUnit!==cfg(name).unit)fail("Verified original mass unit required");
    let total=0;const seen=new Set();
    for(const a of old.allocations){
      const key=String(a.kitId)+":"+String(a.vialId);
      if(seen.has(key))fail("Duplicate exact physical source");seen.add(key);
      const kits=(prior.supplies||[]).filter(k=>String(k.id)===String(a.kitId));
      const kit=kits.length===1?kits[0]:null;
      const vials=(kit?.vials||[]).filter(v=>String(v.id)===String(a.vialId));
      const vial=vials.length===1?vials[0]:null;
      const mass=Number(a.amount)/divisor,capacity=Number(vial?.vialMg||kit?.vialMg);
      if(!kit||kit.name!==name||!vial||!Number.isFinite(capacity)||capacity<=0||
         !Number.isFinite(a.beforeRemainingMg)||!Number.isFinite(a.afterRemainingMg)||
         !Number.isFinite(mass)||mass<=0||Math.abs(a.beforeRemainingMg-a.afterRemainingMg-mass)>0.000001||
         a.beforeRemainingMg>capacity+0.000001||a.afterRemainingMg<0||
         !Number.isFinite(vial.remainingMg)||Math.abs(vial.remainingMg-a.afterRemainingMg)>0.000001||
         !["open","active","empty"].includes(a.afterStatus)||vial.status!==a.afterStatus)
        fail("Original physical checkpoint changed or missing");
      total+=mass;
    }
    if(Math.abs(total-Number(old.dose)/divisor)>0.000001||!Number.isFinite(Number(old.dose)))fail("Original dose allocation mismatch");
    result=nexusPlanBackedDoseChange(prior,entry,true);
    for(const a of old.allocations){
      const k=nexusQuickComboExactKit(result.next,a.kitId),v=k.vials.find(x=>String(x.id)===String(a.vialId));
      const expected=a.beforeRemainingMg-(operation==="edit"?Number(result.dose.dose)/divisor:0);
      if(!Number.isFinite(v?.remainingMg)||Math.abs(v.remainingMg-expected)>0.000001)
        fail("Corrected exact physical balance cannot be reconciled");
    }
    // For a supported single-source edit, advance its checkpoint so subsequent
    // Undo verifies the edited debit against the same original vial.
    if(operation==="edit"){
      const a=result.dose.allocations[0],kit=result.next.supplies.find(k=>String(k.id)===String(a.kitId));
      const vial=kit.vials.find(v=>String(v.id)===String(a.vialId));
      a.afterRemainingMg=vial.remainingMg;a.afterStatus=vial.status;
    }
  }else{
    if(old.trackingMode!=="untracked"||old.allocations?.length||old.kitId!=null||old.fromPreparedId!=null||old.isBlendDose)
      fail("Original untracked record required");
    const next=JSON.parse(JSON.stringify(prior)),target=next[bucket][name];
    const index=target.doses.findIndex(d=>String(d.id)===String(doseId));
    const changed=operation==="undo"?null:{...target.doses[index],...patch};
    if(changed)target.doses[index]=changed;else target.doses.splice(index,1);
    next.nexusDoseAudit=next.nexusDoseAudit||[];
    next.nexusDoseAudit.push({id:String(doseId)+":quick-untracked:"+operation+":"+String(next.nexusDoseAudit.length+1),doseId:old.id,compound:name,operation,previousDose:JSON.parse(JSON.stringify(old))});
    result={next,operation,dose:changed};
  }
  const after=NexusQuickPlans.tracking.attributed(result.next,catalogue);
  const expected=operation==="undo"?before.filter(r=>r.id!==identity):before;
  if(JSON.stringify(after)!==JSON.stringify(expected)||JSON.stringify(result.next.quickPlans)!==JSON.stringify(prior.quickPlans)||
     (result.dose&&(result.dose.quickPlanId!==old.quickPlanId||result.dose.quickPlanLocalDate!==old.quickPlanLocalDate||result.dose.date!==old.date||result.dose.id!==old.id)))
    fail("Correction changed protocol attribution or history identity");
  return result;
}
async function nexusCommitQuickUntrackedDoseChange(entry,intent){
  try{
    const command=JSON.parse(JSON.stringify(entry)),captured=JSON.parse(JSON.stringify(intent));
    const plan=prior=>nexusPlanQuickDoseCorrection(prior,command,captured,false);
    if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
    const writer=nexusWriter(),expected=writer.expected();
    if(typeof expected!=="string")throw Error("Verified saved state unavailable");
    const result=await writer.transaction(JSON.parse(expected),plan);
    state=result.next;_nexusLastSavedSnapshot=writer.expected();return result;
  }catch(e){
    console.error("Nexus Quick Protocol untracked correction rejected",e);
    if(!_demoActive&&nexusBackedDoseStorageError(e))showSaveWarning();
    else if(typeof showErrorBanner==="function")showErrorBanner("Quick Protocol correction was not saved. Review the original record.");
    return null;
  }
}
async function nexusCommitBackedDoseChange(entry,quickIntent){
  try{
    const intent=quickIntent==null?null:JSON.parse(JSON.stringify(quickIntent));
    if(intent!==null)entry=JSON.parse(JSON.stringify(entry));
    const plan=prior=>intent!==null?nexusPlanQuickDoseCorrection(prior,entry,intent,true):nexusPlanBackedDoseChange(prior,entry);
    if(_demoActive){nexusDemoQuickVerifyCurrent();const result=plan(state);nexusDemoQuickRemember(result.next);return result;}
    const writer=nexusWriter();
    const expected=intent!==null?writer.expected():null;
    if(intent!==null&&typeof expected!=="string")throw Error("Verified saved state unavailable");
    const result=await writer.transaction(intent!==null?JSON.parse(expected):state,plan);
    state=result.next;_nexusLastSavedSnapshot=writer.expected();return result;
  }catch(e){
    console.error("Nexus exclusive backed dose correction rejected",e);
    if(!_demoActive&&(["QuotaExceededError","SecurityError","NotAllowedError"].includes(e?.name)||/Storage readback mismatch|Storage adapter required|quota|localStorage|storage write failed/i.test(String(e?.message||""))))showSaveWarning();
    else if(typeof showErrorBanner==="function")showErrorBanner("Correction was not saved. The exact original source or saved state could not be verified.");
    return null;
  }
}

function enterDemoMode(scenario) {
  if(_demoActive) return;
  _realState = JSON.parse(JSON.stringify(state)); // deep clone real state
  _demoActive = true;
  _nexusDemoQuickCheckpoint=null;
  state = buildDemoState(scenario||"weight_loss");
  // Demo Mode can be entered mid-session, well after the real boot-time migration already
  // ran and set inventoryModelVersion=2 on the PREVIOUS state object — but state here was
  // just replaced wholesale with a fresh object that never went through that. Without
  // this, every demo kit would sit unmigrated until something happened to write to it,
  // relying entirely on the legacy fallback branches for anything that reads it first
  // (which Stash's card render does, immediately). Migrating here is what keeps that
  // fallback path genuinely unnecessary rather than quietly load-bearing.
  migrateToInventoryV2();
  render();
}

function exitDemoMode() {
  if(!_demoActive) return;
  _demoActive = false;
  _nexusDemoQuickCheckpoint=null;
  state = _realState;
  _realState = null;
  render();
}

function buildDemoState(scenario) {
  const now = new Date();
  const daysAgo = n => new Date(now.getTime()-n*86400000).toISOString().slice(0,10);
  const uid2 = () => Math.floor(Math.random()*1e9)+1;
  const randBetween = (a,b) => Math.random()*(b-a)+a;

  // ── Demo helpers ──────────────────────────────────────────────────────────
  // Weekly compound: date only (calendar-day logic is fine)
  const mkDose = (name,daysBack,dose,site) => ({id:uid2(),date:daysAgo(daysBack)+"T08:00:00",dose:String(dose),site:site||"Abdomen",symptoms:[],notes:"",escalation:false});
  // Daily compound: include proper time so 24h datetime logic works correctly
  const mkDoseDaily = (name,daysBack,dose,site,hh=20) => ({id:uid2(),date:daysAgo(daysBack)+"T"+String(hh).padStart(2,"0")+":00:00",dose:String(dose),site:site||"Abdomen",symptoms:[],notes:"",escalation:false});
  const mkLog = (daysBack,mood,symptoms,compound,notes,symptomTags,compoundNotes) => ({
    id:uid2(), date:daysAgo(daysBack), mood:mood||3,
    symptoms:(symptoms||[]).map(s=>({name:s,intensity:2})),
    compound:compound||null,
    symptomTags:symptomTags||{},
    compoundNotes:compoundNotes||{},
    notes:notes||""
  });
  const mkWeight = (daysBack,lbs) => ({id:uid2(),date:daysAgo(daysBack),weight:lbs.toFixed(1),sourceType:"manual"});
  const mkMeasure = (daysBack,waist) => ({id:uid2(),date:daysAgo(daysBack),waist:waist.toFixed(1),hips:"",chest:"",sourceType:"manual"});
  const mkMacro = (daysBack,cal,p,c,f) => ({id:uid2(),date:daysAgo(daysBack)+"T12:00:00",calories:cal,protein:p,carbs:c,fat:f,sourceType:"aggregate_csv",importBatchId:"demo_batch_1"});
  const mkSupp = (daysBack,taken) => ({id:uid2(),date:daysAgo(daysBack),taken});
  const mkActivity = (daysBack,steps,activeCalories,restingHR,hrv,basalCalories) => ({
    id:uid2(), date:daysAgo(daysBack)+"T12:00:00",
    sourceType:"aggregate_csv", importBatchId:"demo_batch_1",
    ...(steps!=null&&{steps}), ...(activeCalories!=null&&{activeCalories}),
    ...(restingHR!=null&&{restingHR}), ...(hrv!=null&&{hrv}),
    ...(basalCalories!=null&&{basalCalories})
  });
  const mkWorkout = (daysBack,activity,durationMin,workoutCal,avgHR,maxHR,distKm,hh=8) => ({
    id:uid2(), date:daysAgo(daysBack)+"T"+String(hh).padStart(2,"0")+":00:00",
    sourceType:"workout_csv", importBatchId:"demo_batch_2",
    isWorkout:true, workoutType:activity,
    workoutStart:daysAgo(daysBack)+"T"+String(hh).padStart(2,"0")+":00:00",
    workoutEnd:daysAgo(daysBack)+"T"+String(hh+Math.floor(durationMin/60)).padStart(2,"0")+":"+String(durationMin%60).padStart(2,"0")+":00",
    durationMin, workoutActiveCalories:workoutCal, avgHR, maxHR,
    ...(distKm!=null&&{distanceKm:distKm})
  });

  // Shared base
  const base = defaultState();
  base.profile = {name:"Demo User",startDate:daysAgo(90),startWeight:"188",goalWeight:"165",height:"",age:"",gender:"",onboardingDone:true};
  base.settings = {...base.settings,weightUnit:"lbs",graceHours:3,supplements:["Magnesium Citrate","Psyllium Husk","Peppermint Oil (Enteric)","Betaine HCl","Vitamin C","Berberine HCl","L-Carnitine","Taurine"]};

  if(scenario==="weight_loss") {
    // 90 days of Retatrutide, titrated 0.5→1→1.5→2mg
    const retaDoses = [
      mkDose("Retatrutide",91,0.5,"Abdomen — upper L"),
      mkDose("Retatrutide",84,0.5,"Abdomen — lower R"),
      mkDose("Retatrutide",77,1.0,"Abdomen — upper R"),
      mkDose("Retatrutide",70,1.0,"Abdomen — lower L"),
      mkDose("Retatrutide",63,1.5,"Thigh — outer L"),
      mkDose("Retatrutide",56,1.5,"Abdomen — upper L"),
      mkDose("Retatrutide",49,1.5,"Abdomen — lower R"),
      mkDose("Retatrutide",42,2.0,"Abdomen — upper R"),
      mkDose("Retatrutide",35,2.0,"Abdomen — lower L"),
      mkDose("Retatrutide",28,2.0,"Thigh — outer R"),
      mkDose("Retatrutide",21,2.0,"Abdomen — upper L"),
      mkDose("Retatrutide",14,2.0,"Abdomen — lower R"),
      mkDose("Retatrutide",7,2.0,"Abdomen — upper R"),
    ];
    retaDoses[2].escalation=true; retaDoses[4].escalation=true; retaDoses[7].escalation=true;
    retaDoses[9].notes="Barely any nausea this time — smaller dinner the night before seemed to help.";
    base.peptides["Retatrutide"] = {doses:retaDoses,scheduleDays:7,status:"active"};

    // Weight logs: 188 → 174 over 90 days
    base.weightLogs = Array.from({length:18},(_, i)=>mkWeight(90-i*5, 188-i*0.78));

    // Measurements: waist shrinking
    base.measurementLogs = Array.from({length:6},(_,i)=>mkMeasure(90-i*15, 36.5-i*0.4));

    // Symptom logs — realistic GLP-1 pattern
    const symptomPatterns = [
      [88,4,["Nausea","Food noise quiet"]],[86,4,["Reduced appetite","Nausea"]],[85,3,["Constipation","Food noise quiet"]],
      [81,4,["Food noise quiet","Good energy"]],[80,3,["Constipation"]],[79,4,["Food noise quiet"]],
      [77,3,["Appetite return","Food noise return"]],[76,3,["Cravings"]],
      [74,4,["Nausea","Food noise quiet"]],[72,4,["Food noise quiet","Good mood"]],[71,3,["Constipation"]],
      [70,3,["Appetite return","Cravings","Food noise return"]],
      [67,5,["Food noise quiet","Good energy","Good mood"]],[65,4,["Food noise quiet"]],[64,4,["Reduced appetite"]],
      [63,3,["Appetite return","Food noise return"]],
      [60,4,["Food noise quiet","Good energy"]],[58,4,["Reduced appetite"]],[57,3,[]],
      [56,3,["Appetite return","Cravings"]],
      [53,4,["Food noise quiet","Good energy","Good mood"]],[52,4,["Reduced appetite"]],[51,5,["Food noise quiet"]],
      [50,3,["Appetite return","Food noise return"]],
      [47,5,["Good energy","Food noise quiet","Good mood"]],[46,4,["Reduced appetite"]],[45,4,[]],
      [44,3,["Appetite return"]],
      [41,4,["Food noise quiet","Good energy"]],[40,4,["Reduced appetite"]],[39,5,["Food noise quiet","Mental clarity"]],
      [38,3,["Food noise return","Cravings"]],
      [34,5,["Food noise quiet","Good energy","Good mood"]],[33,4,["Reduced appetite"]],[32,4,[]],
      [31,3,["Appetite return","Food noise return"]],
      [27,5,["Food noise quiet","Good energy","Good mood"]],[26,4,["Reduced appetite"]],[25,4,["Food noise quiet"]],
      [24,3,["Appetite return"]],
      [20,5,["Food noise quiet","Good mood"]],[19,5,["Reduced appetite"]],[18,5,["Food noise quiet","Good energy"]],
      [17,3,["Food noise return"]],
      [13,5,["Food noise quiet","Good energy","Good mood"]],[12,4,["Reduced appetite"]],[11,5,[]],
      [10,3,["Appetite return","Cravings"]],
      [6,5,["Food noise quiet","Good energy"]],[5,4,["Reduced appetite"]],[4,5,["Food noise quiet","Mental clarity"]],
      [3,4,["Appetite return","Food noise return"]],[2,5,["Food noise quiet","Good energy","Good mood"]],[1,5,["Reduced appetite"]],
    ];
    base.dailyLogs = symptomPatterns.map(([d,m,s])=>mkLog(d,m,s,null,"",
      // symptomTags: link symptoms to compounds
      Object.fromEntries(s.map(sym=>[sym,
        /food noise|appetite|cravings|nausea|constipat|satiety|bloat/i.test(sym)?["Retatrutide"]:
        /skin|glow|redness|injection site/i.test(sym)?["GHK-Cu"]:["Not sure"]
      ])),
      // compound-specific notes on some days
      d%7===0?{"Retatrutide":"Dose day — took at 8am. Mild nausea for 1h after."}:{}
    ));
    // Activity logs — 45 days of aggregate CSV data
    base.activityLogs = Array.from({length:45},(_,i)=>mkActivity(
      44-i,
      Math.round(randBetween(5000,14000)),     // steps
      Math.round(randBetween(250,600)),         // activeCalories
      Math.round(randBetween(52,68)),           // restingHR
      Math.round(randBetween(28,62)),           // HRV ms
      Math.round(randBetween(1600,1900))        // basalCalories
    ));
    // Workout sessions — 12 cycling sessions
    const workouts=[...base.activityLogs];
    base.activityLogs.push(...Array.from({length:12},(_,i)=>mkWorkout(i*3+1,"Cycling",45,380,142,171,18,7)));

    // Macros: improving protein over time
    base.macroLogs = Array.from({length:30},(_,i)=>mkMacro(30-i, Math.round(randBetween(1400,1800)), Math.round(randBetween(100+i*1.5,130+i*1.5)), Math.round(randBetween(100,160)), Math.round(randBetween(45,75))));

    // Supplement logs
    base.supplementLogs = Array.from({length:25},(_,i)=>mkSupp(25-i,["Magnesium Citrate","Psyllium Husk"].concat(i%3===0?["Betaine HCl"]:[])));

    // Stash
    base.supplies = [
      {id:uid2(),name:"Retatrutide",vialMg:30,bacMl:3,totalVials:10,openedVials:3,emptyVials:0,scheduleDays:7,expiryDays:30,reconDate:daysAgo(10),activeKit:true,storageLocation:"fridge",cost:"277",currency:"CAD"},
      {id:uid2(),name:"GHK-Cu",vialMg:5,bacMl:2,totalVials:5,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(7),activeKit:true,storageLocation:"fridge",cost:"85",currency:"CAD"},
    ];
    base.equipmentItems = [
      {id:uid2(),type:"BAC Water",brand:"Bacteriostatic Water USP",unitLabel:"bottle",unitSize:30,unitOfMeasure:"mL",storageLocation:"fridge",notes:"",
        units:[{id:uid2(),status:"active",openedDate:daysAgo(10),emptiedDate:null,consumed:12}],
        usageLog:[{id:uid2(),date:daysAgo(10),amount:4},{id:uid2(),date:daysAgo(6),amount:4},{id:uid2(),date:daysAgo(2),amount:4}]},
    ];

    // Plans + Protocols
    base.plans={goals:[{id:uid2(),name:"Lose 25 lbs",category:"Weight Loss",status:"active",compounds:["Retatrutide"],metrics:"Weekly weight, waist, food noise",targetDate:daysAgo(-60)}],research:[{id:uid2(),compound:"Cagrilintide",status:"considering",reason:"Dual GLP-1/amylin may enhance weight loss",goal:"Lose 25 lbs"},{id:uid2(),compound:"GHK-Cu",status:"researching",reason:"Skin quality alongside Retatrutide"}],shopping:[{id:uid2(),item:"BAC water 30mL",category:"supply",status:"needed",qty:"3"},{id:uid2(),item:"Insulin syringes 31G",category:"equipment",status:"ordered",qty:"100"},{id:uid2(),item:"Cagrilintide 10mg",category:"compound",status:"needed"}]};
    base.protocols=[
      {id:uid2(),name:"Weight Loss — Retatrutide",goal:"Lose 25 lbs",status:"active",startDate:daysAgo(90),notes:"Weekly SubQ, titrating up.",schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]},compounds:[{name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:true,phases:[{type:"dose",durationWeeks:4,dose:"0.5"},{type:"dose",durationWeeks:4,dose:"1"},{type:"dose",durationWeeks:4,dose:"1.5"},{type:"dose",durationWeeks:16,dose:"2"}]}]},
      {id:uid2(),name:"GHK-Cu Skin Add-on",goal:"Skin quality support",status:"active",startDate:daysAgo(14),notes:"Daily SubQ, evening injection.",schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["20:00"]},compounds:[{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"1"}]}]}
    ];
    // GHK-Cu daily doses — using mkDoseDaily for proper timestamps
    base.peptides["GHK-Cu"]={doses:Array.from({length:14},(_,i)=>mkDoseDaily("GHK-Cu",13-i,1,"Abdomen",20)),scheduleDays:1,status:"active"};

  } else if(scenario==="recovery") {
    base.peptides["BPC-157"]={doses:Array.from({length:28},(_,i)=>mkDoseDaily("BPC-157",27-i,500,"Abdomen — near ankle",8)),scheduleDays:1,status:"active"};
    base.peptides["TB-500"]={doses:Array.from({length:4},(_,i)=>mkDose("TB-500",21-i*7,2,"Thigh")),scheduleDays:7,status:"active"};
    base.peptides["GHK-Cu"]={doses:Array.from({length:20},(_,i)=>mkDoseDaily("GHK-Cu",19-i,1,"Abdomen",20)),scheduleDays:1,status:"active"};
    base.peptides["BPC-157"].doses[5].notes="Slight redness at injection site, gone by next morning.";
    base.peptides["GHK-Cu"].doses[12].notes="Noticed some mild darkening of the skin around the injection site — keeping an eye on it.";
    base.dailyLogs=Array.from({length:28},(_,i)=>{
      const d=28-i;
      const s=d>20?["Pain","Swelling","Fatigue"]:d>10?["Reduced pain","Fatigue"]:["Reduced pain","Improved mobility","Good energy"];
      const tags=Object.fromEntries(s.map(sym=>[sym,
        /pain|mobil|swell/i.test(sym)?["BPC-157","TB-500"]:
        /fatigue|energy/i.test(sym)?["Not sure"]:["BPC-157"]
      ]));
      const compoundNotes = d===9 ? {"GHK-Cu":"Site looks a little discolored today — same spot as last week. Will rotate more."} : {};
      return mkLog(27-i,Math.min(5,2+Math.floor(d/7)),s,null,"",tags,compoundNotes);
    });
    base.weightLogs=Array.from({length:14},(_,i)=>mkWeight(28-i*2,175+randBetween(-0.5,0.5)));
    base.supplementLogs=Array.from({length:20},(_,i)=>mkSupp(19-i,["Vitamin C","L-Carnitine"]));
    base.activityLogs=Array.from({length:28},(_,i)=>mkActivity(27-i,Math.round(randBetween(3000,8000)),Math.round(randBetween(150,350)),Math.round(randBetween(58,72)),Math.round(randBetween(22,48)),Math.round(randBetween(1500,1800))));
    base.plans={goals:[{id:uid2(),name:"Heal left ankle",category:"Recovery / Injury",status:"active",compounds:["BPC-157","TB-500","GHK-Cu"],metrics:"Pain (1-10), swelling, range of motion"}],research:[{id:uid2(),compound:"PEG-MGF",status:"researching",reason:"Accelerate tendon repair after BPC-157/TB-500",goal:"Heal left ankle"}],shopping:[{id:uid2(),item:"BPC-157 5mg",category:"compound",status:"ordered"},{id:uid2(),item:"TB-500 10mg",category:"compound",status:"received"}]};
    base.protocols=[{id:uid2(),name:"Ankle Recovery Stack",goal:"Heal left ankle",status:"active",startDate:daysAgo(28),schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]},compounds:[{name:"BPC-157",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.5"}]},{name:"TB-500",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"2"}]},{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"1"}]}]}];
    base.supplies=[
      {id:uid2(),name:"BPC-157",vialMg:5,bacMl:2,totalVials:4,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(5),activeKit:true,storageLocation:"fridge",cost:"120",currency:"CAD"},
      {id:uid2(),name:"TB-500",vialMg:10,bacMl:2,totalVials:2,openedVials:1,emptyVials:0,scheduleDays:7,expiryDays:30,reconDate:daysAgo(18),activeKit:true,storageLocation:"fridge",cost:"95",currency:"CAD"},
      {id:uid2(),name:"GHK-Cu",vialMg:5,bacMl:2,totalVials:3,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(8),activeKit:true,storageLocation:"fridge",cost:"70",currency:"CAD"},
    ];
    base.equipmentItems = [
      {id:uid2(),type:"BAC Water",brand:"Hospira Bacteriostatic",unitLabel:"bottle",unitSize:30,unitOfMeasure:"mL",storageLocation:"fridge",notes:"",
        units:[{id:uid2(),status:"active",openedDate:daysAgo(24),emptiedDate:null,consumed:24},{id:uid2(),status:"sealed",openedDate:null,emptiedDate:null,consumed:0}],
        usageLog:[{id:uid2(),date:daysAgo(24),amount:8},{id:uid2(),date:daysAgo(16),amount:8},{id:uid2(),date:daysAgo(8),amount:8}]},
    ];

  } else if(scenario==="longevity") {
    base.peptides["Epithalon"]={doses:Array.from({length:10},(_,i)=>mkDoseDaily("Epithalon",9-i,5,"Abdomen",7)),scheduleDays:1,status:"active"};
    base.peptides["Epithalon"].doses[3].notes="Clearer head by mid-morning than usual.";
    base.peptides["MOTS-c"]={doses:Array.from({length:6},(_,i)=>mkDoseDaily("MOTS-c",11-i*2,5,"Abdomen",7)),scheduleDays:2,status:"active"};
    base.peptides["Glutathione"]={doses:Array.from({length:10},(_,i)=>mkDoseDaily("Glutathione",9-i,600,"Abdomen",8)),scheduleDays:1,status:"active"};
    base.peptides["Selank"]={doses:Array.from({length:14},(_,i)=>mkDoseDaily("Selank",13-i,300,"Intranasal",21)),scheduleDays:1,status:"active"};
    base.dailyLogs=Array.from({length:14},(_,i)=>{
      const s=["Good energy","Mental clarity","Improved sleep","Good mood","Reduced anxiety"];
      const tags={"Good energy":["MOTS-c","Epithalon"],"Mental clarity":["Selank"],"Improved sleep":["Epithalon"],"Good mood":["Selank"],"Reduced anxiety":["Selank"]};
      return mkLog(13-i,4+Math.floor(i/7),s,null,"",tags,i%7===0?{"Epithalon":"AM injection, felt energized by afternoon."}:{});
    });
    base.weightLogs=Array.from({length:10},(_,i)=>mkWeight(20-i*2,162+randBetween(-0.5,0.5)));
    base.activityLogs=[
      ...Array.from({length:14},(_,i)=>mkActivity(13-i,Math.round(randBetween(7000,14000)),Math.round(randBetween(400,700)),Math.round(randBetween(48,58)),Math.round(randBetween(45,78)),Math.round(randBetween(1700,2000)))),
      ...Array.from({length:6},(_,i)=>mkWorkout(i*2+1,i%2===0?"Running":"Strength Training",i%2===0?35:50,i%2===0?320:280,i%2===0?151:138,i%2===0?178:162,i%2===0?5.2:null,7)),
    ];
    base.plans={goals:[{id:uid2(),name:"Longevity optimization",category:"Longevity",status:"active",compounds:["Epithalon","MOTS-c","Glutathione","Selank"],metrics:"Energy, sleep, cognitive sharpness, biological age markers"}],research:[{id:uid2(),compound:"SS-31",status:"researching",reason:"Mitochondrial support to complement MOTS-c",goal:"Longevity optimization"},{id:uid2(),compound:"Dihexa",status:"considering",reason:"Cognitive enhancement alongside Selank"}],shopping:[{id:uid2(),item:"Epithalon 50mg",category:"compound",status:"needed"},{id:uid2(),item:"NAD+ 500mg",category:"compound",status:"ordered"}]};
    base.protocols=[{id:uid2(),name:"Longevity Foundation",goal:"Longevity optimization",status:"active",startDate:daysAgo(14),schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["07:00"]},compounds:[{name:"Epithalon",route:"SubQ",unit:"mg",multiPhase:true,phases:[{type:"dose",durationWeeks:2,dose:"5"},{type:"rest",durationWeeks:12,dose:""}]},{name:"MOTS-c",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"5"}]},{name:"Glutathione",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"600"}]},{name:"Selank",route:"Nasal",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.3"}]}]}];
    base.supplies=[
      {id:uid2(),name:"Epithalon",vialMg:10,bacMl:2,totalVials:5,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(5),activeKit:true,storageLocation:"fridge",cost:"95",currency:"CAD"},
      {id:uid2(),name:"MOTS-c",vialMg:10,bacMl:1,totalVials:3,openedVials:1,emptyVials:0,scheduleDays:2,expiryDays:30,reconDate:daysAgo(8),activeKit:true,storageLocation:"fridge",cost:"180",currency:"CAD"},
      {id:uid2(),name:"Glutathione",vialMg:600,bacMl:3,totalVials:10,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(3),activeKit:true,storageLocation:"fridge",cost:"65",currency:"CAD"},
      {id:uid2(),name:"MOTS-c",vialMg:10,bacMl:1,totalVials:2,openedVials:0,emptyVials:0,scheduleDays:2,expiryDays:30,reconDate:null,activeKit:false,storageLocation:"freezer",cost:"180",currency:"CAD"},
    ];
    base.supplementLogs=Array.from({length:14},(_,i)=>mkSupp(13-i,["Magnesium Glycinate","Vitamin C","Taurine"].concat(i%2===0?["L-Carnitine"]:[])));

  } else if(scenario==="multivial") {
    base.peptides["Placenta"]={doses:Array.from({length:4},(_,i)=>mkDoseDaily("Placenta",6-i*1.5|0,60,"Thigh",9)),scheduleDays:1,status:"active"};
    base.peptides["GHK-Cu"]={doses:Array.from({length:10},(_,i)=>mkDoseDaily("GHK-Cu",9-i,2,"Abdomen",8)),scheduleDays:1,status:"active"};
    base.dailyLogs=Array.from({length:10},(_,i)=>mkLog(9-i,3+Math.floor(i/5),i%4===0?["Stable energy"]:[],null,"",{},{}));
    base.weightLogs=Array.from({length:6},(_,i)=>mkWeight(9-i*2,180+randBetween(-0.5,0.5)));
    // Placenta kit intentionally has TWO reconstitutions on record (reconHistory) — a
    // finished Vial 1 with real prior usage and an active Vial 2 — so this scenario
    // exercises the legacy-vial migration/backfill path, not just a freshly-created kit.
    const placentaKitId = uid2(), bpcKitId = uid2(), bpcBackupKitId = uid2(), ghkKitId = uid2();
    // BPC-157's active vial is deliberately drawn down close to empty by REAL, kit-tagged
    // dose history (not a standalone legacyUsedMg value) — so kit-level and vial-level
    // totals agree with each other the same way they would from genuine usage, and
    // Log Dose naturally shows the "not enough in current vial" split-vial panel against
    // the sealed backup below.
    base.peptides["BPC-157"]={doses:Array.from({length:9},(_,i)=>({...mkDoseDaily("BPC-157",9-i,500,"Abdomen",8),kitId:bpcKitId})),scheduleDays:1,status:"active"};
    base.protocols=[{id:uid2(),name:"Recovery + Support Stack",goal:"General recovery",status:"active",startDate:daysAgo(10),schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["09:00"]},compounds:[{name:"Placenta",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"60"}]},{name:"BPC-157",route:"SubQ",unit:"mcg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"500"}]},{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"2"}]}]}];
    base.supplies=[
      {id:placentaKitId,name:"Placenta",vialMg:600,bacMl:5,totalVials:5,openedVials:2,emptyVials:1,scheduleDays:1,expiryDays:30,reconDate:daysAgo(1),activeKit:true,storageLocation:"fridge",cost:"166",currency:"CAD",
        reconHistory:[{id:uid2(),date:daysAgo(6),notes:"Deer"},{id:uid2(),date:daysAgo(1),notes:"Deer"}]},
      {id:bpcKitId,name:"BPC-157",vialMg:5,bacMl:5,totalVials:1,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(9),activeKit:true,storageLocation:"fridge",cost:"137",currency:"CAD"},
      {id:bpcBackupKitId,name:"BPC-157",vialMg:5,bacMl:5,totalVials:1,openedVials:0,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:null,activeKit:false,storageLocation:"freezer",cost:"137",currency:"CAD"},
      {id:ghkKitId,name:"GHK-Cu",vialMg:50,bacMl:3,totalVials:4,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:30,reconDate:daysAgo(9),activeKit:true,storageLocation:"fridge",cost:"82",currency:"CAD"},
    ];
    // A prepared MIXED syringe (BPC-157 + GHK-Cu) sitting ready to administer —
    // showcases the multi-compound prepared-syringe feature directly in the demo. Draws
    // the last ~200mcg out of BPC-157's active vial (4.5mg already used by real doses
    // above, vial holds 5mg), leaving it correctly near-empty.
    base.preparedDoses=[{
      id:uid2(), status:"prepared", count:1, remainingCount:1, createdAt:new Date(now.getTime()-90*60000).toISOString(),
      components:[
        {compoundName:"BPC-157", amount:500, unit:"mcg", allocations:[{kitId:bpcKitId, amount:500}]},
        {compoundName:"GHK-Cu", amount:2, unit:"mg", allocations:[{kitId:ghkKitId, amount:2}]},
      ],
    }];

  } else if(scenario==="newstart") {
    base.profile = {...base.profile, startDate:daysAgo(1), startWeight:"188", goalWeight:"165"};
    base.peptides["Retatrutide"]={doses:[mkDose("Retatrutide",0,0.5,"Abdomen")],scheduleDays:7,status:"active"};
    base.dailyLogs=[mkLog(0,3,[],null,"First dose today — feeling good so far, a little nervous.",{},{})];
    base.weightLogs=[mkWeight(0,188)];
    base.protocols=[{id:uid2(),name:"Getting Started",goal:"Weight management",status:"active",startDate:daysAgo(0),schedule:{type:"Weekly",days:[new Date().getDay()],dosesPerDay:1,times:["09:00"]},compounds:[{name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:4,dose:"0.5"}]}]}];
    base.supplies=[{id:uid2(),name:"Retatrutide",vialMg:30,bacMl:2,totalVials:1,openedVials:1,emptyVials:0,scheduleDays:7,expiryDays:30,reconDate:daysAgo(0),activeKit:true,storageLocation:"fridge",cost:"277",currency:"CAD"}];
  } else if(scenario==="phase_transitions") {
    // Built specifically to showcase the phase-transition reminder system and the
    // tappable phase roadmap — three compounds positioned at exactly the three reminder
    // states (3 days out / tomorrow / today), plus a paused protocol to show the
    // frozen-timeline behavior and Resume.
    base.peptides["MOTS-c"]={doses:Array.from({length:6},(_,i)=>mkDoseDaily("MOTS-c",25-i*4,3,"Abdomen",8)),scheduleDays:4,status:"active"};
    base.peptides["BPC-157"]={doses:Array.from({length:10},(_,i)=>mkDoseDaily("BPC-157",27-i,0.5,"Abdomen",8)),scheduleDays:1,status:"active"};
    base.peptides["GHK-Cu"]={doses:Array.from({length:5},(_,i)=>mkDoseDaily("GHK-Cu",28-i*7,2,"Abdomen",8)),scheduleDays:7,status:"active"};
    base.peptides["Placenta"]={doses:Array.from({length:8},(_,i)=>mkDoseDaily("Placenta",20-i*2,60,"Thigh",9)),scheduleDays:2,status:"active"};
    base.dailyLogs=Array.from({length:10},(_,i)=>mkLog(9-i,3,[],null,"",{},{}));
    base.weightLogs=Array.from({length:4},(_,i)=>mkWeight(9-i*3,180+randBetween(-0.5,0.5)));
    base.protocols=[
      // MOTS-c: 3mg -> 5mg dose change, 3 days out (Upcoming reminder)
      {id:uid2(),name:"Performance",goal:"Performance",status:"in_progress",startDate:daysAgo(25),
        schedule:{type:"3x/Week",days:[1,3,5],dosesPerDay:1,times:["08:00"]},
        compounds:[{name:"MOTS-c",route:"SubQ",unit:"mg",multiPhase:true,phases:[
          {type:"dose",durationWeeks:4,dose:"3"},{type:"dose",durationWeeks:4,dose:"5"},{type:"rest",durationWeeks:2,dose:""},
        ]}]},
      // BPC-157: active dosing -> rest, tomorrow
      {id:uid2(),name:"Recovery / Injury",goal:"Recovery / Injury",status:"in_progress",startDate:daysAgo(27),
        schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]},
        compounds:[{name:"BPC-157",route:"SubQ",unit:"mg",multiPhase:true,phases:[
          {type:"dose",durationWeeks:4,dose:"0.5"},{type:"rest",durationWeeks:2,dose:""},{type:"dose",durationWeeks:4,dose:"0.5"},
        ]}]},
      // GHK-Cu: rest -> active dosing resumes, TODAY
      {id:uid2(),name:"Good ass skin",goal:"Skin & Hair",status:"in_progress",startDate:daysAgo(28),
        schedule:{type:"Weekly",days:[new Date().getDay()],dosesPerDay:1,times:["08:00"]},
        compounds:[{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:true,phases:[
          {type:"dose",durationWeeks:2,dose:"2"},{type:"rest",durationWeeks:2,dose:""},{type:"dose",durationWeeks:2,dose:"2"},
        ]}]},
      // Placenta: paused mid-phase 10 days ago — demonstrates the frozen timeline + Resume
      {id:uid2(),name:"Wellness",goal:"General wellness",status:"paused",startDate:daysAgo(20),
        pausedAt:daysAgo(10)+"T09:00",pauseDaysAccumulated:0,
        schedule:{type:"Every Other Day",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["09:00"]},
        compounds:[{name:"Placenta",route:"SubQ",unit:"mg",multiPhase:true,phases:[
          {type:"dose",durationWeeks:6,dose:"60"},{type:"rest",durationWeeks:4,dose:""},
        ]}]},
    ];
    base.supplies=[
      {id:uid2(),name:"MOTS-c",vialMg:10,bacMl:2,totalVials:5,openedVials:1,emptyVials:0,scheduleDays:4,expiryDays:60,reconDate:daysAgo(25),activeKit:true,storageLocation:"fridge",cost:"87",currency:"CAD"},
      {id:uid2(),name:"BPC-157",vialMg:5,bacMl:5,totalVials:5,openedVials:1,emptyVials:0,scheduleDays:1,expiryDays:60,reconDate:daysAgo(9),activeKit:true,storageLocation:"fridge",cost:"137",currency:"CAD"},
      {id:uid2(),name:"GHK-Cu",vialMg:50,bacMl:3,totalVials:4,openedVials:1,emptyVials:0,scheduleDays:7,expiryDays:60,reconDate:daysAgo(9),activeKit:true,storageLocation:"fridge",cost:"82",currency:"CAD"},
      {id:uid2(),name:"Placenta",vialMg:600,bacMl:5,totalVials:5,openedVials:1,emptyVials:0,scheduleDays:2,expiryDays:60,reconDate:daysAgo(9),activeKit:true,storageLocation:"fridge",cost:"166",currency:"CAD"},
    ];
  }

  return base;
}

function demoPickerModal() {
  const m = openModal(`
    <div style="display:flex;justify-content:space-between;margin-bottom:14px"><span class="mono" style="font-size:12px;color:#F9C87D;letter-spacing:1px">🧪 DEVELOPER DEMO MODE</span><button id="x" style="color:var(--t4);font-size:18px">✕</button></div>
    <div style="font-size:12px;color:var(--t3);margin-bottom:16px;line-height:1.6">Loads sample data in memory only. Your real data is never affected. A banner will show while demo is active.</div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
      <button class="demo-scenario" data-s="weight_loss" style="padding:12px;border-radius:10px;background:#7DF9C015;border:1px solid #7DF9C033;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">📉 Weight Loss Journey</div><div style="font-size:11px;color:var(--t4)">90 days Retatrutide, titrated 0.5→2mg, full symptom + weight logs</div></button>
      <button class="demo-scenario" data-s="recovery" style="padding:12px;border-radius:10px;background:#8AB4FF15;border:1px solid #8AB4FF33;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">🦴 Injury Recovery</div><div style="font-size:11px;color:var(--t4)">BPC-157 + TB-500 + GHK-Cu, ankle recovery protocol</div></button>
      <button class="demo-scenario" data-s="longevity" style="padding:12px;border-radius:10px;background:#A78BFA15;border:1px solid #A78BFA33;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">🧬 Longevity Stack</div><div style="font-size:11px;color:var(--t4)">Epithalon + MOTS-c + Glutathione + Selank</div></button>
      <button class="demo-scenario" data-s="multivial" style="padding:12px;border-radius:10px;background:#F9C87D15;border:1px solid #F9C87D33;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">🧪 Multi-Vial & Mixed Syringe</div><div style="font-size:11px;color:var(--t4)">Split-vial dosing, vial history, and a prepared mixed syringe ready to administer</div></button>
      <button class="demo-scenario" data-s="newstart" style="padding:12px;border-radius:10px;background:#8AB4FF15;border:1px solid #8AB4FF33;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">🌱 Brand New User</div><div style="font-size:11px;color:var(--t4)">Day 1 — one dose logged, mostly empty states</div></button>
      <button class="demo-scenario" data-s="phase_transitions" style="padding:12px;border-radius:10px;background:#7DF9C015;border:1px solid #7DF9C033;color:var(--t1);text-align:left"><div style="font-weight:600;margin-bottom:2px">📅 Phase Transitions & Reminders</div><div style="font-size:11px;color:var(--t4)">4 protocols positioned at every transition state: 3 days out, tomorrow, today, and paused</div></button>
    </div>
    ${isDemoMode()?`<button id="exit-demo" style="width:100%;padding:10px;border-radius:10px;background:#ff4d4d18;border:1px solid #ff4d4d44;color:#ff4d4d;font-weight:600">Exit Demo Mode — Restore Real Data</button>`:""}
  `,"#F9C87D");
  m.querySelectorAll(".cal-edit-recorded-dose").forEach(button=>button.addEventListener("click",()=>{
    const name=button.dataset.name, id=Number(button.dataset.id);
    const record=(allPeptides()[name]?.doses||[]).find(d=>Number(d.id)===id);
    if(!record) { alert("This log could not be found. Please refresh and try again."); return; }
    closeModal();
    doseModal(name,record);
  }));
  m.querySelector("#x").onclick=closeModal;
  m.querySelectorAll(".demo-scenario").forEach(b=>b.onclick=()=>{closeModal();enterDemoMode(b.dataset.s);});
  const ex=m.querySelector("#exit-demo"); if(ex) ex.onclick=()=>{closeModal();exitDemoMode();};
}

// ─── Config ─────────────────────────────────────────────────────────────────
const PHASES_RETA = [
  { id:"activation", label:"Activation", shortLabel:"Activation", range:[0,0.5], color:"#6B9FD4",
    desc:"Absorbing into circulation. Most feel little yet.",
    happening:"The injection is being absorbed from subcutaneous tissue into your bloodstream. Drug plasma levels are very low — GLP-1, GIP, and glucagon receptors are not yet meaningfully engaged.",
    sideEffects:["Mild injection-site redness or swelling","Brief local itching (common)","Occasionally a small bleb that resolves in minutes"],
    watchFor:["Unusual swelling or hardness at the site after 24h (see Red Flags guide)","Any sign of allergic reaction — rare but worth knowing"] },
  { id:"rising", label:"Taking Effect", shortLabel:"Rising", range:[0.5,3], color:"#7DF9C0",
    desc:"Levels rising toward peak. Receptor pathways engaging.",
    happening:"Plasma concentration is climbing. GLP-1 receptors slow gastric emptying and signal satiety. GIP receptors enhance insulin release and complement appetite suppression. Glucagon receptors begin raising energy expenditure. This is the window where most GI side effects hit — your gut is adapting to slowed motility.",
    sideEffects:["Nausea (most common here, especially early cycles)","Fatigue / energy dip","Sulfur burps","Constipation beginning","Reflux or heartburn","Early satiety — full after small amounts"],
    watchFor:["Eat smaller, blander meals — this is the most important mitigation","Don't skip meals entirely — protein intake still matters for muscle preservation","Hydrate and fibre up; electrolytes help GI symptoms","Log nausea intensity now — it tells you how fast to titrate"] },
  { id:"peak", label:"Peak Effect", shortLabel:"Peak", range:[3,4.5], color:"#C8FF9C",
    desc:"Maximum estimated plasma activity. Strongest appetite suppression.",
    happening:"All three receptor pathways are fully engaged at estimated peak concentration. Appetite suppression and food-noise quieting are at their strongest. The glucagon component also drives measurable energy expenditure — this is the window where metabolic rate is most elevated above baseline.",
    sideEffects:["Nausea may persist but often plateaus","Constipation most likely here","Reflux","Possible mild elevated resting heart rate (glucagon effect)","Extreme early satiety — very easy to undereat"],
    watchFor:["Do not undereat — low intake + strong suppression risks protein deficit and muscle loss","Log your food noise level now — this is your comparison baseline for trough","If heart rate feels elevated, log it and mention to clinician","Good window for a weight and measurement check — levels are stable"] },
  { id:"cruise", label:"Cruise Phase", shortLabel:"Cruise", range:[4.5,5.5], color:"#F9C87D",
    desc:"Above therapeutic threshold. Effects maintained.",
    happening:"Concentration is above the estimated therapeutic threshold but declining from peak. Most people report this as the most comfortable window — appetite is controlled, GI symptoms have usually settled, energy is stable. The drug is doing sustained work here.",
    sideEffects:["GI effects typically improving or resolved","Stable energy for most","Appetite well-controlled but less extreme than peak"],
    watchFor:["Good window for consistent weigh-ins — stable drug levels mean weight swings reflect biology not drug fluctuation","Great time for a longer workout — body feels most regulated here","Log food noise level for trough comparison"] },
  { id:"winding_down", label:"Winding Down", shortLabel:"Winding Down", range:[5.5,6.5], color:"#FFB84D",
    desc:"Levels declining noticeably. Watch for appetite return.",
    happening:"Plasma levels are falling more steeply. Receptor engagement is decreasing. For people with high receptor sensitivity, early trough signals may appear here. The glucagon component wears off first (shortest PD duration), meaning energy expenditure normalisation often precedes appetite return.",
    sideEffects:["Appetite beginning to return","Food noise may increase","Possible mild energy dip as glucagon activity reduces","Cravings may appear"],
    watchFor:["Log appetite return intensity in your daily check-in — this data directly feeds Trough Analysis","If hunger returns strongly this early, document it — may support a shorter interval discussion with your clinician","Prepare next dose supplies now"] },
  { id:"wear_off", label:"Wear Off Window", shortLabel:"Wear Off", range:[6.5,999], color:"#FF7C7C",
    desc:"Approaching trough. Appetite and food noise likely returning.",
    happening:"At or approaching estimated trough concentration. Receptor engagement is minimal. The body's own hunger and satiety regulation reasserts itself. Food noise, appetite, and cravings typically return. This is the window the Trough Analysis tracks when you log return symptoms in your daily check-in.",
    sideEffects:["Appetite return","Food noise return","Cravings","Energy may feel noticeably lower than during peak phases"],
    watchFor:["Log your symptoms right now — this is the highest-value data moment for trough analysis","If trough symptoms are severe (strong cravings, very noisy food thoughts), document intensity and timing","Have next dose ready — consistent timing is important for stable receptor engagement","Discuss interval reduction with clinician if trough return is consistently earlier than Day 6"] },
];
const PHASES_WEEKLY = PHASES_RETA; // reuse for other weekly compounds

const PEPTIDES = {
  Retatrutide: { halfLifeDays:6, defaultSchedule:7, color:"#7DF9C0", troughDay:5.5, unit:"mg",
    phases: PHASES_RETA,
    returnSymptoms:["Appetite return","Food noise return","Cravings","Energy dip","Fatigue"],
    guide:[
      ["Shot day","Many feel little right away; some notice appetite quiet within hours. Inject at a consistent time of day."],
      ["Day 1–2","Peak drug levels for most. Strongest appetite suppression and quietest food noise. Nausea/fatigue most likely here — smaller, blander meals + hydration help."],
      ["Day 2–3","GI effects (nausea, sulfur burps, constipation) often peak. Fibre, water, and electrolytes are your friends."],
      ["Day 3–4","Your noted trough window. With high receptor sensitivity, appetite and food noise may start returning here — worth logging intensity daily."],
      ["Day 4–6","Effects taper as levels fall toward trough. Hunger usually returns more noticeably."],
      ["Day 6–7","Lowest point before the next dose. If trough return is strong, a 5–6 day interval is something to raise with your clinician."],
    ]},
  "GHK-Cu": { halfLifeDays:0.5, defaultSchedule:1, color:"#F9C87D", troughDay:null, unit:"mg",
    returnSymptoms:[],
    guide:[
      ["Daily rhythm","Usually dosed daily (or 5 on / 2 off). Systemic side effects are uncommon — benefits to skin, hair, and recovery show up cumulatively over weeks."],
      ["At the site","Rotate SubQ sites; mild transient redness can happen. Effects build slowly rather than acutely."],
    ]},
  Placenta: { halfLifeDays:null, defaultSchedule:1, color:"#D4AF6A", troughDay:null, unit:"mg",
    returnSymptoms:[],
    guide:[
      ["Weeks 1–2 (loading)","120mg daily, split 60mg morning + 60mg night. This is the schedule to start on — switch it to weekly via Schedule Settings once week 2 ends. Adjustment phase: increased energy, improved mood, and better sleep are commonly reported first."],
      ["Weeks 3–5 (maintenance begins)","Switch to 120mg once weekly (1 injection/week) here. Early improvement phase: more consistent energy, enhanced focus, and overall sense of well-being."],
      ["Weeks 6–9","Continue weekly. Often described as the 'optimal benefits' window — hormonal balance, improved recovery, skin changes, and sustained vitality."],
      ["Weeks 10–13","Long-term support phase — continued benefits and stabilization. 13 weeks total (2 weeks daily + 11 weeks weekly) is a full protocol length; a 600mg vial lasts roughly 5 weeks at the 120mg/week maintenance dose."],
    ]},
  // Neither of these had a PEPTIDES entry at all before — they were silently falling back
  // to FALLBACK_CFG's unit:"mg", which doesn't match how GH secretagogues are actually
  // dosed or discussed (virtually always mcg, typically 100-300mcg). That's what made
  // "0.3" in a field labeled "(mg)" look right by coincidence — 0.3mg does equal 300mcg —
  // but left real risk of someone eventually typing the bare mcg number (e.g. "300")
  // straight into a field that would then read it as 300mg, a 1000x error. Colors match
  // their existing LIBRARY entries for visual consistency.
  "Ipamorelin": { halfLifeDays:0.08, defaultSchedule:1, color:"#9CDC5C", troughDay:null, unit:"mcg" },
  "CJC-1295 no DAC": { halfLifeDays:0.02, defaultSchedule:1, color:"#7DF9C0", troughDay:null, unit:"mcg" },
  // Same gap, found while checking the rest of the GH-secretagogue family: none of these
  // four had a PEPTIDES entry either, so all were silently defaulting to mg despite every
  // one of them being documented (see their own LIBRARY meta.dose) in the 100-300mcg
  // range. Tesamorelin is deliberately NOT here — its real dose is 1-2mg, so mg was
  // already the correct fallback for it; no gap to fix there.
  "Sermorelin": { halfLifeDays:0.01, defaultSchedule:1, color:"#7DF9C0", troughDay:null, unit:"mcg" },
  "GHRP-2": { halfLifeDays:0.015, defaultSchedule:1, color:"#9DC8FF", troughDay:null, unit:"mcg" },
  "GHRP-6": { halfLifeDays:0.015, defaultSchedule:1, color:"#9DC8FF", troughDay:null, unit:"mcg" },
  "Hexarelin": { halfLifeDays:0.015, defaultSchedule:1, color:"#9DC8FF", troughDay:null, unit:"mcg" },
  "BPC-157": { halfLifeDays:0.1, defaultSchedule:1, color:"#FF9CC8", troughDay:null, unit:"mcg",
    returnSymptoms:["Joint pain","Muscle soreness","Pain return","Reduced flexibility"],
    guide:[
      ["Days 1–3","No dramatic acute effect — BPC works cumulatively, not like a stimulant. Some report mild reduction in soreness within the first few days, but that's early."],
      ["Wk 1–2","First healing signals in the community: reduced pain, less stiffness, quicker morning mobility. Log ROM and pain on movement daily so you have data, not impressions."],
      ["Wk 2–4","Most users report the clearest response here. If running it for a specific injury, objective markers (pain on a scale, strength, flexibility) matter more than general 'feel'."],
      ["Wk 4–6","Typical block length. Pause and assess: has the target issue measurably improved? If yes, rest the cycle. If not, document and discuss with clinician before continuing."],
      ["Site injection","Many protocols inject SubQ near the injured site rather than a standard rotation site. Discuss this approach with your clinician — do not inject directly into a joint."],
    ]},
  "MOTS-c": { halfLifeDays:0.5, defaultSchedule:3, color:"#7DD4F9", troughDay:2, unit:"mg",
    returnSymptoms:["Energy dip","Fatigue","Reduced performance","Appetite increase"],
    guide:[
      ["Shot day + 1–2","Minimal acute effect is normal — MOTS-c is a metabolic signal, not a stimulant. Some notice better energy or exercise tolerance within days; most see nothing this early."],
      ["Wk 1–2","Treat as a tolerance check. If you're seeing insomnia, irritability, or elevated heart rate, hold and consult. Log energy, workout output, and fasted mood each morning so you have actual numbers."],
      ["Wk 3–4","Subtle improvements in exercise recovery and metabolic flexibility reported anecdotally. Best tracked against objective markers: performance logs, energy rating, recovery speed."],
      ["Wk 5–8 (end of cycle)","Pause and review: is there a measurable signal? The honest answer for many is 'not sure' — human evidence is thin. Pause before committing to another cycle."],
      ["Timing","Some protocols time injections pre-workout or in the morning, 2+ hours fasted. No validated human schedule exists. Consistency of timing matters more than precision."],
    ]},
  "Glutathione": { halfLifeDays:0.04, defaultSchedule:2, color:"#C8FF9C", troughDay:null, unit:"mg",
    returnSymptoms:[],
    guide:[
      ["First injections","No dramatic acute feel expected. Some report subtle clarity — treat that as placebo until you have weeks of consistent log data. Real antioxidant effects are biochemical, not acutely felt."],
      ["Light sensitivity","Glutathione degrades rapidly in light — this is one of the most light-sensitive compounds you'll handle. Keep vials covered after reconstitution, minimize time outside the fridge."],
      ["Wk 2–4","Skin brightening/evenness effects, if they appear, develop over weeks to months. Photographs at consistent lighting every few weeks are more honest than mirror impressions."],
      ["Ongoing","Antioxidant support is a long-horizon rationale. If you're running it for a clinical reason, lab markers (oxidative stress panels, liver enzymes) give better signal than subjective feel."],
      ["IV vs SubQ","IV delivers more bioavailably but requires clinical supervision and carries IV-specific risks. SubQ is a practical lower-risk route — just know bioavailability is lower and less characterized."],
    ]},
  "Selank": { halfLifeDays:0.05, defaultSchedule:1, color:"#7DD4F9", troughDay:null, unit:"mcg",
    returnSymptoms:["Anxiety","Brain fog","Low mood","Restlessness"],
    guide:[
      ["Day of dose","Subtle calming effect within 30–60 minutes for most. Not sedating — more a reduction in background anxiety noise. If you feel nothing, that's also common; give it consistent days before judging."],
      ["Days 2–7","Cumulative anxiolytic and mild focus-supporting effects build with daily use. Rate anxiety and mental clarity (1–10) in your daily check-ins so you have a trend, not just impressions."],
      ["Wk 2–4","Standard block length. Hold consistent timing (e.g. morning) so your logs are comparable day to day."],
      ["Intranasal technique","If dosing intranasally: 2–3 drops per nostril, head slightly back, don't blow nose for 5–10 minutes after. SubQ is also used for more predictable absorption — same dose applies."],
      ["Coming off","No consistent rebound anxiety pattern reported — it is not a benzodiazepine. Still, taper frequency (daily → every other day) before stopping if you've run more than 3 weeks."],
    ]},
  "Semax": { halfLifeDays:0.05, defaultSchedule:1, color:"#9CDC5C", troughDay:null, unit:"mcg",
    returnSymptoms:["Brain fog","Low motivation","Low mood","Fatigue"],
    guide:[
      ["Day of dose","Focus and alertness often noticed within 30–60 minutes — more a cognitive sharpening than stimulation. Most find it compatible with focused work; less so before sleep."],
      ["Days 2–7","Cognitive and mood benefits build with consistent daily dosing. Log focus, mood, and productivity — those numbers are your signal, not a general 'felt sharp today' impression."],
      ["Wk 2–4","Standard block length. Some run 5 days on / 2 off to limit receptor tolerance."],
      ["Stacking with Selank","A common combination: Semax in the morning for focus/drive, Selank in the afternoon for anxiety-reduction. Introduce one first and give it a week before adding the second — you need to know what's doing what."],
      ["Intranasal technique","Same technique as Selank: 2–3 drops per nostril, hold slightly back, no nose-blowing right after. Morning or before cognitively demanding work builds the most readable log pattern."],
    ]},
  "DSIP": { halfLifeDays:0.1, defaultSchedule:1, color:"#9CC8FF", troughDay:null, unit:"mcg",
    returnSymptoms:["Insomnia","Poor sleep quality","Fatigue","Restless sleep"],
    guide:[
      ["Evening dose","Typically taken 30–60 minutes before bed. Effect is subtle and variable — for some it noticeably deepens sleep; for others it's imperceptible. Track sleep quality (1–10) in daily logs to find your signal."],
      ["Days 2–5","Response varies more than most peptides — some need several days, others respond immediately. Don't adjust dose based on one night. Three nights of data is a minimum."],
      ["Consistency is everything","Same time each evening, same pre-sleep conditions. Variable timing makes your log data uninterpretable. DSIP is harder to read than most compounds."],
      ["Sleep stack note","Often paired with Selank taken earlier in the evening. If combining: introduce one first, give it a week alone, then add the second — so you know which is producing what."],
      ["Tolerance","Some report diminishing response over a few weeks. Short blocks (1–2 weeks on, 1 week off) are a common community approach to preserve sensitivity."],
    ]},
};
const DEFAULT_GUIDE = [["General","Track your own day-by-day pattern as you log. Rotate sites, stay hydrated, flag anything unexpected to your clinician."]];
const FALLBACK_CFG = { halfLifeDays:1, defaultSchedule:7, color:"#A78BFA", troughDay:null, unit:"mg", returnSymptoms:[], guide:DEFAULT_GUIDE };

const RED_FLAG_SYMPTOMS = new Set(["Hives","Wheezing","Facial swelling","Throat tightness","Dizziness / faintness","Fever with site reaction","Pus or drainage","Red streaking","Spreading redness"]);
// Benefit/burden classification for candidate bucketing (Insights question-based sections).
// Scoped to the actual symptom vocabulary in COMPOUND_SYMPTOMS/SYMPTOM_GROUPS rather than
// attempting a universal classifier — small enough to hand-verify, honest 'neutral' default
// for anything not explicitly known rather than guessing.
const SYMPTOM_POLARITY = {
  benefit: new Set(["Food noise quiet","Extreme satiety","Reduced appetite","Full faster","Good energy","Improved sleep","Good mood","Mental clarity","Increased focus","Improved focus","Reduced anxiety","Improved mood","Skin smoothness","Improved skin tone","Wound healing","Hair growth","Hair thickness","Nail growth","Reduced redness","Joint comfort","Reduced joint pain","Tendon relief","Gut comfort","Reduced inflammation","Improved mobility","Sleep quality improved","Improved energy","Improved endurance","Better glucose tolerance","Skin brightening","Reduced fatigue","Improved recovery","PMS improved","Lighter period","Reduced cramps","Skin glow","Hormone balance"]),
  burden: new Set(["Nausea","Vomiting","Constipation","Diarrhea","Bloating","Heartburn / reflux","Stomach pain","Sulfur burps","Dry mouth","Gas","Metallic taste","Food noise return","Appetite return","Cravings","Fatigue","Energy dip","Insomnia","Poor sleep quality","Restless sleep","Drowsiness","Difficulty falling asleep","Difficulty staying asleep","Unrefreshing sleep","Irritability","Anxiety","Anxiety return","Low mood","Brain fog","Low motivation","Restlessness","Reduced motivation","Headache","Dizziness","Muscle soreness","Joint pain","Pain return","Reduced flexibility","Reduced performance","Elevated heart rate","Injection site reaction","Water retention","Muscle cramps","Hair shedding","PMS worsened","Heavier period","Increased cramps","Acne","Palpitations","Flushing","Hypersensitivity reaction","Redness","Swelling","Soreness","Stinging","Burning","Itching","Bruising","Raised welt","Hard lump","Tenderness","Bleeding","Injection site irritation"]),
};
function classifySymptomPolarity(name) {
  if (RED_FLAG_SYMPTOMS.has(name)) return "burden";
  if (SYMPTOM_POLARITY.benefit.has(name)) return "benefit";
  if (SYMPTOM_POLARITY.burden.has(name)) return "burden";
  return "neutral"; // honest default — never guess polarity for an unrecognized symptom
}
const SYMPTOM_GROUPS = {
  "Digestive": ["Nausea","Vomiting","Constipation","Diarrhea","Bloating","Heartburn / reflux","Stomach pain","Sulfur burps","Early satiety","Dry mouth","Gas","Increased thirst","Metallic taste"],
  "Appetite & Food": ["Reduced appetite","Appetite return","Food noise quiet","Food noise return","Cravings","Full faster"],
  "Energy & Sleep": ["Good energy","Fatigue","Energy dip","Insomnia","Poor sleep quality","Restless sleep","Vivid dreams","Drowsiness","Improved sleep","Difficulty falling asleep","Difficulty staying asleep","Unrefreshing sleep"],
  "Mood & Mind": ["Good mood","Irritability","Anxiety","Anxiety return","Low mood","Brain fog","Mental clarity","Low motivation","Restlessness","Increased focus","Reduced anxiety","Improved mood","Reduced motivation"],
  "Physical": ["Headache","Dizziness","Muscle soreness","Joint pain","Pain return","Reduced flexibility","Reduced performance","Elevated heart rate","Injection site reaction","Water retention","Feeling cold","Increased sweating","Muscle cramps","Hair shedding","Skin glow"],
  "Cycle / Hormonal": ["PMS improved","PMS worsened","Heavier period","Lighter period","Increased cramps","Reduced cramps","Period delayed","Period early"],
  "Injection Site / Reaction": ["Redness","Swelling","Soreness","Stinging","Burning","Itching","Bruising","Raised welt","Hard lump","Warm to touch","Tenderness","Bleeding","Numbness","Tingling","Leakage after injection","Skin discoloration","Pain at injection site"],
  "⚠ Red Flag Reaction": ["Hives","Wheezing","Facial swelling","Throat tightness","Dizziness / faintness","Fever with site reaction","Pus or drainage","Red streaking","Spreading redness"],
};
// Compound-specific symptoms added to picker when compound is active
const COMPOUND_SYMPTOMS = {
  "Retatrutide":  { label:"Retatrutide", color:"#7DF9C0", symptoms:["Food noise quiet","Food noise return","Extreme satiety","Appetite return","Nausea","Constipation","Reflux","Elevated heart rate","Rapid weight loss","Water retention"] },
  "GHK-Cu":       { label:"GHK-Cu", color:"#C8FF9C", symptoms:["Skin smoothness","Improved skin tone","Acne","Wound healing","Hair growth","Hair thickness","Nail growth","Reduced redness","Joint comfort"] },
  "BPC-157":      { label:"BPC-157", color:"#FF9CC8", symptoms:["Reduced joint pain","Tendon relief","Gut comfort","Reduced inflammation","Improved mobility","Wound healing","Sleep quality improved","Fatigue"] },
  "MOTS-c":       { label:"MOTS-c", color:"#7DD4F9", symptoms:["Improved energy","Improved endurance","Palpitations","Insomnia","Better glucose tolerance","Increased warmth","Injection site irritation"] },
  "Placenta":     { label:"Placenta", color:"#D4AF6A", symptoms:["Improved energy","Reduced fatigue","Improved mood","Improved focus","Improved sleep","Hormone balance","Skin glow","Hair growth","Nail growth","Improved recovery","Injection site reaction","Headache"] },
  "Glutathione":  { label:"Glutathione", color:"#C8FF9C", symptoms:["Mental clarity","Skin brightening","Reduced fatigue","Improved recovery","Detox sensation","Flushing","Hypersensitivity reaction"] },
  "Selank":       { label:"Selank", color:"#7DD4F9", symptoms:["Anxiety relief","Improved focus","Calm alertness","Low mood","Brain fog","Drowsiness","Mood lift"] },
  "Semax":        { label:"Semax", color:"#9CDC5C", symptoms:["Mental clarity","Improved focus","Motivation boost","Irritability","Overstimulation","Headache","Brain fog return","Improved recall"] },
  "DSIP":         { label:"DSIP", color:"#9CC8FF", symptoms:["Deeper sleep","Sleep quality improved","Restless sleep","Grogginess","Vivid dreams","No effect on sleep","Headache"] },
  "KPV":          { label:"KPV", color:"#FF9CC8", symptoms:["Reduced gut discomfort","Gut comfort","Reduced bloating","Reduced inflammation","Skin clarity","Reduced redness","Wound healing","Acne improvement","Improved skin texture","Fatigue","Injection site reaction"] },
  "GLOW":         { label:"GLOW Blend", color:"#C8FF9C", symptoms:["Skin smoothness","Improved skin tone","Skin clarity","Wound healing","Hair growth","Collagen improvement","Reduced redness","Joint comfort","Improved recovery","Fatigue","Injection site reaction"] },
  "KLOW":         { label:"KLOW Blend", color:"#FF9CC8", symptoms:["Skin smoothness","Improved skin tone","Reduced gut discomfort","Reduced inflammation","Acne improvement","Wound healing","Skin clarity","Reduced redness","Gut comfort","Improved recovery","Fatigue","Injection site reaction"] },
  "TB-500":       { label:"TB-500", color:"#C9A0FF", symptoms:["Tendon relief","Reduced inflammation","Improved mobility","Reduced muscle soreness","Headache","Fatigue","Flushing"] },
  "CJC-1295 no DAC": { label:"CJC-1295", color:"#7DF9C0", symptoms:["Deeper sleep","Improved recovery","Water retention","Tingling hands","Head rush","Joint comfort","Fatigue"] },
  "Ipamorelin":   { label:"Ipamorelin", color:"#9CDC5C", symptoms:["Deeper sleep","Improved recovery","Increased appetite","Water retention","Head rush","Injection site reaction"] },
  "Epithalon":    { label:"Epithalon", color:"#C9A0FF", symptoms:["Deeper sleep","Vivid dreams","Improved mood","Energy boost","No noticeable effect"] },
  "Cartalax":     { label:"Cartalax", color:"#9CC8FF", symptoms:["Joint comfort","Improved mobility","Reduced joint stiffness","Cartilage/connective tissue support","No noticeable effect","Injection site reaction"] },
  "Tirzepatide":  { label:"Tirzepatide", color:"#7DD4F9", symptoms:["Nausea","Constipation","Reduced appetite","Vomiting","Fatigue","Injection site reaction","Food noise quiet","Appetite return"] },
  "Semaglutide":  { label:"Semaglutide", color:"#9CC8FF", symptoms:["Nausea","Constipation","Reduced appetite","Vomiting","Fatigue","Food noise quiet","Appetite return","Heartburn / reflux"] },
};
const SITES = ["Abdomen — upper L","Abdomen — upper R","Abdomen — lower L","Abdomen — lower R","Left thigh","Right thigh","Left flank","Right flank","Left delt","Right delt","Left glute","Right glute","Near injury site","Ventrogluteal — L (IM)","Ventrogluteal — R (IM)","Vastus lateralis — L (IM)","Vastus lateralis — R (IM)","Deltoid — L (IM)","Deltoid — R (IM)"];
const NOSTRIL_SITES = ["Left nostril","Right nostril","Both nostrils"];
// Injection-site rotation and lipohypertrophy risk are real concerns for repeated
// needle use — meaningless for a nasal spray. Every place that shows a "site" picker or
// warns about site rotation should ask this rather than assuming route.
function sitesFor(data) { return data.route==="Nasal" ? NOSTRIL_SITES : SITES; }
function siteLabelFor(data) { return data.route==="Nasal" ? "NOSTRIL" : "INJECTION SITE"; }
const MOODS = [
  {v:1,label:"Rough",emoji:"😣",color:"#ff5c5c"},{v:2,label:"Low",emoji:"🙁",color:"#ff9c5c"},
  {v:3,label:"Okay",emoji:"😐",color:"#e8d75c"},{v:4,label:"Good",emoji:"🙂",color:"#9cdc5c"},{v:5,label:"Great",emoji:"😄",color:"#7DF9C0"},
];
const RETURN_SYMPTOMS = new Set(["Appetite return","Food noise return","Cravings","Energy dip","Fatigue"]);
const MEASURES = [["waist","Waist","#FF9CC8"],["hips","Hips","#9CC8FF"],["glute","Glute","#C8FF9C"]];
const RECON_SHELF = 30;

const GUIDES = [
  { icon:"📅", title:"Multi-Dose Days & Protocol Phases", min:"5 min", cat:"What's New", body:[
    ["Compounds taken more than once a day","Set 'Times per scheduled day' in a compound's schedule settings — Today, Upcoming, and the calendar now track each occurrence independently. Logging your morning dose never marks the evening one as done; you'll see '1 of 2 taken · Next 10:00 PM' until both are resolved."],
    ["Protocols that change dose or frequency over time","Turn on 'Use Protocol Phases' in a compound's settings to define stages — e.g. daily loading for 2 weeks, then weekly maintenance. Each phase can set its own dose, frequency, and times per day. The schedule switches automatically on the transition day; nothing to remember."],
    ["Rest phases","A phase can be marked Rest — no doses get scheduled for its duration. Useful for on/off cycling protocols where part of the plan is deliberately doing nothing."],
    ["Phase-change alerts","Needs Attention now surfaces a heads-up 3 days before a phase transition and again on the day it happens, describing exactly what's changing (dose, frequency, or moving into/out of rest). Toggle this under Settings → Protocol Phase Alerts."],
    ["Ask Nexus Chat","Try \"what phase am I in?\" or \"when does my dose increase?\" — answers come from your actual protocol phase data, not a guess."],
  ]},
  { icon:"↺", title:"Rescheduling, Skipping & the Today List", min:"4 min", cat:"What's New", body:[
    ["Rescheduling a dose","Tap Reschedule on any due or upcoming dose to move just that occurrence — your regular schedule for every other day is untouched. You can reschedule an already-rescheduled dose again if plans change twice; it stays one tracked occurrence, not several."],
    ["Skip vs. Reschedule vs. Missed","Skip = you're intentionally not taking it. Reschedule = you're taking it, just later. Missed = the window passed with no action. These stay distinct everywhere — This Week, adherence, and Nexus Chat all use the same definitions."],
    ["Today sorts by urgency automatically","The Due/Needs Action list orders itself: overdue first (oldest overdue on top), then due now, then anything scheduled later today in time order. The top card is marked Up Next so it's obvious what to do first when you open the app."],
    ["This Week's numbers only count what's actually happened","Completed and Missed only include today and earlier — a dose scheduled for Thursday can't count against you on Monday. Pending only means 'due later today,' not the rest of the week's plan (those show as a simple planned count per day)."],
  ]},
  { icon:"🧪", title:"Split-Vial Dosing & Draw-As-You-Go", min:"6 min", cat:"What's New", body:[
    ["When one vial isn't enough","If your current vial doesn't have enough left for a full dose, Log Dose shows exactly how short you are and lets you pull the rest from another vial — the result is still ONE dose record, just with more than one source."],
    ["Draw-as-you-go","Tap Draw on a vial and Nexus asks what you actually got — it never assumes the calculated amount matches reality. If it's short, you're asked what happened to the difference (discarded, an inventory discrepancy, or other) right there, and the vial is marked finished as a natural result."],
    ["Opening a new vial mid-dose","Tap Open New Vial without losing anything you've already entered — amount, site, notes, and whatever's already allocated are preserved, and you're brought right back to finish once the new vial is confirmed."],
    ["Different concentrations are handled correctly","If your two source vials were mixed with different amounts of BAC water, Nexus calculates syringe units for each one independently — it never assumes they match."],
    ["Prepared doses support the same workflow","Preparing a syringe ahead of time (Stash → Prepare) now walks through the same draw/reconcile/continue flow as logging a dose — the syringe can be built from multiple vials and marked Prepared without creating a dose record. Administering it later logs one dose and keeps the full source history, with no inventory double-counted."],
  ]},
  { icon:"🧫", title:"Vial Lifecycle: Finish, Undo, Reopen", min:"5 min", cat:"What's New", body:[
    ["Every kit tracks individual vials","Stash shows each physical vial separately — which one's current, Nexus's estimate for it, and (once closed out) why. Tap the ⋯ menu on any vial for its available actions."],
    ["Finish Vial","Closes out just the currently active vial — the kit and any sealed backups stay available. You'll be asked what happened to whatever's left: used in the dose you're about to log, discarded, an inventory discrepancy, or other. It's never assumed to have been administered unless you say so."],
    ["Undo Reconstitution","For 'I didn't mean to open this vial.' Only offered as a one-tap action when nothing's attached to it yet (no doses, prepared syringes, or outflow logged against it) — if something is, you'll see exactly what and be pointed to undo that first."],
    ["Reopen Vial","For 'I marked this finished too early.' Restores a finished vial back to active using its real reconstitution date and full history — it never resets to full and never creates a duplicate vial."],
    ["Vial numbers are permanent","Vial 1 stays Vial 1 forever, however many times it's finished, reopened, or undone elsewhere in the kit."],
  ]},
  { icon:"↩️", title:"Undo & Correcting Mistakes", min:"3 min", cat:"What's New", body:[
    ["Outflow can be undone or edited","Logged the wrong amount as wasted/given away? Tap into a vial's outflow history to Edit the amount/reason/date, or Undo it entirely — the vial's available inventory updates immediately either way."],
    ["Quick Log has an undo toast","After a quick-logged dose, a brief 'Undo' option appears at the bottom of the screen — no need to dig into edit history for an immediate correction."],
    ["Reconstitution can be edited","Got the date or BAC water amount wrong when opening a vial? Edit reconstitution from the vial's ⋯ menu corrects it without touching anything else."],
  ]},
  { icon:"🚀", title:"Getting Started — The Workflow", min:"4 min", cat:"Tutorial", body:[
    ["The natural order","This app follows a lifecycle: Plan → Prepare → Execute → Review. Each step builds on the last. Skipping ahead works, but following this order gets you the most value fastest."],
    ["Step 1 — Complete your profile","Go to Profile (👤 button). Set your name, weight, goal weight, and units. This personalises the app and starts your baseline — you can't measure progress without a starting point."],
    ["Step 2 — Add your inventory (Stash)","Tap Stash → + Add Kit. Enter vial size (mg), BAC water used (mL), and total vials. This unlocks reconstitution math, supply forecasts, and expiry warnings. Compound Intel can't show your real kit data without this."],
    ["Step 3 — Build a protocol","Tap Protocol → New Protocol. Choose a goal, pick a template or build from scratch, add compounds, set your schedule and phases, then review. Save as Draft until you're ready. A protocol connects everything — compounds, kits, doses, and insights — into one named plan."],
    ["Step 4 — Activate the protocol","From the Protocol tab, activate your draft. This makes it live: doses appear in Today, reminders activate, and the accumulation model starts tracking. You can pause or edit it at any time."],
    ["Step 5 — Log doses and daily check-ins","Every time you inject, tap + Log Dose on Today. Once a day, tap + Check-in to log mood, symptoms, and notes. This is the data engine. Without it, Insights has nothing to analyse."],
    ["Step 6 — Review Insights","After 2–3 dose cycles, Nexus → Insights starts generating patterns: when food noise returns, which phase has the most symptoms, whether weight loss correlates with hunger. The more you log, the stronger the signal."],
    ["The six sections","Profile: your baseline and settings. Stash: physical inventory and reconstitution. Protocol: planning and active tracking. Today: daily execution. Nexus: AI, insights, and compound library. Plans: goals, research queue, and future protocols."],
  ]},
  { icon:"🗺️", title:"Everything Nexus Can Do", min:"5 min", cat:"Reference", body:[
    ["Planning","Protocol Builder (6-step guided flow) · Goal selection · Template library (GLP-1, Wolverine, Longevity, CLO) · Stack builder with complexity score and interaction analysis · Phase designer (dose / rest / escalation) · Schedule builder (daily, EOD, weekly, custom days) · Draft protocols before activating · Research Queue · Future Protocols · Goals with linked compounds · Shopping list"],
    ["Tracking","+ Log Dose with site, amount, escalation flag · Daily check-in: mood, symptoms (50+ built-in + custom), notes · Symptom picker with collapsible categories · Compound-specific symptom suggestions · Weight, waist, and body measurement logs · Macro logging · Supplement logging"],
    ["Inventory (Stash)","Kit cards with vial size, BAC water, concentration · Live reconstitution math: units to draw per dose · Supply forecast: weeks remaining, depletion date · Multi-kit tracking: active vs frozen · Expiry warnings · BAC Water Guide with SUGGESTED option · Frozen kit estimated start date · Total compound supply across all kits"],
    ["Analysis","Plasma accumulation model with half-life decay · Phase indicator (Taking Effect, Peak, Cruise, Wear Off) · Medication level chart with expected peak/trough · Symptom frequency chart · Weight and measurement charts with timeframe filter · Macro trends · Dose retrospectives: tap any dose to see what happened after it · Protocol timeline in Profile"],
    ["Insights (Nexus)","Hero insight ranked by confidence × usefulness × rarity · What Changed (14d vs prior 14d) · Patterns Discovered: supplement correlation, mood-phase, protein-symptom, site reactions, escalation outcomes · Looking Ahead: next dose, phase transition, pattern predictions · Milestones: first month, dose counts, symptom-free streaks, weight milestones · Monthly narrative recap · Confidence gating — no insight shows without sufficient data"],
    ["Compound Library","44 compounds with full Intel pages · Mechanism, timing, titration, cycle notes, stacks, safety · Typical Titration section with YOU ARE HERE badge · BAC Water Guide with unit examples · What to Track section · Reconstitution calculator using your real kit data · Supply Forecast from your Stash · Search by name or alias · Filter by category (Fat Loss, Recovery, Longevity, etc.)"],
    ["Tools","Dosing Math Guide: mg/mcg/mL/units explained visually · Calendar export (.ics) with smart time suggestions · Apple Health data import · Demo Mode: 3 sample scenarios (Weight Loss, Recovery, Longevity) — never touches real data · Export / Import full data backup · Onboarding flow + Getting Started guide"],
  ]},
  { icon:"⚗️", title:"mg, mcg, mL & Units — Dosing Math Explained", min:"5 min", cat:"Dosing", body:[
    ["Why this matters","A decimal slip or unit confusion is the single most common peptide dosing error. 1 mg = 1000 mcg. 'Units' on a syringe is a volume, not a weight. Mixing them up can mean a 10× dose."],
    ["mg — milligrams","The amount of medication in the vial. A vial labelled 10mg contains 10 milligrams of peptide powder. This is fixed — you can't change it by adding more or less water."],
    ["mcg — micrograms","One thousandth of a milligram. 1 mg = 1000 mcg. 500 mcg = 0.5 mg. Some compounds (BPC-157, GHK-Cu) are dosed in mcg; GLP-1s are usually dosed in mg. Always confirm which unit your protocol uses."],
    ["mL — millilitres","The volume of liquid (BAC water) you add to the vial. This controls concentration. The peptide amount doesn't change — spreading it across more water makes each mL weaker, giving you more measurable volume per dose."],
    ["Units — syringe markings","On a U-100 insulin syringe, 100 units = 1mL. Units measure volume, not medication. '10 units' means you drew 0.1mL — nothing about the peptide amount without knowing concentration."],
    ["Concentration — the link between mg and units","Concentration (mg/mL) = vial mg ÷ BAC water mL. Then: units to draw = (dose mg ÷ concentration) × 100. Example: 10mg vial + 2mL BAC = 5mg/mL. For a 1mg dose: (1 ÷ 5) × 100 = 20 units."],
    ["Quick reference — 10mg vial","1mL BAC → 10mg/mL: 250mcg=2.5u · 500mcg=5u · 1mg=10u · 1.5mg=15u · 2mg=20u\n2mL BAC → 5mg/mL: 250mcg=5u · 500mcg=10u · 1mg=20u · 1.5mg=30u · 2mg=40u\n3mL BAC → 3.33mg/mL: 250mcg=7.5u · 500mcg=15u · 1mg=30u · 1.5mg=45u · 2mg=60u"],
    ["Quick reference — 30mg vial","1mL BAC → 30mg/mL: 0.5mg=1.7u · 1mg=3.3u · 1.5mg=5u · 2mg=6.7u · 3mg=10u\n2mL BAC → 15mg/mL: 0.5mg=3.3u · 1mg=6.7u · 1.5mg=10u · 2mg=13.3u · 3mg=20u\n3mL BAC → 10mg/mL: 0.5mg=5u · 1mg=10u · 1.5mg=15u · 2mg=20u · 3mg=30u"],
    ["Step-by-step calculation","1. Check your vial size (mg). 2. Decide BAC water amount (mL). 3. Calculate concentration: mg ÷ mL. 4. Enter your dose (in same unit as step 1). 5. Divide dose by concentration. 6. Multiply by 100 to get syringe units. Always double-check before drawing."],
    ["Common mistakes","• Converting mg to mcg: move decimal 3 places right (1mg → 1000mcg). • Assuming 'units' = mg — they don't. • Using different BAC amounts each time — always log your BAC water in Stash so your unit math stays consistent across vials."],
  ]},
  { icon:"⚠️", title:"Mistakes to Avoid — The Big 10", min:"4 min", cat:"Safety", body:[
    ["1 · Shaking the vial","Shaking forces micro-bubbles through the solution and the mechanical shear can damage the peptide's structure. Swirl gently in slow circles instead — most peptides dissolve in 30–60 seconds of swirling."],
    ["2 · Spraying water onto the powder","Blasting BAC water directly onto the powder foams it and can denature it on impact. Aim the stream down the inside glass wall so it runs gently into the powder."],
    ["3 · Reconstituting a cold vial","Cold peptide doesn't dissolve cleanly. Let the vial come to room temperature (15–20 min out of the fridge) before adding water."],
    ["4 · Wrong injection angle","Too shallow and you're intradermal (stings, welts); too deep and you hit muscle. Pinch a fold of fat and go in at roughly 45–90° depending on needle length — the pinch test keeps you in the SubQ layer."],
    ["5 · Injecting before the alcohol dries","Wet alcohol stings going in and, if you rub it, can actually carry surface bacteria toward the site. Swab, then give it ~10 seconds to air-dry."],
    ["6 · Skipping the label","An unlabeled vial is a dosing error waiting to happen — especially if you run more than one compound. Label every vial with name, mg, mL/concentration, and reconstitution date. Log it in your Stash and the app tracks expiry for you."],
    ["7 · Not logging events","If you don't log doses, symptoms, and sites, you can't troubleshoot later — you lose the ability to connect a bad week to a dose change or a site to a reaction. The whole point of the tracker is the paper trail."],
    ["8 · Pushing the dose too fast","Climbing before your body has adapted is the fast track to nausea and quitting. Hold each titration step its full window; let symptoms (and the Trough analysis) tell you when — or whether — to go up."],
    ["9 · Reading the wrong edge of the plunger","Insulin syringe plungers have a rubber stopper with two edges. Always read your dose from the same edge (the top/front edge where it meets the barrel markings) every single time, so your doses are consistent."],
    ["10 · Mixing up mg vs mcg vs units","The single most dangerous error — 1 mg = 1000 mcg, and 'units' on a U-100 syringe are a volume, not a mass. Always convert step by step and double-check with the Reconstitution Calculator before you draw. A decimal slip here is a 10× dose."],
  ]},
  { icon:"🚩", title:"Red Flags & Quality Control", min:"7 min", cat:"Safety", body:[
    ["Sterile technique — the offenders","The mistakes that bite you: reusing needles/syringes (one use, every time), skipping alcohol wipes or not letting them dry, touching the needle tip or vial septum after cleaning, shaking instead of swirling, spraying water onto powder, reconstituting cold vials, not labeling, and using the same syringe between vials. Build pro habits: a dedicated washable prep tray, single direction of flow (clean supplies → mix → inject → sharps), wash hands first, alcohol pads kept at the workspace, sharps container always visible."],
    ["Supply quality — on arrival","Question a batch if you see: vials cloudy or with sediment before reconstitution (powder should be a small white/off-white pellet), powder that looks melted/sticky (heat exposure in shipping), unexpected color shifts, damaged packaging or seals, missing batch numbers/labels/COA, or inconsistent fill levels across vials of the same order."],
    ["Supply quality — vendor red flags","Be wary of a vendor who: refuses third-party testing (Janoshik, Peptide Test), is brand new with no community history, prices far below market (testing is expensive — cheap is a signal), has no COA, gives vague/evasive answers, pushes you to buy more before you've tested the current batch, or is cagey about tracking/shipping. Protect yourself: test independently when you can (~$50/test is worth it), buy small first from new vendors, keep your first good vial as a reference baseline, and document everything."],
    ["BAC water specifics","Real bacteriostatic water (0.9% benzyl alcohol) keeps an opened vial usable ~28 days; plain 'sterile water for injection' has no preservative and only a ~24-hour window once opened — don't use it as a long-term substitute. Discard BAC water showing particulates, cloudiness, color change, a broken seal, or past expiry."],
    ["Injection site — ✅ normal","No action needed: a small fluid bleb right after injecting (dissolves in minutes), mild redness for a few hours, slight bruising in fatty areas, a pinprick mark for a day or two, mild itching in the first 24 hours."],
    ["Injection site — ⚠️ watch","Monitor and adjust technique: redness lasting over 24 hours, persistent itching, a hard lump under the skin (lengthen your rotation gap), tenderness past 48 hours, repeated bruising in one area (lower the angle, push slower), or irritation that builds over multiple injections at one site."],
    ["Injection site — 🛑 stop & consult","Pause the cycle and contact a clinician for: redness spreading beyond the site, warmth + redness worsening over days, pus/drainage/an open wound, a hard lump growing over 48–72 hours, fever alongside site issues, or numbness/tingling around the site."],
    ["Injection site — 🚨 ER now","Go immediately for: red streaking radiating from the site (possible lymphatic infection), fever + chills + site symptoms, difficulty using the limb you injected, or severe pain that doesn't respond to ice and elevation."],
    ["Equipment & storage red flags","Replace/discard: sticky syringe plungers, needles that bend easily or have burrs/bent tips, a damaged sharps container, expired alcohol wipes (the active ingredient evaporates), and insulin syringes without clear unit markings. Storage problems: reconstituted vials sitting in light or a clear container, inconsistent fridge temps, vials on the fridge door (temperature swings), using past-due reconstituted vials 'to not waste,' worn-off date labels, or storing alongside food. A dedicated mini-fridge ($100–200) eliminates door-opening swings and is worth it for serious use."],
    ["When to pause ANY protocol","Universal stop triggers regardless of compound: persistent symptoms beyond the expected adaptation window, a vendor/batch change causing new reactions, lab work trending the wrong way, major life stress making sterile consistency hard, current cold/flu/illness, travel that breaks the cold chain, surgery or a procedure within 2–4 weeks, pregnancy or trying to conceive, starting new prescriptions (unknown interactions), worsening mood/anxiety/depression, or simply losing trust in your supply chain. Pause = skip 1–2 doses and resume at the same dose; Stop = end the cycle (taper weekly compounds like reta if you've been on >12 weeks); Restart later = treat as a new protocol and return to the starting dose for titrated peptides. Don't push through serious symptoms, don't skip the stop-and-seek-care signs because the cycle's been good, and don't restart at full dose after weeks off — your tolerance has reset."],
  ]},
  { icon:"🧪", title:"How to Reconstitute", cat:"How-To", min:"5 min", body:[
    ["What you need","Your peptide vial, a vial of bacteriostatic water (BAC water), two insulin syringes (one for transfer, one for injecting), alcohol wipes, and a clean surface. Never use plain sterile water or saline — they lack the bacteriostatic agent that keeps multi-use vials safe between doses."],
    ["Clean & prep","Wipe both rubber stoppers with a fresh alcohol wipe and let air-dry ~10 seconds. Don't blow on them or touch the cleaned surface. Draw up the BAC water you plan to add — a common choice for a 5 mg vial is 2 mL, giving 2.5 mg/mL."],
    ["Add the water","Insert the needle through the stopper at a slight angle and slowly run the water down the inside glass wall rather than blasting the powder directly. This prevents foaming and protein degradation."],
    ["Dissolve","Gently swirl in slow circles. Do not shake — shaking creates micro-bubbles and can denature the peptide. Most dissolve in 30–60 seconds. If cloudiness lingers, refrigerate 15 min and swirl again."],
    ["Label & store","Label with compound, date reconstituted, concentration, and use-by (typically ~30 days refrigerated). Store upright at 2–8 °C, away from light. Unmixed powder often keeps at room temp for weeks; once mixed, refrigeration is required."],
  ]},
  { icon:"💉", title:"Injection Basics", cat:"How-To", min:"4 min", body:[
    ["Subcutaneous, not deep","Most research peptides are dosed SubQ — into the fat layer just under the skin, not muscle. A short insulin needle (e.g. 29–31g, 1/2\") at a 45–90° pinch is standard."],
    ["Clean the site","Swab with alcohol, let it dry. Pinch a fold of fat, insert smoothly, draw back very slightly to check (optional for SubQ), then push slowly and steadily."],
    ["After","Withdraw, light pressure with a clean cotton pad. Mild redness or a tiny bleb is normal. Log the site so you rotate next time."],
  ]},
  { icon:"🔁", title:"Site Rotation", cat:"How-To", min:"3 min", body:[
    ["Why it matters","Repeatedly pinning the same spot causes irritation, scar tissue, and lipohypertrophy (lumpy fat) that changes absorption. Rotating keeps absorption consistent and tissue healthy."],
    ["A simple system","Work around the available sites — abdomen quadrants, thighs, flanks, delts — moving at least an inch from the last spot. This app shows your last 3 sites in the dose logger so you always know where you've been."],
  ]},
  { icon:"🧊", title:"Storage & Shelf Life", cat:"How-To", min:"4 min", body:[
    ["Reconstituted","Keep refrigerated at 2–8 °C, upright, away from light. Most peptides hold potency ~28–35 days once mixed. Log your reconstitution date — this app warns you as use-by approaches."],
    ["Lyophilized (powder)","Unmixed powder is far more stable — often weeks at room temp, months to years frozen. Check your specific compound."],
    ["Signs a vial's gone bad","Cloudiness that won't clear, floating particulate, discoloration, or a vial left warm too long. When in doubt, don't use it."],
    ["Travel","Use an insulated pouch with a cool pack; avoid freezing the reconstituted solution and avoid heat. Keep vials upright."],
  ]},
  { icon:"📐", title:"Dosing Math", cat:"How-To", min:"5 min", body:[
    ["Concentration","Concentration (mg/mL) = vial strength (mg) ÷ BAC water (mL). A 10 mg vial + 2 mL water = 5 mg/mL."],
    ["Units on a U-100 syringe","A U-100 insulin syringe has 100 units per 1 mL. Units to draw = (your dose ÷ concentration) × 100. So 2 mg at 5 mg/mL = (2÷5)×100 = 40 units = 0.4 mL."],
    ["Use the calculator","The built-in Reconstitution Calculator does this for you with a live syringe visual — vial size, water, dose in, units out."],
  ]},
  { icon:"💧", title:"What is BAC Water?", min:"2 min", cat:"How-To", body:[
    ["Bacteriostatic water","Sterile water with 0.9% benzyl alcohol added. The benzyl alcohol suppresses bacterial growth, which is what makes a multi-dose vial safe to enter repeatedly over weeks."],
    ["Vs other waters","Sterile water and saline have no preservative — fine for single use but not for vials you'll draw from many times. BAC water is the standard for reconstituting research peptides."],
  ]},
  { icon:"🧱", title:"Stacking Basics", min:"5 min", cat:"How-To", body:[
    ["What stacking means","Running two or more compounds together to target complementary goals — e.g. a GLP-1 for fat loss alongside a GH secretagogue for recovery and lean-mass preservation. The logic is synergy, but every addition also adds variables and side-effect surface area."],
    ["One change at a time","The cardinal rule. If you start two new compounds at once and feel off, you can't tell which one did it. Introduce one, give it a couple of weeks, log how you respond, then layer the next."],
    ["Common pairings","Fat-loss + muscle-sparing: a GLP-1/GIP agonist with CJC-1295/Ipamorelin. Recovery: BPC-157 with TB-500. Skin/longevity: GHK-Cu solo or alongside a GH secretagogue. These are popular community combinations, not validated clinical regimens."],
    ["Watch for overlap","Stacking compounds that hit the same pathway (e.g. two GH secretagogues) rarely doubles benefit and can blunt your own signaling. Stacking two things that both suppress appetite can push intake too low — which sabotages the muscle-sparing goal."],
    ["The honest caveat","Almost no peptide stacks have been studied as combined products in humans. You're combining single-agent data and community experience. Track objective markers, not vibes, and keep your clinician in the loop — especially when a GLP-1 is involved."],
  ]},
  { icon:"🔄", title:"Cycling Explained", min:"4 min", cat:"How-To", body:[
    ["Why people cycle","Some compounds lose effect with continuous use (receptor downregulation), some carry cumulative risk, and some are simply used in defined blocks. Cycling means running a compound for a set period, then pausing — 'on' and 'off' phases."],
    ["Healing vs metabolic","Healing peptides (BPC-157, TB-500) are often run in short blocks — e.g. 4–6 weeks during an injury, then off. GLP-1 agonists like retatrutide are different: they're typically titrated and run continuously toward a maintenance dose, more like a medication than a cycle."],
    ["GH secretagogues","CJC-1295/Ipamorelin protocols often use cycles (e.g. 8–12 weeks on, a few weeks off) on the theory of preserving pituitary responsiveness — though the evidence for mandatory cycling is thin."],
    ["Don't cold-turkey a GLP-1","Stopping a GLP-1/GIP agonist abruptly tends to bring appetite and often weight back fast. If you're coming off, a gradual taper (see Weaning Off) is gentler — and a clinician conversation, not a guess."],
  ]},
  { icon:"🪡", title:"Choosing a Syringe", min:"4 min", cat:"How-To", body:[
    ["U-100 insulin syringes","The standard for SubQ peptide dosing. 'U-100' means 100 units per mL, so the unit markings line up directly with the reconstitution math. Common sizes: 0.3 mL (30 units), 0.5 mL (50 units), 1 mL (100 units) — pick one that comfortably holds your draw."],
    ["Needle gauge & length","Higher gauge = thinner needle. 29–31g is typical for SubQ and nearly painless. Length 5/16\" to 1/2\" (8–13 mm) is plenty for the fat layer — you don't want to reach muscle."],
    ["Reading the markings","Each small line is usually 1 unit on a 0.3 mL syringe, 2 units on a 1 mL. Always confirm what one tick equals on your specific syringe before drawing — it's the #1 source of accidental 10x dosing errors."],
    ["Transfer vs inject","Some people use a slightly larger needle to draw (faster) and a fresh fine one to inject (comfort). One needle per injection — never reuse; they dull and contaminate fast."],
  ]},
  { icon:"🧫", title:"Filtering & Drawing", min:"4 min", cat:"How-To", body:[
    ["Do you need to filter?","Most home users don't filter reconstituted peptide — if it's fully dissolved and clear, you draw and inject. Filtering (with a 0.22 micron sterile filter) is an extra sterility step some take, especially with larger batch prep, but it adds handling and loss."],
    ["Drawing cleanly","Swab the stopper, let it dry. Pull a little air into the syringe equal to your draw, inject that air into the vial (equalizes pressure), then invert and draw your dose slowly. Tap out bubbles, push them back, re-draw to your exact unit mark."],
    ["Bubbles","Small bubbles in a SubQ insulin syringe aren't dangerous the way an IV air embolism would be — but they throw off your dose accuracy. Flick them to the top and push them out before you set your final unit count."],
    ["If you filter","Draw through the filter into a clean syringe, then swap to your injecting needle. Expect a little product loss in the filter. Only worth it if you have a sterility reason; otherwise it's added risk of fumbling a sterile field."],
  ]},
  { icon:"📦", title:"I Just Got My Peptides — Now What?", min:"5 min", cat:"Getting Started", body:[
    ["What's in the box","Typically a lyophilized (freeze-dried) peptide vial — a small amount of white powder or a barely-visible film at the bottom. That's normal; the dose is tiny. You'll also need BAC water, insulin syringes, and alcohol wipes, usually bought separately."],
    ["The order of operations","1) Read the reconstitution guide. 2) Mix the vial with BAC water. 3) Use the calculator to find your units. 4) Read injection basics. 5) Log your first dose here. It's a lot the first time and routine by the third."],
    ["Before your first dose","Know your number — run the Reconstitution Calculator so you know exactly how many units to draw. Have your injection site picked. And if a clinician is involved in your protocol, this is the moment to confirm your starting dose with them."],
    ["Storage from day one","Unmixed powder is stable; once you reconstitute, it lives in the fridge with a ~30-day clock. Log the reconstitution date in your Stash so the app tracks the expiry for you."],
  ]},
  { icon:"📈", title:"Titration Schedules", min:"5 min", cat:"Getting Started", body:[
    ["Why titrate","Starting low and increasing gradually lets your body adapt and keeps side effects (especially GI, with GLP-1s) manageable. Jumping straight to a maintenance dose is the fast track to nausea, fatigue, and quitting."],
    ["Retatrutide example","Published trial protocols commonly start around 2 mg weekly and step up every 4 weeks toward a 12 mg maintenance dose. A typical research ladder: 2 → 4 → 6 → 9 → 12 mg, holding each step ~4 weeks. Your tolerance dictates pace — there's no prize for rushing."],
    ["Listen to the data, not the calendar","If a step brings strong nausea or your appetite is already well-controlled, holding longer (or not climbing) is reasonable. The Trends → Trough analysis here helps you see whether you even need more drug yet."],
    ["This is a clinician conversation","Titration pace, target dose, and whether to climb at all are exactly the decisions worth making with a prescriber — not off a generic ladder. The app gives you the data to bring to that conversation."],
  ]},
  { icon:"📉", title:"Weaning Off", min:"4 min", cat:"Getting Started", body:[
    ["Why taper instead of stop","For GLP-1/GIP agonists, stopping cold typically brings appetite — and often weight — back quickly, because the drug was doing the appetite-suppression work. A gradual step-down gives your own regulation time to take back over."],
    ["A gentle approach","The mirror image of titration: step the dose down over several weeks rather than dropping it, while deliberately locking in the habits (protein, training, sleep) that have to carry the maintenance once the drug is gone."],
    ["Healing peptides","Short-block compounds (BPC-157, TB-500) don't generally need a taper — you finish the block and stop. The weaning concern is mostly about the metabolic agonists."],
    ["Plan it with your clinician","When and how to come off — especially the timeline and whether to bridge with anything — is a prescriber decision. Bring your weight trend and measurement data from Trends so it's an informed one."],
  ]},
];

// ─── Peptide library (Discover) ─────────────────────────────────────────────────
// evidence: "established" | "emerging" | "investigational"  — drives the badge & honesty
// Bump CURRENT_CHANGELOG_VERSION and add a new entry at the top whenever shipping
// a user-facing feature worth announcing. Entries are shown newest-first.
const CURRENT_CHANGELOG_VERSION = 70;
