function renderSettingsTabContent() {
  const unseenReleases = CHANGELOG.filter(c=>c.version>(state.settings.lastSeenChangelog||0));
  const hasNewUpdate = unseenReleases.length>0;

  const row = (key,icon,label,rightText,rightColor,badge) => `<button class="settings-row" data-detail="${key}" style="width:100%;display:flex;align-items:center;gap:12px;padding:13px 6px;background:transparent;border:none;border-bottom:1px solid var(--border-sub);text-align:left;min-height:44px">
    <span class="nx-settings-icon">${nxSettingsIcon(key)}</span>
    <span style="flex:1;font-size:14px;color:var(--t1)">${label}</span>
    ${badge?`<span style="background:#A78BFA22;color:#A78BFA;font-size:9px;font-weight:700;padding:2px 7px;border-radius:99px;flex-shrink:0">${badge}</span>`:""}
    ${rightText?`<span style="font-size:12px;color:${rightColor||"var(--t4)"};flex-shrink:0">${rightText}</span>`:""}
    <svg class="nx-settings-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
  </button>`;
  const sectionLabel = (t) => `<div class="mono nx-category-eyebrow" style="font-size:9px;color:var(--t5);letter-spacing:1.5px;margin:18px 0 2px;padding:0 6px">${t}</div>`;

  return `
    ${sectionLabel("NOTIFICATIONS")}
    ${row("reminders","🔔","Dose Alerts",state.settings.remindersEnabled?"On":"Off",state.settings.remindersEnabled?"#7DF9C0":"var(--t4)")}
    ${row("phasereminders","📈","Protocol Phase Alerts",state.settings.phaseRemindersEnabled!==false?"On":"Off",state.settings.phaseRemindersEnabled!==false?"#7DF9C0":"var(--t4)")}
    ${sectionLabel("APP")}
    ${row("appupdates","📋","App Updates",hasNewUpdate?null:"Up to date",null,hasNewUpdate?"NEW":null)}
    ${row("units","📐","Units & Preferences",state.settings.weightUnit)}
    ${row("onboarding","👋","Setup & Onboarding")}
    ${sectionLabel("DATA")}
    ${row("health","🍎","Health & Data")}
    ${row("privacy","🔒","Privacy & Data")}
    ${row("backup","💾","Backup & Restore")}
    ${row("datamanagement","⚠️","Data Management")}
    ${row("usage","📊","Shortcut Activity",state.settings.nxUsageEnabled===true?"On":"Off")}
    ${sectionLabel("DEVELOPER")}
    ${row("developer","🧪","Developer Options",isDemoMode()?"Demo Active":null,isDemoMode()?"#F9C87D":null)}
  `;
}

function renderSettingsDetailScreen(key) {
  if (key === "appupdates") return appUpdatesView();
  const titles = {reminders:"Dose Alerts", phasereminders:"Protocol Phase Alerts", units:"Units & Preferences", health:"Health & Data", privacy:"Privacy & Data", backup:"Backup & Restore", datamanagement:"Data Management", usage:"Shortcut Activity", developer:"Developer Options"};
  const backBtn = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
    <button id="settings-detail-back" aria-label="Back to settings" style="color:var(--t2);font-size:24px;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:none;border-radius:10px;cursor:pointer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
    <span style="font-size:17px;font-weight:700;color:var(--t1)">${esc(titles[key]||"Settings")}</span>
  </div>`;
  let content = "";
  if (key==="reminders") content = renderRemindersDetail();
  else if (key==="phasereminders") content = renderPhaseRemindersDetail();
  else if (key==="units") content = renderUnitsDetail();
  else if (key==="health") content = nxHealthImportContext() + renderHealthDataDetail();
  else if (key==="privacy") content = renderPrivacyDataDetail();
  else if (key==="backup") content = renderBackupDetail();
  else if (key==="datamanagement") content = renderDataManagementDetail();
  else if (key==="usage") content = nxUsageSettingsView();
  else if (key==="developer") content = renderDeveloperDetail();
  return backBtn + content;
}

function renderPhaseRemindersDetail() {
  const enabled = state.settings.phaseRemindersEnabled!==false;
  return `<div style="padding:16px 18px;background:var(--surface);border:1px solid var(--border-sub);border-radius:12px;margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:12px">
      <span style="font-size:22px">📈</span>
      <div style="flex:1"><div style="font-size:14px;color:var(--t1);font-weight:600">Protocol Phase Alerts</div><div style="font-size:11px;color:var(--t4);margin-top:2px">${enabled?"On — phase starts, changes and protocol-end reviews":"Off — no protocol schedule alerts"}</div></div>
      ${enabled
        ? `<button id="disablephaserem" style="background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:7px 14px;font-size:12px">Turn off</button>`
        : `<button id="enablephaserem" style="background:#7DF9C018;border:1px solid #7DF9C044;color:#7DF9C0;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:600">Enable</button>`}
    </div>
  </div>
  <div style="font-size:11px;color:var(--t5);line-height:1.6;padding:0 4px">
    These are <b>in-app alerts only</b> — Nexus can't send background/push notifications while closed in this build, so alerts appear in Needs Attention when you open the app. Reminders appear 7, 3 or 1 day before applicable phase changes, when Phase 1 or another phase starts, and 7 or 1 day before a protocol's scheduled end. When an active protocol's schedule has elapsed, a review alert appears until dismissed, snoozed or resolved by updating its status. An elapsed schedule is <b>not</b> automatically marked Completed, and no dose or history is changed. Paused protocols don't generate reminders. Dates are derived from each protocol's saved phases and pause adjustments.
  </div>`;
}

function renderRemindersDetail() {
  return `<div style="padding:16px 18px;background:var(--surface);border:1px solid var(--border-sub);border-radius:12px">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:${state.settings.remindersEnabled?12:0}px">
      <span style="font-size:22px">🔔</span>
      <div style="flex:1"><div style="font-size:14px;color:var(--t1);font-weight:600">Dose Alerts</div><div style="font-size:11px;color:var(--t4);margin-top:2px">${state.settings.remindersEnabled?"On — fires when you open the app on dose day":"Off — get notified in-app when your next dose is due"}</div></div>
      ${state.settings.remindersEnabled
        ? `<button id="disablerem" style="background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:7px 14px;font-size:12px">Turn off</button>`
        : `<button id="enablerem" style="background:#7DF9C018;border:1px solid #7DF9C044;color:#7DF9C0;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:600">Enable</button>`}
    </div>
    <p style="font-size:12px;line-height:1.55;color:var(--t2);margin:12px 0 0">Dose alerts only appear while Nexus is open. Enabling asks your browser for notification permission; you can decline and still use logging, schedules and your saved records. Nexus does not send background push alerts in this web build.</p>
    ${state.settings.remindersEnabled ? `
    <div style="background:var(--surface-2);border-radius:10px;padding:10px 12px">
      ${Object.entries(allPeptides()).filter(([,d])=>(d.doses||[]).length&&(d.status||"active")==="active").map(([n,d])=>{
        const ds2=getDoseStatus(n,d);
        const col=ds2.status==="overdue"?"#ff7c7c":["due_now","due_later_today"].includes(ds2.status)?"#F9C87D":"var(--t3)";
        const label=ds2.status==="overdue"?`${ds2.hoursLate||0}h overdue`:ds2.status==="due_now"?"due now":ds2.status==="due_later_today"?"due later today":ds2.status==="taken_today"?"taken today":ds2.status==="skipped"?"skipped":ds2.nextDueStr?`in ${Math.max(0,Math.ceil((safeDate(ds2.nextDueStr).getTime()-Date.now())/86400000))}d`:"—";
        return `<div style="display:flex;align-items:center;gap:8px;padding:5px 0"><div style="width:6px;height:6px;border-radius:50%;background:${cfg(n).color};flex-shrink:0"></div><span style="font-size:12px;color:var(--t2);flex:1">${esc(n)}</span><span style="font-size:11px;color:${col};font-weight:600">${label}</span></div>`;
      }).join("")}
      <div style="font-size:10px;color:var(--t5);margin-top:8px;line-height:1.4">⚠ In-app only: alerts fire when you open the app. They won't wake a closed phone — that requires a native app.</div>
    </div>` : ""}
  </div>`;
}

function renderUnitsDetail() {
  return `<div style="padding:4px 4px;background:var(--surface);border:1px solid var(--border-sub);border-radius:12px;overflow:hidden">
    <div style="display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-bottom:1px solid var(--border-sub)">
      <span style="font-size:13px;color:var(--t2)">Weight unit</span>
      <button id="wunit" style="background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:6px 14px;font-size:12px;font-weight:600;min-height:44px;min-width:54px">${state.settings.weightUnit}</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:13px 12px;border-bottom:1px solid var(--border-sub)">
      <span style="font-size:13px;color:var(--t2)">Measurement unit</span>
      <button id="munit-toggle" style="background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:6px 14px;font-size:12px;font-weight:600;min-height:44px;min-width:54px">${state.settings.measureUnit}</button>
    </div>
    <div style="padding:13px 12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <span style="font-size:13px;color:var(--t2)">My day rolls over at</span>
        <select id="dayrollover" style="background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;min-height:44px;max-width:100%">
          ${[0,1,2,3,4,5,6].map(h=>`<option value="${h}"${(Number(state.settings.dayRolloverHour)||0)===h?" selected":""}>${h===0?"Midnight (default)":h+":00 AM"}</option>`).join("")}
        </select>
      </div>
      <div style="font-size:11px;color:var(--t5);line-height:1.5;margin-top:8px">For bedtime doses taken after midnight. A shot logged at, say, 12:40 AM counts toward the day you were still in, so it doesn't look like you missed that day — the time itself is saved exactly as you took it. Applies to every compound.</div>
    </div>
  </div>`;
}

function renderHealthDataDetail() {
  const importedCount = ["macroLogs","weightLogs","activityLogs","measurementLogs"].reduce((a,k)=>{
    const isImport=r=>r.sourceType||r.notes?.includes("Apple Health")||r.notes==="Health Auto Export"||r.note==="Apple Health";
    return a + (state[k]||[]).filter(isImport).length;
  },0);
  return `<div style="padding:16px 18px;background:var(--surface);border:1px solid var(--border-sub);border-radius:12px;margin-bottom:12px">
    <div style="font-size:14px;color:var(--t1);font-weight:600;margin-bottom:4px">Apple Health Import</div>
    <div style="font-size:11.5px;color:var(--t4);line-height:1.5;margin-bottom:12px">Import steps, HRV, resting heart rate, weight, macros, and more from an Apple Health CSV or XML export.</div>
    <button id="imp-health" style="width:100%;background:#FF6B6B18;border:1px solid #FF6B6B44;color:#FF9CC8;border-radius:10px;padding:10px;font-size:13px;font-weight:600">🍎 Import Health Data</button>
  </div>
  <div style="font-size:11px;color:var(--t5);padding:0 4px">${importedCount} imported health record${importedCount===1?"":"s"} currently stored. Automatic sync isn't available in this browser-based build — imports are manual for now.</div>`;
}

function renderPrivacyDataDetail() {
  const card=(title,body)=>`<section class="nx-privacy-card"><h3>${title}</h3><p>${body}</p></section>`;
  return `<p style="font-size:12px;line-height:1.6;color:var(--t2)">Understand where Nexus keeps your records, when permissions are requested, and how backups work.</p>
    ${card("Stored in this browser", "The web app stores logs, profile, schedules, and inventory in this browser’s local storage. They are not automatically synchronized with other devices. Clearing website data, using private browsing or switching browsers can make saved records unavailable.")}
    ${card("Export and restore", "Export JSON backups from Backup & Restore before changing devices. Restoring previews a file and requires explicit confirmation because it replaces existing browser records. Backup files contain personal information; store them securely.")}
    ${card("Permission choices", "Dose Alerts request browser notification permission only when you choose Enable. You can decline and continue using Nexus. Apple Health is imported manually from a file that you choose, not through direct account access.")}
    ${card("Online resources", "Loading Nexus uses the web host and its assets, including a Google Fonts stylesheet. Do not assume every request stays on your device. Native App Store or Play Store privacy declarations require a separate verified audit.")}
    <div class="nx-privacy-footnote">Nexus is a personal record-keeping tool, not an emergency alert service or a substitute for professional medication instructions.</div>`;
}
function renderBackupDetail() {
  return `<div style="padding:16px 18px;background:var(--surface);border:1px solid var(--border-sub);border-radius:12px">
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <button id="exp" style="flex:1;min-width:120px;background:var(--surface-2);border:1px solid var(--border);color:var(--t3);border-radius:8px;padding:10px 12px;font-size:13px;font-weight:600">↓ Export Backup</button>
      <button type="button" id="nx-import-open" style="flex:1;min-width:120px;min-height:44px;text-align:center;background:var(--surface-2);border:1px solid var(--border);color:var(--t2);border-radius:8px;padding:10px 12px;font-size:13px;font-weight:600">↑ Import Backup</button><input id="imp" type="file" accept=".json,application/json" hidden>
    </div>
    <div style="font-size:11px;color:var(--t5);line-height:1.5">Saved in this browser, not automatically synced. Export before changing devices or clearing website data. Import previews the file and requests confirmation before replacing records.</div>
  </div>`;
}

function renderDataManagementDetail() {
  const rows = [
    ["del-health-all","🏥 Remove all health data","Macros, weight, activity, measurements",false],
    ["del-health-imported","📥 Remove all imported health data","Keeps manual entries — removes CSV & XML imports",false],
    ["del-activity","📊 Remove activity & step data","Clears all activity logs (step counts, HR, HRV, etc.)",false],
    ["del-doses","💉 Remove all dose history","Keeps protocols, removes all logged doses",false],
    ["del-logs","📋 Remove all daily check-ins","Clears mood, symptom, and note logs",false],
    ["del-stash","📦 Remove all stash data","Clears all kit and supply records",false],
    ["del-workouts","🏋️ Remove workout sessions","Clears imported workout data only",false],
  ];
  return `<div class="mono" style="font-size:9px;color:var(--t5);letter-spacing:1.5px;margin-bottom:8px;padding:0 4px">DATA TYPES</div>
  <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:22px">
    ${rows.map(([id,label,sub])=>`<button id="${id}" style="width:100%;padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:12px;text-align:left">
      <div style="font-weight:600">${label}</div>
      <div style="font-size:10px;color:var(--t5);margin-top:2px">${sub}</div>
    </button>`).join("")}
  </div>
  <div class="mono" style="font-size:9px;color:#ff4d4d99;letter-spacing:1.5px;margin-bottom:8px;padding:0 4px">DANGER ZONE</div>
  <button id="nuke-data" style="width:100%;padding:10px 12px;border-radius:10px;background:#ff4d4d18;border:1px solid #ff4d4d44;color:#ff4d4d;font-size:12px;text-align:left">
    <div style="font-weight:600">🗑️ Remove ALL data</div>
    <div style="font-size:10px;color:var(--t5);margin-top:2px">Complete reset — cannot be undone</div>
  </button>`;
}

function renderDeveloperDetail() {
  const storageBytes = (() => { try { return new Blob([localStorage.getItem(STORE_KEY)||""]).size; } catch(e) { return 0; } })();
  const storageKb = (storageBytes/1024).toFixed(1);
  const kitCount = (state.supplies||[]).length;
  const vialCount = (state.supplies||[]).reduce((a,s)=>a+((s.vials||[]).length||0),0);
  return `
    <div class="mono" style="font-size:9px;color:var(--t4);letter-spacing:1.5px;margin-bottom:8px">DEMO</div>
    <button id="open-demo-mode" style="width:100%;padding:12px;border-radius:10px;background:${isDemoMode()?"#F9C87D22":"var(--surface-2)"};border:1px solid ${isDemoMode()?"#F9C87D55":"var(--border-sub)"};color:${isDemoMode()?"#F9C87D":"var(--t3)"};font-size:13px;font-weight:600;margin-bottom:20px">${isDemoMode()?"🧪 Demo Mode Active — Change / Exit":"🧪 Developer Demo Mode"}</button>

    <div class="mono" style="font-size:9px;color:var(--t4);letter-spacing:1.5px;margin-bottom:8px">TESTING</div>
    <button id="load-multikit-test" style="width:100%;padding:12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:13px;font-weight:600;margin-bottom:6px;text-align:left">🧪 Load multi-kit test scenario<div style="font-size:11px;color:var(--t5);font-weight:400;margin-top:2px">Creates a throwaway test compound with two kits (30mg + 10mg) both open at once — try the "open a second kit" confirmation, the Log Dose vial picker, and remembered-choice behavior without touching your real inventory</div></button>
    <div style="font-size:10px;color:var(--t5);margin-bottom:20px">Uses a dedicated test compound name — never your real kits. Delete both kits from Stash when you're done (Manage kit → Delete).</div>

    <div class="mono" style="font-size:9px;color:var(--t4);letter-spacing:1.5px;margin-bottom:8px">DATA REPAIR</div>
    <button id="open-reconciliation" style="width:100%;padding:12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:13px;font-weight:600;margin-bottom:6px;text-align:left">⚖️ Inventory Reconciliation<div style="font-size:11px;color:var(--t5);font-weight:400;margin-top:2px">Checks every kit's starting amount against administered + prepared + outflow + remaining — flags anything that doesn't balance, without changing any data</div></button>
    <button id="force-vial-repair" style="width:100%;padding:12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:13px;font-weight:600;margin-bottom:6px;text-align:left">🔧 Re-run vial data repair<div style="font-size:11px;color:var(--t5);font-weight:400;margin-top:2px">Manually re-checks every kit for missing vial numbers, mis-ordered sequence, or orphaned history — same checks that already run automatically, forced to run again now</div></button>
    <div style="font-size:10px;color:var(--t5);margin-bottom:20px">${kitCount} kit${kitCount===1?"":"s"} · ${vialCount} tracked vial${vialCount===1?"":"s"}</div>

    <div class="mono" style="font-size:9px;color:var(--t4);letter-spacing:1.5px;margin-bottom:8px">DIAGNOSTICS</div>
    <div style="display:flex;gap:8px;margin-bottom:6px">
      <button id="export-debug-state" style="flex:1;padding:11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:12px;font-weight:600">⬇ Export Raw State (.json)</button>
      <button id="copy-debug-state" style="flex:1;padding:11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-sub);color:var(--t3);font-size:12px;font-weight:600">📋 Copy to Clipboard</button>
    </div>
    <div style="font-size:10px;color:var(--t5);margin-bottom:20px">Local storage in use: ${storageKb} KB. Includes everything except the currently-visible demo data, if demo mode is active.</div>

    <div class="mono" style="font-size:9px;color:var(--t4);letter-spacing:1.5px;margin-bottom:8px">BUILD</div>
    <div style="font-size:12px;color:var(--t3);margin-bottom:20px">Nexus · Changelog v${CURRENT_CHANGELOG_VERSION}</div>

    <div class="mono" style="font-size:9px;color:#ff7c7c;letter-spacing:1.5px;margin-bottom:8px">DANGER ZONE</div>
    <button id="dev-reset-all" style="width:100%;padding:12px;border-radius:10px;background:#ff7c7c0d;border:1px solid #ff7c7c33;color:#ff7c7c;font-size:13px;font-weight:600">🗑 Erase All Local Data</button>
  `;
}

// Creates a safe, disposable scenario for testing multi-kit behavior: one kit already
// open (30mg/vial), one still sealed (10mg/vial) — so opening the second one exercises
// confirmOpenIfOtherKitOpen for real, and once both are open, Log Dose exercises the
// "WHICH VIAL" picker and remembered-choice defaulting. Uses a dedicated test compound
// name specifically so it can never collide with or affect a real tracked compound.
const MULTIKIT_TEST_NAME = "Test Multi-Kit Peptide";
async function loadMultiKitTestScenario() {
  // Wipe any previous run of this test first, so re-running it doesn't pile up kits.
  state.supplies = (state.supplies||[]).filter(s=>s.name!==MULTIKIT_TEST_NAME);
  if (state.customPeptides) delete state.customPeptides[MULTIKIT_TEST_NAME];
  if (state.lastSourceKit) delete state.lastSourceKit[MULTIKIT_TEST_NAME];

  const kitA = {
    id: uid(), name: MULTIKIT_TEST_NAME, totalVials: 1, vialMg: 30, activeKit: true,
    reconDate: localDatetime(), bacMl: 3,
    vials: [{ id: uid(), status: "open", vialMg: 30, remainingMg: 22, reconDate: localDatetime() }],
  };
  const kitB = {
    id: uid(), name: MULTIKIT_TEST_NAME, totalVials: 1, vialMg: 10, activeKit: false,
    vials: [{ id: uid(), status: "sealed", vialMg: 10, remainingMg: 10 }],
  };
  state.supplies = [...(state.supplies||[]), kitA, kitB];
  state.customPeptides = state.customPeptides || {};
  state.customPeptides[MULTIKIT_TEST_NAME] = { status: "active", scheduleDays: 1, doses: [] };
  if(!await nexusCommitCurrentState())return;
  tab = "stash";
  render();
  showUndoToast(`Test scenario loaded — ${esc(MULTIKIT_TEST_NAME)} (30mg kit open, 10mg kit sealed) · Remove`, async () => {
    state.supplies = (state.supplies||[]).filter(s=>s.name!==MULTIKIT_TEST_NAME);
    if (state.customPeptides) delete state.customPeptides[MULTIKIT_TEST_NAME];
    if (state.lastSourceKit) delete state.lastSourceKit[MULTIKIT_TEST_NAME];
    if(!await nexusCommitCurrentState())return;render();
  });
}

async function forceVialRepairModal() {
  const kits = state.supplies||[];
  let touched = 0;
  kits.forEach(kit=>{
    if (!kit.vials) return; // nothing migrated yet for this kit — ensureKitVials will handle it normally on next access
    const before = JSON.stringify(kit.vials);
    kit._vialsBackfilled = false; kit._vialsSeqOrderRepaired = false; kit._vialsRepaired = false;
    ensureKitVials(kit);
    if (JSON.stringify(kit.vials) !== before) touched++;
  });
  if(!await nexusCommitCurrentState())return;render();
  const c = touched>0 ? "#7DF9C0" : "var(--t3)";
  const m = openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <span class="mono" style="font-size:13px;color:${c};letter-spacing:1.5px">REPAIR COMPLETE</span>
      <button id="x" style="color:var(--t4);font-size:18px">✕</button>
    </div>
    <div style="font-size:14px;color:var(--t1);margin-bottom:8px">${touched>0 ? `Fixed ${touched} kit${touched===1?"":"s"}.` : "Nothing needed fixing."}</div>
    <div class="hint">Every kit's vial records were re-checked for missing numbers, backwards ordering, and orphaned history, and corrected in place. Nothing was deleted or reset.</div>
  `, c);
  m.querySelector("#x").onclick = closeModal;
}

function devResetAllModal() {
  const m = openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <span class="mono" style="font-size:13px;color:#ff7c7c;letter-spacing:1.5px">ERASE ALL LOCAL DATA</span>
      <button id="x" style="color:var(--t4);font-size:18px">✕</button>
    </div>
    <div style="font-size:14px;color:var(--t1);font-weight:600;margin-bottom:10px">This cannot be undone.</div>
    <div class="hint" style="margin-bottom:20px">Every compound, dose, kit, vial, prepared syringe, check-in, and setting will be permanently deleted from this device. If you want a copy first, use Export Raw State above, or Backup & Restore.</div>
    <label class="field-label">Type ERASE to confirm</label>
    <input id="erase-confirm" class="inp" style="margin-bottom:16px">
    <div style="display:flex;gap:8px">
      <button id="cancel" style="flex:1;padding:11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);color:var(--t2);font-size:13px">Cancel</button>
      <button id="confirm" style="flex:1;padding:11px;border-radius:10px;background:#ff7c7c;color:#000;font-weight:700;font-size:13px">Erase Everything</button>
    </div>
  `, "#ff7c7c");
  m.querySelector("#x").onclick = closeModal;
  m.querySelector("#cancel").onclick = closeModal;
  m.querySelector("#confirm").onclick = async () => {
    if (m.querySelector("#erase-confirm").value.trim().toUpperCase()!=="ERASE") return;
    const button=m.querySelector("#confirm");button.disabled=true;
    try {if(await nexusEraseSavedState())location.reload();else button.disabled=false;}
    catch(e){console.error("Nexus erase failed",e);showSaveWarning();button.disabled=false;}
  };
}

// ── SUPPLEMENTS tab: searchable vertical list ────────────────────────────────
function renderSupplementsTabContent() {
  const all = state.settings.supplements||[];
  const q = (state._supplementSearch||"").trim().toLowerCase();
  const filtered = q ? all.filter(s=>s.toLowerCase().includes(q)) : all;

  return `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px">
    <span style="font-size:15px;font-weight:700;color:var(--t1)">Supplements</span>
    <span style="font-size:12px;color:var(--t4)">${all.length} supplement${all.length===1?"":"s"}</span>
  </div>
  ${all.length?`<input id="supp-search" class="inp" placeholder="Search supplements" value="${esc(state._supplementSearch||"")}" style="margin-bottom:12px" aria-label="Search supplements">`:""}
  <div style="background:var(--surface);border:1px solid var(--border-sub);border-radius:12px;overflow:hidden;margin-bottom:14px">
    ${filtered.length?filtered.map((s,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:12px;min-height:44px;${i<filtered.length-1?"border-bottom:1px solid var(--border-sub)":""}">
      <span style="flex:1;font-size:13.5px;color:var(--t2)">${esc(s)}</span>
      <button class="del-supp" data-name="${esc(s)}" aria-label="Remove ${esc(s)}" style="color:var(--t5);font-size:14px;padding:10px 12px;min-height:44px;min-width:44px">✕</button>
    </div>`).join(""):`<div style="text-align:center;padding:24px;color:var(--t5);font-size:12px">${q?"No matches":"No supplements added yet"}</div>`}
  </div>
  <div style="display:flex;gap:8px;margin-bottom:10px">
    <input id="new-supp" class="inp" placeholder="e.g. Metamucil, Vitamin C" style="flex:1;padding:10px;font-size:13px">
    <button id="add-supp" class="nx2-supp-add">Add</button>
  </div>
  <p class="nx2-supp-catalogue-note">Your supplement list is saved locally. Existing daily history stays intact when you edit this list.</p>`;
}

function exportData() {
  const clean={...state};
  ['_recon','_weekOff','_guideOpen','_addingPep','_trendsOpen','_monthOff','_calSub','_discoverSearch','_aminoLoading','_aminoSub','_learnSub','_stashSort','_homeFilter','_intelReturn','_todayExpandedCompounds','_homeView','_allStatusFilter'].forEach(k=>delete clean[k]);
  const blob=new Blob([JSON.stringify(clean,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  const name=(state.profile.name||"peptide").toLowerCase().replace(/\s+/g,"-");
  const days=state.profile.startDate?Math.floor((Date.now()-new Date(state.profile.startDate).getTime())/86400000):0;
  a.href=url; a.download=`${name}-protocol-day${days}-${localDate()}.json`; a.click(); URL.revokeObjectURL(url);
}
function importAppleHealth(e) {
  const file = e.target.files[0]; if(!file) return;
  e.target.value = "";
  const sizeMB = (file.size/1024/1024).toFixed(1);

  openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
    <span class="mono" style="font-size:13px;color:#FF9CC8;letter-spacing:1.5px">🍎 APPLE HEALTH IMPORT</span>
    <button id="x" style="color:var(--t4);font-size:18px">✕</button>
  </div>
  <div style="font-size:13px;color:var(--t2);margin-bottom:8px">File: <b>${esc(file.name)}</b> (${sizeMB} MB)</div>
  <div style="font-size:12px;color:var(--t4);margin-bottom:16px;line-height:1.6">Imports: <b style="color:var(--t2)">Weight · Resting HR · HRV · Calories · Protein · Carbs · Fat · Steps · Active Energy · Resting Energy</b>. Processed in chunks.</div>
  <div style="display:flex;gap:8px;margin-bottom:14px">
    <div style="flex:1"><label class="field-label">FROM DATE (optional)</label><input id="ah-from" type="date" class="inp"></div>
    <div style="flex:1"><label class="field-label">TO DATE</label><input id="ah-to" type="date" class="inp" value="${localDate()}"></div>
  </div>
  <div id="ah-progress" style="height:4px;background:var(--surface-3);border-radius:2px;margin-bottom:10px;display:none"><div id="ah-bar" style="height:100%;background:#FF9CC8;border-radius:2px;width:0%;transition:width 0.2s"></div></div>
  <div id="ah-status" style="font-size:12px;color:var(--t4);min-height:18px;margin-bottom:14px"></div>
  <button id="ah-go" class="btn-primary" style="background:#FF9CC8;color:#1a1728">Parse &amp; Import</button>
  `,"#FF9CC8");

  document.querySelector(".modal #x").onclick = closeModal;
  document.querySelector(".modal #ah-go").onclick = () => {
    const fromVal = document.querySelector(".modal #ah-from").value;
    const toVal   = document.querySelector(".modal #ah-to").value;
    const fromDate = fromVal ? fromVal : null;
    const toDate   = toVal   ? toVal   : localDate();
    const status   = document.querySelector(".modal #ah-status");
    const bar      = document.querySelector(".modal #ah-bar");
    const prog     = document.querySelector(".modal #ah-progress");
    prog.style.display = "block";
    status.textContent = "Reading…";
    document.querySelector(".modal #ah-go").disabled = true;

    // Chunked read — 2MB at a time to avoid OOM
    const CHUNK = 2 * 1024 * 1024;
    const total = file.size;
    let offset = 0;
    let tail = ""; // carry-over between chunks for split records
    const results = { weights:{}, restingHR:{}, hrv:{}, calories:{}, protein:{}, carbs:{}, fat:{}, steps:{}, activeEnergy:{}, restingEnergy:{} };

    const recordRe = /<Record\s[^>]+\/>/g;

    const inRange = d => (!fromDate || d >= fromDate) && (!toDate || d <= toDate);

    const processChunk = text => {
      const combined = tail + text;
      // Find last complete record boundary to keep tail
      const lastClose = combined.lastIndexOf("/>") + 2;
      const toProcess = combined.slice(0, lastClose);
      tail = combined.slice(lastClose);

      let m;
      recordRe.lastIndex = 0;
      const re = /<Record\s[^>]+\/>/g;
      while((m = re.exec(toProcess)) !== null) {
        const rec = m[0];
        const type = (rec.match(/\btype="([^"]+)"/)   ||[])[1];
        const val  = (rec.match(/\bvalue="([^"]+)"/)  ||[])[1];
        const date = (rec.match(/\bstartDate="([^"]+)"/)  ||[])[1];
        const unit = (rec.match(/\bunit="([^"]+)"/)   ||[])[1];
        if(!type||!date||!val) continue;
        const d = date.slice(0,10);
        if(!inRange(d)) continue;

        if(type==="HKQuantityTypeIdentifierBodyMass") {
          let w = parseFloat(val);
          if(unit==="kg") w = Math.round(w*2.20462*10)/10;
          else w = Math.round(w*10)/10;
          // Keep latest reading per day
          if(!results.weights[d] || date > results.weights[d].date)
            results.weights[d] = {date:d, weight:String(w)};
        } else if(type==="HKQuantityTypeIdentifierRestingHeartRate") {
          if(!results.restingHR[d]) results.restingHR[d] = {date:d, values:[]};
          results.restingHR[d].values.push(parseFloat(val));
        } else if(type==="HKQuantityTypeIdentifierHeartRateVariabilitySDNN") {
          if(!results.hrv[d]) results.hrv[d] = {date:d, values:[]};
          results.hrv[d].values.push(parseFloat(val));
        } else if(type==="HKQuantityTypeIdentifierDietaryEnergyConsumed") {
          if(!results.calories[d]) results.calories[d] = 0;
          results.calories[d] += parseFloat(val); // kcal, sum across meals
        } else if(type==="HKQuantityTypeIdentifierDietaryProtein") {
          if(!results.protein[d]) results.protein[d] = 0;
          results.protein[d] += parseFloat(val); // grams
        } else if(type==="HKQuantityTypeIdentifierDietaryCarbohydrates") {
          if(!results.carbs[d]) results.carbs[d] = 0;
          results.carbs[d] += parseFloat(val);
        } else if(type==="HKQuantityTypeIdentifierDietaryFatTotal") {
          if(!results.fat[d]) results.fat[d] = 0;
          results.fat[d] += parseFloat(val);
        } else if(type==="HKQuantityTypeIdentifierStepCount") {
          if(!results.steps[d]) results.steps[d] = 0;
          results.steps[d] += parseFloat(val);
        } else if(type==="HKQuantityTypeIdentifierActiveEnergyBurned") {
          if(!results.activeEnergy[d]) results.activeEnergy[d] = 0;
          results.activeEnergy[d] += parseFloat(val); // kcal
        } else if(type==="HKQuantityTypeIdentifierBasalEnergyBurned") {
          if(!results.restingEnergy[d]) results.restingEnergy[d] = 0;
          results.restingEnergy[d] += parseFloat(val); // kcal
        }
      }
    };

    const reader = new FileReader();
    const readNext = () => {
      if(offset >= total) { finish(); return; }
      const slice = file.slice(offset, offset + CHUNK);
      reader.readAsText(slice);
    };

    reader.onload = ev => {
      processChunk(ev.target.result);
      offset += CHUNK;
      const pct = Math.min(100, Math.round(offset/total*100));
      bar.style.width = pct + "%";
      status.textContent = `Processing… ${pct}% (${(offset/1024/1024).toFixed(0)}/${sizeMB} MB)`;
      // Yield to UI thread before next chunk
      setTimeout(readNext, 0);
    };

    reader.onerror = () => { status.innerHTML = `<span style="color:#ff7c7c">Read error — try a smaller date range.</span>`; };

    const finish = () => {
      bar.style.width = "100%";
      status.textContent = "Applying data…";
      setTimeout(async () => {
        const existingWt = new Set(state.weightLogs.map(w=>dayKey(w.date)));
        let wtAdded=0, hrAdded=0, hrvAdded=0, macroAdded=0;

        Object.values(results.weights).forEach(w=>{
          if(!existingWt.has(w.date)){
            state.weightLogs.push({id:uid(), date:w.date, weight:w.weight, note:"Apple Health"});
            wtAdded++;
          }
        });

        // Avg HR/HRV per day — merge into the SAME activityLogs source of truth every
        // other screen reads from (previously this wrote into dailyLog notes text instead,
        // which silently dropped the data entirely on any date with no check-in).
        const hrByDay={}, hrvByDay={};
        Object.values(results.restingHR).forEach(r=>{ hrByDay[r.date]=Math.round(r.values.reduce((a,b)=>a+b,0)/r.values.length); hrAdded++; });
        Object.values(results.hrv).forEach(r=>{ hrvByDay[r.date]=Math.round(r.values.reduce((a,b)=>a+b,0)/r.values.length); hrvAdded++; });

        // Macros — merge into macroLogs, skip days already logged
        const existingMacroDates = new Set(state.macroLogs.map(m=>dayKey(m.date)));
        const allMacroDays = new Set([...Object.keys(results.calories), ...Object.keys(results.protein), ...Object.keys(results.carbs), ...Object.keys(results.fat)]);
        allMacroDays.forEach(date=>{
          if(existingMacroDates.has(date)) return; // don't overwrite manual entries
          const cal = results.calories[date];
          const pro = results.protein[date];
          const carb = results.carbs[date];
          const f   = results.fat[date];
          if(!cal && !pro && !carb && !f) return;
          state.macroLogs.push({
            id: uid(), date,
            calories: cal ? Math.round(cal) : null,
            protein:  pro  ? Math.round(pro)  : null,
            carbs:    carb ? Math.round(carb) : null,
            fat:      f    ? Math.round(f)    : null,
            note: "Apple Health"
          });
          macroAdded++;
        });

        // Activity logs — steps, active/resting energy, resting HR, HRV. Merge into the
        // existing non-workout record for a date rather than skipping the whole date just
        // because SOME record already exists there (e.g. from an earlier steps-only import)
        // — that pattern was silently dropping HRV/RHR on any date already touched.
        let activityAdded = 0;
        const allActivityDays = new Set([
          ...Object.keys(results.steps), ...Object.keys(results.activeEnergy), ...Object.keys(results.restingEnergy),
          ...Object.keys(hrByDay), ...Object.keys(hrvByDay),
        ]);
        if(!state.activityLogs) state.activityLogs = [];
        allActivityDays.forEach(date=>{
          const steps = results.steps[date];
          const active = results.activeEnergy[date];
          const resting = results.restingEnergy[date];
          const restingHR = hrByDay[date];
          const hrv = hrvByDay[date];
          if(steps==null && active==null && resting==null && restingHR==null && hrv==null) return;
          const existing = state.activityLogs.find(a=>dayKey(a.date)===date && !a.isWorkout);
          if(existing){
            if(steps!=null && existing.steps==null) existing.steps = Math.round(steps);
            if(active!=null && existing.activeCalories==null) existing.activeCalories = Math.round(active);
            if(resting!=null && existing.restingEnergy==null) existing.restingEnergy = Math.round(resting);
            if(restingHR!=null && existing.restingHR==null) existing.restingHR = restingHR;
            if(hrv!=null && existing.hrv==null) existing.hrv = hrv;
          } else {
            const entry = {id:uid(), date};
            if(steps!=null) entry.steps = Math.round(steps);
            if(active!=null) entry.activeCalories = Math.round(active);
            if(resting!=null) entry.restingEnergy = Math.round(resting);
            if(restingHR!=null) entry.restingHR = restingHR;
            if(hrv!=null) entry.hrv = hrv;
            state.activityLogs.push(entry);
            activityAdded++;
          }
        });

        if(!await nexusCommitCurrentState())return;
        status.innerHTML = `<span style="color:#7DF9C0">✓ ${wtAdded} weight · ${hrAdded} HR · ${hrvAdded} HRV · ${macroAdded} macro days · ${activityAdded} activity days imported</span>`;
        const btn=document.querySelector(".modal #ah-go");
        if(btn){btn.textContent="Done — Close"; btn.disabled=false; btn.onclick=()=>{closeModal();render();};}
      }, 50);
    };

    readNext();
  };
}



function importData(e) {
  if(_demoActive){e.target.value="";alert("Backup restore is disabled in DEMO.");return;}
  const file=e.target.files&&e.target.files[0];
  e.target.value="";
  if(!file)return;
  if(file.size>50*1024*1024){alert("Backup exceeds the 50 MB review limit. No records changed.");return;}
  const reader=new FileReader();
  reader.onerror=()=>alert("Could not read the backup file. No records changed.");
  reader.onload=ev=>{
    let incoming;
    try{
      incoming=JSON.parse(ev.target.result);
      if(!incoming||typeof incoming!=="object"||Array.isArray(incoming)||
         !incoming.peptides||typeof incoming.peptides!=="object"||Array.isArray(incoming.peptides))
        throw Error("Unsupported backup format");
      for(const field of ["dailyLogs","weightLogs","supplementLogs"])
        if(incoming[field]!=null&&!Array.isArray(incoming[field]))throw Error("Invalid "+field);
    }catch{alert("Not a supported Nexus JSON backup. No records changed.");return;}
    const counts=[
      ["Compounds",Object.keys(incoming.peptides).length],
      ["Check-ins",(incoming.dailyLogs||[]).length],
      ["Weight records",(incoming.weightLogs||[]).length],
      ["Supplement entries",(incoming.supplementLogs||[]).length],
      ["Stash kits",Array.isArray(incoming.supplies)?incoming.supplies.length:0],
      ["Quick Protocol drafts",Array.isArray(incoming.quickPlans)?incoming.quickPlans.length:0]
    ];
    const summary=counts.map(([name,n])=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-sub)"><span>${esc(name)}</span><strong>${n}</strong></div>`).join("");
    openModal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <strong style="font-size:17px;color:var(--t1)">Review backup before restore</strong>
      <button id="nx-import-close" aria-label="Close restore preview" style="min-width:44px;min-height:44px;border:0;background:transparent;color:var(--t1);font-size:22px">×</button></div>
      <p style="font-size:12px;color:var(--t2);line-height:1.6;overflow-wrap:anywhere">File: <strong>${esc(file.name)}</strong>. Import will <b>replace</b> this browser's records; it will not merge them. Export your current records first.</p>
      <div style="font-size:12px;color:var(--t2);margin:12px 0">${summary}</div>
      <label for="nx-restore-word" style="display:block;font-size:12px;font-weight:650;color:var(--t1);margin-bottom:6px">Type RESTORE to confirm</label>
      <input id="nx-restore-word" class="inp" autocomplete="off" autocapitalize="characters" placeholder="RESTORE">
      <p style="font-size:11px;color:var(--t3);margin:8px 0 14px">Nexus saves a local recovery copy before replacement if browser storage permits.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button id="nx-import-cancel" style="flex:1 1 110px;min-height:44px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);color:var(--t1)">Cancel</button>
      <button id="nx-import-confirm" disabled style="flex:1 1 150px;min-height:44px;border:0;border-radius:10px;background:#A78BFA;color:#1A1728;font-weight:700;opacity:.5">Restore backup</button></div>`);
    const box=document.querySelector(".modal");if(!box)return;
    const cancelRestore=()=>{closeModal();document.querySelector("#nx-import-open")?.focus();};
    box.querySelector("#nx-import-close").onclick=cancelRestore;
    box.querySelector("#nx-import-cancel").onclick=cancelRestore;
    const word=box.querySelector("#nx-restore-word"),go=box.querySelector("#nx-import-confirm");
    word.oninput=()=>{go.disabled=word.value.trim()!=="RESTORE";go.style.opacity=go.disabled?".5":"1";};
    go.onclick=async()=>{
      if(word.value.trim()!=="RESTORE")return;
      go.disabled=true;
      try{
        const result=await nexusCommitReviewedRestore(incoming,"manual");
        closeModal();render();
        alert(result.hadRecovery?"Backup restored. A local recovery copy of the previous records was saved.":"Backup restored. No previous saved browser records were available for a recovery copy.");
      }catch(err){
        go.disabled=word.value.trim()!=="RESTORE";
        // Do not attempt a second blind write on failure: storage may have
        // advanced concurrently, or the previous write outcome may be unknown.
        // A recovery copy, if created, remains available to the user.
        // A stale compare-and-swap or uncertain prior transaction is not proof
        // that this device cannot save. Preserve the real storage alert for
        // quota, access and readback failures only.
        if(nexusBackedDoseStorageError(err))showSaveWarning();
        console.error("Backup restore failed",err);
        const reason=String(err?.message||err||"");
        // A stale CAS rejects BEFORE writing, unlike uncertain write/readback
        // failures. Explain the distinction without claiming an uncertain
        // storage outcome succeeded or failed.
        const stale=/Saved data changed|prior write was uncertain|Writes blocked until reloaded/i.test(reason);
        const recoveryFailed=/QuotaExceeded|quota|storage is full/i.test(reason);
        alert(reason.startsWith("Quick Protocol restore blocked:")?reason:stale?
          "Restore blocked: saved browser data changed since this screen loaded, or a previous write is uncertain. Reload, inspect your existing records and backup before another attempt.":
          recoveryFailed?
          "Restore could not be verified because browser storage is full or unavailable. Preserve your JSON backup and check existing records before retrying.":
          "Restore could not be verified. Existing data might have changed; reopen and inspect your records before retrying. Your original JSON file was not modified.");
      }
    };
  };
  reader.readAsText(file);
}
// ─── Profile modal ────────────────────────────────────────────────────────────
const ICONS = {
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  home:'<path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1"/>',
  weekly:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  trends:'<path d="M3 17l6-6 4 4 7-7M14 8h6v6"/>',
  stash:'<path d="M5 8h14l-1 12H6zM9 8V5a3 3 0 016 0v3"/>',
  plans:'<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4"/>',
  protocols:'<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/><line x1="12" y1="13" x2="12" y2="17"/><line x1="10" y1="15" x2="14" y2="15"/>',
  amino:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.6 5.6l2 2M16.4 16.4l2 2M16.4 5.6l-2 2M5.6 18.4l2-2"/>',
  profile:'<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>',
};
function tabbarHTML() {
  const tabs=[["home","Today"],["trends","Trends"],["protocols","Protocol"],["stash","Stash"],["plans","Plans"],["amino","Nexus"]];
  return `<div class="tabbar">${tabs.map(([id,l])=>`<button data-tab="${id}" class="${tab===id?"active":""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]||""}</svg>${l}</button>`).join("")}</div>`;
}

// ── Reusable compound multi-select picker ─────────────────────────────────
function compoundPickerHTML(selected=[], pickerId="cpick") {
  // Blends belong here too (used by Research entries and Protocol Idea notes) — you can
  // absolutely be researching or planning around KLOW by name, same as any compound.
  const ALL = [...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(l=>l.name),...Object.keys(state.customPeptides||{})])].sort();
  const q = (state[`_cpickQ_${pickerId}`]||"").toLowerCase();
  const filtered = q ? ALL.filter(n=>{
    if(n.toLowerCase().includes(q)) return true;
    const lib=LIBRARY.find(l=>l.name===n);
    return (lib?.aliases||[]).some(a=>a.toLowerCase().includes(q));
  }) : ALL;
  return `<div style="margin-bottom:10px">
    <div style="font-size:11px;color:var(--t4);margin-bottom:5px">Compounds${selected.length?` <span style="color:#7DF9C0">(${selected.length} selected)</span>`:""}  <button class="cpick-clear" data-picker="${pickerId}" style="font-size:10px;color:var(--t5);border:none;background:none;text-decoration:underline">${selected.length?"clear all":""}</button></div>
    ${selected.length?`<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px">${selected.map(c=>`<span class="pill cpick-remove" data-name="${esc(c)}" data-picker="${pickerId}" style="background:#7DF9C022;color:#7DF9C0;border:1px solid #7DF9C044;cursor:pointer">${esc(c)} ✕</span>`).join("")}</div>`:""}
    <input class="cpick-search inp" data-picker="${pickerId}" placeholder="🔍 Search compounds…" value="${esc(state[`_cpickQ_${pickerId}`]||"")}" style="width:100%;margin-bottom:6px;padding:7px 10px;font-size:12px">
    <div style="max-height:160px;overflow-y:auto;border:1px solid var(--border-sub);border-radius:8px;background:var(--surface-2)">
      ${filtered.slice(0,5).map(n=>{
        const isSel=selected.includes(n);
        const lib=LIBRARY.find(l=>l.name===n);
        const alias=lib?.aliases?.[0]||"";
        return `<button class="cpick-item" data-name="${esc(n)}" data-picker="${pickerId}" style="width:100%;text-align:left;padding:8px 12px;border:none;border-bottom:1px solid var(--surface-3);background:${isSel?"#7DF9C012":"transparent"};color:${isSel?"#7DF9C0":"var(--t2)"};font-size:12px">
          <span style="font-weight:${isSel?"600":"400"}">${isSel?"✓ ":""}${esc(n)}</span>${alias?`<span style="font-size:10px;color:var(--t5);margin-left:6px">${esc(alias)}</span>`:""}
        </button>`;
      }).join("")}
      ${filtered.length>5?`<div style="padding:8px 12px;font-size:11px;color:var(--t5)">Type to narrow · ${filtered.length} matches</div>`:""}
      ${filtered.length===0?`<div style="padding:8px 12px;font-size:11px;color:var(--t5)">No match. <button class="cpick-custom" data-picker="${pickerId}" data-q="${esc(q)}" style="color:#7DF9C0;background:none;border:none;text-decoration:underline;font-size:11px">Add "${esc(q)}"</button></div>`:""}
      <button type="button" class="cpick-browse-all" data-picker="${pickerId}">View all compounds</button>
    </div>
  </div>`;
}
function wireCompoundPicker(container, selected, pickerId, onChange) {
  container.querySelectorAll(`.cpick-item[data-picker="${pickerId}"]`).forEach(b=>b.onclick=()=>{
    const n=b.dataset.name, i=selected.indexOf(n);
    if(i>=0) selected.splice(i,1); else selected.push(n);
    onChange(selected);
  });
  container.querySelectorAll(`.cpick-remove[data-picker="${pickerId}"]`).forEach(b=>b.onclick=()=>{
    const i=selected.indexOf(b.dataset.name); if(i>=0) selected.splice(i,1);
    onChange(selected);
  });
  const cl=container.querySelector(`.cpick-clear[data-picker="${pickerId}"]`); if(cl) cl.onclick=()=>{ selected.length=0; onChange(selected); };
  const s=container.querySelector(`.cpick-search[data-picker="${pickerId}"]`); if(s) s.oninput=()=>{ state[`_cpickQ_${pickerId}`]=s.value; onChange(selected); };
  const browse=container.querySelector(`.cpick-browse-all[data-picker="${pickerId}"]`);
  if(browse)browse.onclick=()=>{
    const modal=container.closest(".modal");
    if(!modal)return;
    const opts=[...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(l=>l.name),...Object.keys(state.customPeptides||{})])].sort().map(name=>({name,value:name}));
    nexusBrowseAllCompounds(modal,opts,option=>{
      const i=selected.indexOf(option.name);
      if(i<0)selected.push(option.name);else selected.splice(i,1);
      state[`_cpickQ_${pickerId}`]="";
      onChange(selected);
    });
  };
  const cc=container.querySelector(`.cpick-custom[data-picker="${pickerId}"]`); if(cc) cc.onclick=()=>{
    const name=(cc.dataset.q||"").trim(); if(!name) return;
    if(!selected.includes(name)) selected.push(name);
    state[`_cpickQ_${pickerId}`]="";
    onChange(selected);
  };
}

// ── Protocol Builder ─────────────────────────────────────────────────────────
const ROUTES = ["SubQ","IM","Oral","Nasal","Topical"];
const DAYS_OF_WEEK = ["S","M","T","W","T","F","S"];

const PROTO_GOALS = [
  {id:"weight_loss",label:"Weight Loss",icon:"📉",desc:"GLP-1s, metabolic support"},
  {id:"recovery",label:"Recovery / Injury",icon:"🦴",desc:"BPC-157, TB-500, peptide repair"},
  {id:"longevity",label:"Longevity",icon:"🧬",desc:"Epithalon, MOTS-c, anti-aging"},
  {id:"performance",label:"Performance",icon:"⚡",desc:"GH peptides, MOTS-c, IGF"},
  {id:"hormonal",label:"Hormonal / Wellness",icon:"🌸",desc:"Kisspeptin, PT-141, Oxytocin"},
  {id:"cognitive",label:"Cognitive / Mood",icon:"🧠",desc:"Selank, Semax, Cerebrolysin"},
  {id:"skin_hair",label:"Skin & Hair",icon:"✨",desc:"GHK-Cu, AHK-Cu, BPC-157"},
  {id:"custom",label:"Custom",icon:"🔬",desc:"Build from scratch"},
];

const PROTO_TEMPLATES = {
  weight_loss:[
    {id:"glp1",label:"GLP-1 Titration",desc:"Commonly researched: weekly Retatrutide with dose escalation phases",note:"Explore this template",compounds:[{name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:true,phases:[{type:"dose",durationWeeks:4,dose:"0.5"},{type:"dose",durationWeeks:4,dose:"1"},{type:"dose",durationWeeks:4,dose:"1.5"},{type:"dose",durationWeeks:16,dose:"2"}]}],schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]}},
    {id:"glp1_support",label:"GLP-1 + Support Stack",desc:"Commonly researched: GLP-1 + GHK-Cu for body composition and skin quality",note:"Explore this template",compounds:[{name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:true,phases:[{type:"dose",durationWeeks:8,dose:"1"},{type:"dose",durationWeeks:16,dose:"2"}]},{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"1"}]}],schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack with custom compounds and phases",compounds:[],schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]}},
  ],
  recovery:[
    {id:"wolverine",label:"Wolverine Stack",desc:"Commonly researched: BPC-157 + TB-500 + GHK-Cu for injury recovery",note:"Explore this template",compounds:[{name:"BPC-157",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.5"}]},{name:"TB-500",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"2"}]},{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"1"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
    {id:"bpc_tb",label:"BPC-157 + TB-500",desc:"Commonly researched: two-compound repair stack",note:"Explore this template",compounds:[{name:"BPC-157",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.5"}]},{name:"TB-500",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"2"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
    {id:"bpc_simple",label:"BPC-157 Solo",desc:"Commonly researched: targeted daily BPC-157 for isolated recovery",note:"Explore this template",compounds:[{name:"BPC-157",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.5"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:2,times:["08:00","14:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
  longevity:[
    {id:"longevity_foundation",label:"Longevity Foundation",desc:"Commonly researched: Epithalon burst cycle + MOTS-c + Glutathione",note:"Explore this template",compounds:[{name:"Epithalon",route:"SubQ",unit:"mg",multiPhase:true,phases:[{type:"dose",durationWeeks:2,dose:"5"},{type:"rest",durationWeeks:14,dose:""}]},{name:"MOTS-c",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"5"}]},{name:"Glutathione",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"600"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["07:00"]}},
    {id:"mots_solo",label:"MOTS-c Solo",desc:"Commonly researched: mitochondrial and metabolic support",note:"Explore this template",compounds:[{name:"MOTS-c",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"5"}]}],schedule:{type:"Every Other Day",days:[0,2,4,6],dosesPerDay:1,times:["07:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
  cognitive:[
    {id:"clo",label:"CLO / Nootropic Stack",desc:"Commonly researched: Selank + Semax nasal — anxiolytic + cognitive",note:"Explore this template",compounds:[{name:"Selank",route:"Nasal",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.3"}]},{name:"Semax",route:"Nasal",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.3"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
    {id:"selank_solo",label:"Selank Solo",desc:"Commonly researched: anxiety and mood support",note:"Explore this template",compounds:[{name:"Selank",route:"Nasal",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"0.3"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
  performance:[
    {id:"gh_stack",label:"GH Peptide Stack",desc:"Commonly researched: CJC-1295 + Ipamorelin for GH pulse amplification",note:"Explore this template",compounds:[{name:"CJC-1295 no DAC",route:"SubQ",unit:"mcg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"100"}]},{name:"Ipamorelin",route:"SubQ",unit:"mcg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"200"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:2,times:["07:00","22:00"]}},
    {id:"mots_perf",label:"MOTS-c Performance",desc:"Commonly researched: metabolic support for training adaptation",note:"Explore this template",compounds:[{name:"MOTS-c",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:8,dose:"5"}]}],schedule:{type:"Every Other Day",days:[0,2,4,6],dosesPerDay:1,times:["07:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
  skin_hair:[
    {id:"ghk_glow",label:"GHK-Cu Glow Stack",desc:"Commonly researched: GHK-Cu for skin regeneration and hair support",note:"Explore this template",compounds:[{name:"GHK-Cu",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:12,dose:"1"}]}],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["20:00"]}},
    {id:"custom",label:"Start from scratch",desc:"Build your own stack",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
  hormonal:[
    {id:"custom",label:"Start from scratch",desc:"Build your own stack — hormonal protocols vary significantly by individual",compounds:[],schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]}},
  ],
  custom:[
    {id:"custom",label:"Start from scratch",desc:"Build fully custom from the compound library",compounds:[],schedule:{type:"Daily",days:[0,1,2,3,4,5,6],dosesPerDay:1,times:["08:00"]}},
  ],
};

// Stack interaction hints (from library stacks data)
// Interaction types: "clinic"=used in clinics, "compatible"=anecdotal ok, "caution"=anecdotal caution, "avoid"=commonly known avoid
// Source: community/clinic data + Image 1 reference chart. Educational only — not medical advice.
const PEPTIDE_INTERACTIONS = {
  // GH Secretagogue synergies (clinic / well-established)
  "CJC-1295 no DAC|Ipamorelin":   {type:"clinic",    note:"Classic GHRH + GHRP pulse — amplified GH release. Most common secretagogue stack."},
  "CJC+DAC|Ipamorelin":           {type:"clinic",    note:"Long-acting GHRH + GHRP. Less common but used clinically."},
  "GHRP-2|CJC-1295 no DAC":       {type:"clinic",    note:"GHRP-2 + GHRH — strong GH pulse synergy."},
  "GHRP-6|CJC-1295 no DAC":       {type:"clinic",    note:"GHRP-6 + GHRH synergy. Appetite increase expected."},
  "Hexarelin|CJC-1295 no DAC":    {type:"clinic",    note:"Potent GH pulse combination."},
  "Tesamorelin|Ipamorelin":        {type:"clinic",    note:"FDA-approved GHRH analog + GHRP — used in HIV lipodystrophy and off-label."},

  // Recovery / tissue repair (clinic)
  "BPC-157|TB-500":                {type:"clinic",    note:"Classic recovery pairing — BPC-157 for local repair, TB-500 for systemic healing."},
  "BPC-157|GHK-Cu":               {type:"clinic",    note:"Tissue repair + collagen synthesis synergy."},
  "BPC-157|KPV":                   {type:"clinic",    note:"Gut healing combination — both have anti-inflammatory GI actions."},
  "GHK-Cu|TB-500":                 {type:"clinic",    note:"Collagen + actin-sequestering — wound healing stack."},

  // Longevity stacks (clinic/compatible)
  "Epithalon|MOTS-c":              {type:"clinic",    note:"Telomere + mitochondrial longevity — complementary mechanisms."},
  "Epithalon|TA1":                 {type:"clinic",    note:"Pineal + thymic immune modulation — classic longevity clinic stack."},
  "MOTS-c|NAD+":                   {type:"clinic",    note:"Mitochondrial optimization — MOTS-c + NAD+ precursor synergy."},
  "Thymalin|TA1":                  {type:"clinic",    note:"Thymic peptides — complementary immune modulation."},
  "Pinealon|Epithalon":            {type:"clinic",    note:"Pineal gland peptides — used together in longevity protocols."},

  // Cognitive / neuro (compatible)
  "Selank|Semax":                  {type:"clinic",    note:"Anxiolytic + cognitive enhancement — morning Semax / afternoon Selank pattern."},
  "Dihexa|Semax":                  {type:"compatible",note:"Synaptogenesis + BDNF enhancement — experimental cognitive stack."},
  "DSIP|Selank":                   {type:"compatible",note:"Sleep-inducing peptide + anxiolytic — evening calming stack."},
  "PE-22-28|Semax":                {type:"compatible",note:"Antidepressant + cognitive enhancement — anecdotal pairing."},

  // Melanocortin / sexual health (compatible)
  "PT-141|Kisspeptin":             {type:"compatible",note:"Melanocortin + GnRH axis — may amplify libido effects."},
  "Melanotan|HCG":                 {type:"caution",   note:"Both affect gonadal/hormonal axis — monitor testosterone/estrogen. Anecdotal caution."},

  // GHK-Cu combinations
  "GHK-Cu|Retatrutide":            {type:"compatible",note:"Skin/collagen support alongside GLP-1 — no known conflict."},
  "GHK-Cu|Epithalon":             {type:"compatible",note:"Skin + longevity pairing — compatible mechanisms."},

  // Fat-loss / metabolic
  "AOD-9604|Retatrutide":          {type:"compatible",note:"AOD fat-mobilization + GLP-1 appetite suppression — additive fat loss anecdotally."},
  "AOD-9604|Ipamorelin":           {type:"clinic",    note:"Fat loss + GH pulse — commonly used together in body recomp clinics."},
  "AOD-9604|CJC-1295 no DAC":      {type:"clinic",    note:"Fat mobilization + GH pulse — common clinic combination."},

  // HGH-related
  "HGH|Ipamorelin":                {type:"caution",   note:"Exogenous GH + GHRP may over-stimulate — redundant if HGH is already adequate. Use lower doses."},
  "HGH|CJC-1295 no DAC":           {type:"caution",   note:"Exogenous GH + GHRH analog — may suppress natural axis further. Anecdotal caution."},
  "HGH Frag 176-191|Ipamorelin":   {type:"compatible",note:"HGH fragment (fat-only effect) + GHRP — no full HGH overlap."},
  "IGF-1 LR3|Ipamorelin":          {type:"caution",   note:"IGF-1 + GHRP may have redundant downstream effects. Monitor IGF-1 levels."},

  // GHRP redundancy / caution
  "GHRP-2|GHRP-6":                 {type:"caution",   note:"Same receptor mechanism — running two GHRPs rarely adds benefit and increases sides. Choose one."},
  "GHRP-2|Hexarelin":              {type:"caution",   note:"Redundant GHRPs — stacking same-class secretagogues has diminishing returns."},
  "GHRP-6|Hexarelin":              {type:"caution",   note:"Redundant GHRPs — choose one or alternate."},

  // GLP-1 cautions / avoid
  "Retatrutide|GHRP-2":            {type:"caution",   note:"GLP-1/GIP agonist + GHRP — appetite effects may conflict. Anecdotal caution."},
  "Retatrutide|GHRP-6":            {type:"caution",   note:"GLP-1/GIP agonist + GHRP — GI load overlap. Anecdotal caution."},
  "Retatrutide|HGH":               {type:"caution",   note:"GLP-1 + exogenous GH — metabolic complexity. Clinician guidance recommended."},
  "Retatrutide|Hexarelin":          {type:"caution",   note:"GLP-1/GIP + potent GHRP — monitor GH axis and GI symptoms."},

  // Known avoid combinations
  "Melanotan|PT-141":               {type:"avoid",     note:"Both are melanocortin agonists — taking both amplifies receptor stimulation unpredictably. Use one."},
  "CJC+DAC|CJC-1295 no DAC":        {type:"avoid",     note:"Same peptide, different half-lives — redundant, not additive. Use one formulation."},
  "GHRP-2|Kisspeptin":              {type:"caution",   note:"GHRP GH-axis + GnRH-axis activation — anecdotal reports of hormonal imbalance."},
};

// Backwards-compatible STACK_INTERACTIONS for any existing code
const STACK_INTERACTIONS = Object.entries(PEPTIDE_INTERACTIONS).filter(([,v])=>v.type==="clinic"||v.type==="compatible").map(([k,v])=>{const [a,b]=k.split("|");return {a,b,type:v.type==="clinic"?"synergy":"compatible",note:v.note};});

function getInteractions(compounds) {
  const names = compounds.map(c=>c.name);
  const hits = [];
  for(let i=0;i<names.length;i++) for(let j=i+1;j<names.length;j++) {
    const hit = STACK_INTERACTIONS.find(x=>(x.a===names[i]&&x.b===names[j])||(x.a===names[j]&&x.b===names[i]));
    if(hit) hits.push(hit);
  }
  return hits;
}

function stackComplexity(compounds) {
  const n = compounds.length;
  const routes = new Set(compounds.map(c=>c.route));
  if(n<=1) return {label:"Simple",color:"#7DF9C0",score:1};
  if(n<=2&&routes.size<=1) return {label:"Low",color:"#7DF9C0",score:2};
  if(n<=3) return {label:"Medium",color:"#F9C87D",score:3};
  return {label:"High",color:"#ff7c7c",score:4};
}

// Optional draft-only name suggestions, reusable by future Quick Plans.
function nexusProtocolNameSuggestions(proto, style="descriptive") {
  const clean=value=>Array.from(String(value??"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim()).slice(0,80).join("");
  const names=[...new Set((Array.isArray(proto?.compounds)?proto.compounds:[]).map(c=>clean(c?.name)).filter(Boolean))];
  const label=names.length===1?names[0]:names.length===2?names.join(" + "):names.length>2?names.slice(0,2).join(" + ")+" + "+(names.length-2)+" more":"";
  const short=value=>Array.from(clean(value)).slice(0,54).join("").trim();
  const base=short(proto?.goal)||short(label)||"Research";
  const options=style==="creative"?["Project Aurora","Project Solstice","Project Horizon","Project Atlas"]:
    style==="research"?["Research — "+base,base+" / Study Plan",base+" — Research Cycle"]:
    [base+" Protocol",base+" Plan",label&&short(label)!==base?short(label)+" Plan":base+" Cycle"];
  return [...new Set(options.map(clean).filter(Boolean))];
}
function nexusWireProtocolNameSuggestions(root,proto) {
  const input=root.querySelector("#pb-name"),toggle=root.querySelector("#pb-name-suggest"),panel=root.querySelector("#pb-name-panel"),list=root.querySelector("#pb-name-options");
  if(!input||!toggle||!panel||!list)return;
  const modes=[...panel.querySelectorAll("[data-name-style]")];
  let style="descriptive";
  const mark=(el,active)=>{el.setAttribute("aria-pressed",String(active));el.style.borderColor=active?"#A78BFA":"var(--border)";el.style.fontWeight=active?"700":"400";};
  const update=()=>{for(const option of list.children)mark(option,input.value===option.textContent);};
  const paint=()=>{
    modes.forEach(b=>mark(b,b.dataset.nameStyle===style));
    list.replaceChildren();
    nexusProtocolNameSuggestions(proto,style).forEach(name=>{
      const b=document.createElement("button");
      b.type="button";b.className="inp";b.style.cssText="width:100%;min-height:44px;text-align:left;white-space:normal;overflow-wrap:anywhere;padding:10px 12px;cursor:pointer;font-size:13px";
      b.textContent=name;
      b.onclick=()=>{input.value=name;input.dispatchEvent(new Event("input",{bubbles:true}));};
      list.appendChild(b);
    });
    update();
  };
  toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)paint();};
  modes.forEach(b=>b.onclick=()=>{style=b.dataset.nameStyle;paint();});
  input.addEventListener("input",update);
}

function protocolBuilderModal(existing, renewalCompound) {
  let proto = existing ? JSON.parse(JSON.stringify(existing)) : {
    id:uid(), name:"", goalId:"", goal:"", status:"draft", startDate:localDate(),
    compounds:[], schedule:{type:"Weekly",days:[6],dosesPerDay:1,times:["08:00"]}, notes:""
  };

  // A post-dose renewal is a NEW unsaved plan, never a clone of a completed protocol.
  // Only the compound is carried forward; the user must explicitly review all scheduling
  // and dosing fields before activating, and historical records stay untouched.
  if(!existing && renewalCompound) {
    proto.name = renewalCompound + " — New Protocol";
    proto.compounds = [{name:renewalCompound,route:"SubQ",unit:cfg(renewalCompound)?.unit||"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:4,dose:""}]}];
  }

  // Unlike the Mixed Syringe / Combo Dose compound pickers, blends belong here — a
  // protocol's stack is just "what am I taking," and a blend (KLOW, GLOW, etc.) is one
  // named thing you take, not something that needs drawing into yet another syringe.
  // Previously this filtered blends out the same way those two do, which is why KLOW only
  // ever showed up for someone who'd already added it to Stash (picked up via
  // customPeptides as a side effect) rather than being a real, always-available option.
  const ALL_COMPOUNDS = [...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(l=>l.name),...Object.keys(state.customPeptides||{})])].sort();
  let step = existing || renewalCompound ? 2 : 0; // renewal starts at the preselected Stack; no template overwrites
  const STEPS = existing
    ? ["Stack","Schedule","Duration & changes","Review"]
    : ["Goal","Template","Stack","Schedule","Duration & changes","Review"];

  const curStep = () => STEPS[step];
  let advancedPhaseOptions=!!existing&&proto.compounds.some(c=>c.multiPhase||(c.phases||[]).length>1);
  let pendingPhaseRemoval=null;
  let focusedPhase=null;
  const phaseLabel=(ph,pi)=>`${pi+1}. ${ph.type==="rest"?"Rest period":"Dosing phase"}`;
  let builderInlineError="";
  function showBuilderIssue(message){builderInlineError=message;const el=document.getElementById("pb-inline-error");if(el){el.textContent=message;el.hidden=!message;}const cancel=document.getElementById("pb-remove-cancel");if(cancel)cancel.hidden=!pendingPhaseRemoval;}
  // Transient builder-only preference: switching to Weeks must not discard a user's
  // exact date. Never serialize this cache or alter old saved protocol records.
  const exactDateModeCache=new WeakMap();
  const phaseDuration = ph => nexusPhaseDurationDays(ph);
  const phaseStartFor = (c,pi) => (c.phases||[]).slice(0,pi).reduce((day,ph)=>addDays(day,phaseDuration(ph)),proto.startDate||localDate());
  const phaseLastDay = (c,pi) => addDays(phaseStartFor(c,pi),phaseDuration(c.phases[pi])-1);
  const applyExactEnd = (ph,start,lastDay) => {
    const days=nexusCalendarDaysBetween(start,lastDay)+1;
    if(!Number.isInteger(days)||days<1||days>36500)return false;
    ph.durationDays=days; ph.endOnDate=lastDay; return true;
  };

  function rebuildModal() {
    const count = document.getElementById("proto-builder-count");
    if(count) count.textContent = (step+1)+"/"+STEPS.length;
    const b = document.getElementById("proto-builder-body");
    if(b) b.innerHTML=buildStep();
    const issue=document.getElementById("pb-inline-error");if(issue){issue.textContent=builderInlineError;issue.hidden=!builderInlineError;}
    const cancel=document.getElementById("pb-remove-cancel");if(cancel)cancel.hidden=!pendingPhaseRemoval;
    const nav=document.getElementById("proto-builder-nav");
    if(nav) nav.innerHTML=buildNav();
    wireStep();
  }

  function buildNav() {
    const isLast=step===STEPS.length-1;
    const isFirst=step===0;
    return `<div style="display:flex;gap:8px">
      <button id="pb-prev" style="flex:1;padding:11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);color:${isFirst?"var(--t5)":"var(--t2)"};font-size:13px;pointer-events:${isFirst?"none":"auto"}">Back</button>
      ${isLast?`<button id="pb-save-draft" style="flex:1;padding:11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);color:var(--t2);font-size:13px">Save Draft</button>
      <button id="pb-activate" style="flex:1;padding:11px;border-radius:10px;background:#A78BFA;color:#fff;font-size:13px;font-weight:700">▶ Activate</button>`
      :`<button id="pb-next" style="flex:2;padding:11px;border-radius:10px;background:#A78BFA;color:#fff;font-size:13px;font-weight:700">Continue</button>`}
    </div>`;
  }

  function buildStep() {
    const prog = `<div style="display:flex;gap:3px;margin-bottom:14px">${STEPS.map((_,i)=>`<div style="flex:1;height:3px;border-radius:3px;background:${i<=step?"#A78BFA":"var(--border)"}"></div>`).join("")}</div>
    <div style="font-size:10px;color:#A78BFA;letter-spacing:1.5px;margin-bottom:12px" class="mono">STEP ${step+1} — ${curStep().toUpperCase()}</div>`;

    if(curStep()==="Goal") return prog+`
      <div style="font-size:13px;color:var(--t2);margin-bottom:12px">What is the primary purpose of this protocol?</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        ${PROTO_GOALS.map(g=>`<button class="pb-goal" data-id="${g.id}" data-label="${esc(g.label)}" style="padding:12px 14px;border-radius:10px;text-align:left;background:${proto.goalId===g.id?"#A78BFA18":"var(--surface-2)"};border:1px solid ${proto.goalId===g.id?"#A78BFA":"var(--border-sub)"};color:var(--t1)">
          <span style="font-size:16px;margin-right:8px">${g.icon}</span><b>${esc(g.label)}</b>
          <div style="font-size:11px;color:var(--t4);margin-top:2px;margin-left:26px">${esc(g.desc)}</div>
        </button>`).join("")}
      </div>`;

    if(curStep()==="Template") {
      const templates = PROTO_TEMPLATES[proto.goalId] || PROTO_TEMPLATES.weight_loss;
      return prog+`
      <div style="font-size:13px;color:var(--t2);margin-bottom:4px">Choose a starting point:</div>
      <div style="font-size:11px;color:var(--t4);margin-bottom:10px">These are commonly researched stack ideas — not medical recommendations. Always consult a clinician.</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${templates.map(t=>`<button class="pb-tmpl" data-id="${t.id}" style="padding:12px 14px;border-radius:10px;text-align:left;background:${proto._templateId===t.id?"#A78BFA18":"var(--surface-2)"};border:1px solid ${proto._templateId===t.id?"#A78BFA":"var(--border-sub)"};color:var(--t1)">
          <div style="font-weight:600;margin-bottom:2px">${esc(t.label)}</div>
          <div style="font-size:11px;color:var(--t4)">${esc(t.desc)}</div>
          ${t.compounds.length?`<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${t.compounds.map(c=>`<span style="font-size:10px;color:#A78BFA;background:#A78BFA15;padding:1px 6px;border-radius:4px">${esc(c.name)}</span>`).join("")}</div>`:""}
        </button>`).join("")}
      </div>`;
    }

    if(curStep()==="Stack") {
      const cx = stackComplexity(proto.compounds);
      const interactions = getInteractions(proto.compounds);
      const selCards = proto.compounds.map((c,i)=>`<div class="nx-proto-stack-selected" style="background:var(--surface-2);border:1px solid var(--border-sub);border-radius:8px;padding:9px 12px;margin-bottom:6px;display:flex;align-items:center;gap:8px">
        <div style="flex:1;font-size:13px;color:var(--t1)">${esc(c.name)}</div>
        <select class="pb-route" data-idx="${i}" style="font-size:11px;color:var(--t3);background:var(--surface-3);border:1px solid var(--border);border-radius:5px;padding:2px 6px">${ROUTES.map(r=>`<option${c.route===r?" selected":""}>${r}</option>`).join("")}</select>
        <button class="pb-crem" data-idx="${i}" type="button" aria-label="Remove ${esc(c.name)}" style="color:var(--t5);font-size:13px">✕</button>
      </div>`).join("");
      return prog+
      (renewalCompound ? `<div class="hint" role="status" style="margin-bottom:12px">New protocol for ${esc(renewalCompound)}. Your previous protocol and logged doses are unchanged. Review the compound, schedule and dose before saving.</div>` : "")+
      (proto.compounds.length?`
        ${cx.score>=3?`<div style="background:${cx.color}12;border:1px solid ${cx.color}33;border-radius:8px;padding:8px 12px;margin-bottom:8px;font-size:11px;color:${cx.color}">Stack complexity: <b>${cx.label}</b>${cx.score>=4?" — consider isolating effects":""}</div>`:""}
        ${selCards}
        ${interactions.length?`<div style="margin-bottom:8px">${interactions.map(x=>`<div style="font-size:11px;padding:4px 0;color:${x.type==="synergy"?"#7DF9C0":"var(--t3)"}">
          ${x.type==="synergy"?"✦":"✓"} <b>${esc(x.a)} + ${esc(x.b)}</b> — ${esc(x.note)}</div>`).join("")}</div>`:""}`:"")
      +`<div class="nx-proto-compound-search">
        <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.1 4.1"/></svg>
        <input id="pb-csearch" type="search" class="inp" aria-label="Search compounds to add" placeholder="Search compounds…" autocomplete="off">
      </div>
      <div id="pb-clist" style="max-height:150px;overflow-y:auto;border:1px solid var(--border-sub);border-radius:8px;background:var(--surface-2)">
        ${ALL_COMPOUNDS.slice(0,5).map(n=>{const sel=proto.compounds.find(c=>c.name===n);const lib=LIBRARY.find(l=>l.name===n);return`<button class="pb-cadd" data-name="${esc(n)}" style="width:100%;text-align:left;padding:7px 12px;border:none;border-bottom:1px solid var(--surface-3);background:${sel?"#A78BFA10":"transparent"};color:${sel?"#A78BFA":"var(--t2)"};font-size:12px">
          ${sel?"✓ ":""}${esc(n)}${lib?.tags?.length?`<span style="font-size:9px;color:var(--t5);margin-left:6px">${lib.tags.slice(0,2).join(" · ")}</span>`:""}
        </button>`;}).join("")}
      </div><button type="button" id="pb-browse-all" class="nx-proto-browse-all">View all compounds</button>`;
    }

    if(curStep()==="Schedule") {
      const multiComp=proto.compounds.length>1;
      const sameForAll=proto._sameSchedule!==false;
      // Ensure each compound has a schedule
      proto.compounds.forEach(c=>{ if(!c.schedule) c.schedule=JSON.parse(JSON.stringify(proto.schedule)); });

      const schedBlock=(s,ci)=>{
        const dpw=s.dosesPerDay*(s.days?.length||1);
        return`<div class="pb-comp-sched" data-ci="${ci}" style="${ci>-1?"background:var(--surface-3);border-radius:8px;padding:10px;margin-bottom:8px":""}">
          ${ci>-1?`<div style="font-size:11px;font-weight:600;color:#A78BFA;margin-bottom:8px">${esc(proto.compounds[ci]?.name)}</div>`:""}
          <div class="nx-proto-schedule-label">Repeat pattern</div><div class="nx-proto-patterns">
            ${["Daily","Every Other Day","3x/Week","Weekdays","Weekly"].map(sc=>`<button class="pb-sched" data-ci="${ci}" data-s="${sc}" style="min-height:44px;padding:8px 12px;border-radius:99px;font-size:12px;background:${s.type===sc?"#A78BFA22":"transparent"};border:1px solid ${s.type===sc?"#A78BFA":"var(--border)"};color:${s.type===sc?"#A78BFA":"var(--t3)"}">${sc}</button>`).join("")}
          </div>
          <div class="nx-proto-schedule-label">Days of the week</div><div class="nx-proto-days">
            ${DAYS_OF_WEEK.map((d,i)=>`<button class="pb-day" data-ci="${ci}" data-i="${i}" style="width:44px;height:44px;border-radius:50%;font-size:12px;font-weight:600;background:${(s.days||[]).includes(i)?"#A78BFA":"var(--surface-2)"};color:${(s.days||[]).includes(i)?"#fff":"var(--t3)"};border:1px solid ${(s.days||[]).includes(i)?"#A78BFA":"var(--border)"}">${d}</button>`).join("")}
          </div>
          <div class="nx-proto-dose-count">
            <span class="nx-proto-dose-count-label">Doses per day</span>
            <button class="pb-dpdec" data-ci="${ci}" style="width:44px;height:44px;border-radius:50%;border:1px solid var(--border);color:var(--t2);font-size:18px">−</button>
            <span style="font-size:14px;font-weight:700;min-width:20px;text-align:center">${s.dosesPerDay}</span>
            <button class="pb-dpinc" data-ci="${ci}" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border);color:var(--t2);font-size:16px">+</button>
          </div>
          ${Array.from({length:s.dosesPerDay},(_,i)=>`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><span style="font-size:11px;color:var(--t4)">${s.dosesPerDay>1?"Dose "+(i+1):"Time"}</span><input type="time" class="pb-time inp" data-ci="${ci}" data-i="${i}" value="${s.times[i]||"08:00"}" style="min-height:44px;padding:0 10px;width:132px;max-width:58%"></div>`).join("")}
          <div class="nx-proto-frequency-note">${dpw} dose${dpw!==1?"s":""} per week</div>
        </div>`;
      };

      return prog+`
      <label for="pb-start" class="nx-hybrid-field-label">Start date</label><input id="pb-start" class="inp" type="date" value="${proto.startDate}" style="width:100%;min-height:48px;margin-bottom:12px">
      ${multiComp?`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--surface-2);border-radius:8px;margin-bottom:10px">
        <span style="font-size:12px;color:var(--t2)">Same schedule for all compounds</span>
        <label style="position:relative;display:inline-block;width:38px;height:22px"><input type="checkbox" id="pb-same-sched" ${sameForAll?"checked":""} style="opacity:0;width:0;height:0"><span style="position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:${sameForAll?"#A78BFA":"var(--border)"};border-radius:11px;transition:.2s"></span></label>
      </div>`:""}
      ${sameForAll||!multiComp
        ? schedBlock(proto.schedule,-1)
        : proto.compounds.map((_,ci)=>schedBlock(proto.compounds[ci].schedule||proto.schedule,ci)).join("")
      }`;
    }

    if(curStep()==="Duration & changes") {
      if(!proto.compounds.length) return prog+`<div style="text-align:center;padding:20px;color:var(--t4)">Add compounds in the Stack step first.</div>`;
      return prog+`<div class="nx-phase-start-field"><label class="field-label" for="pb-protocol-start">START DATE</label><input id="pb-protocol-start" class="inp" type="date" value="${esc(proto.startDate||localDate())}"><p class="hint">All phases start from this date. Previously logged doses are unchanged.</p></div><div class="nx-phase-heading"><strong>Duration & changes</strong><p class="hint">Choose a duration in weeks or an exact last day. More phases are optional.</p></div><p id="pb-inline-error" role="alert" class="nx-pb-inline-error" ${builderInlineError?"":"hidden"}>${esc(builderInlineError)}</p><button id="pb-advanced-toggle" type="button" class="nx-phase-advanced-toggle" aria-expanded="${advancedPhaseOptions}">${advancedPhaseOptions?"Hide additional phases":"Additional phases"} <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate(${advancedPhaseOptions?180:0}deg)"><path d="m6 9 6 6 6-6"/></svg></button>`+proto.compounds.map((c,ci)=>`
      <div style="margin-bottom:14px;padding:12px;background:var(--surface-2);border-radius:10px">
        <div style="font-size:12px;font-weight:600;color:#A78BFA;margin-bottom:8px">${esc(c.name)} · ${esc(c.route||"SubQ")}</div>
        ${advancedPhaseOptions?`<div class="nx-pb-timeline" aria-label="Phases for ${esc(c.name)}">
          ${(c.phases||[]).map((p,pi)=>`<button type="button" class="pb-phase-edit nx-pb-timeline-row" data-ci="${ci}" data-pi="${pi}" aria-label="Edit phase ${pi+1}">
            <span class="nx-pb-timeline-num">${pi+1}</span><span class="nx-pb-timeline-info"><strong>${p.type==="rest"?"Rest period":"Dosing phase"}</strong><small>${p.endOnDate?"Until "+esc(p.endOnDate):(p.durationWeeks||4)+" weeks"}${p.type==="dose"&&p.dose?" · "+esc(p.dose)+" "+esc(c.unit||"mg"):""}</small></span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          </button>`).join("")}
          </div>`:(c.phases||[]).length>1?`<p class="nx-pb-phase-summary">${c.phases.length} phases configured · Expand Additional phases to review.</p>`:""}
        ${(c.phases||[{type:"dose",durationWeeks:4,dose:""}]).map((ph,pi)=>(advancedPhaseOptions ? !(focusedPhase&&focusedPhase.ci===ci&&focusedPhase.pi===pi) : pi>0)?"":`
        <div style="background:var(--surface-3);border-radius:8px;padding:9px;margin-bottom:5px">
          ${advancedPhaseOptions?`<div class="nx-pb-editor-heading"><strong>Edit phase ${pi+1}</strong><button type="button" class="pb-phase-done" aria-label="Close phase editor">Done</button></div><label class="nx-phase-date-label" for="pb-phase-kind-${ci}-${pi}">Phase type</label><select class="pb-phase-kind inp" id="pb-phase-kind-${ci}-${pi}" data-ci="${ci}" data-pi="${pi}"><option value="dose" ${ph.type==="dose"?"selected":""}>Dosing phase</option><option value="rest" ${ph.type==="rest"?"selected":""}>Rest period</option></select>`:""}
          <div class="nx-phase-duration-toggle" role="group" aria-label="Duration method" style="display:flex"><button type="button" class="pb-duration-mode" data-ci="${ci}" data-pi="${pi}" data-mode="weeks" aria-pressed="${!ph.endOnDate}">Weeks</button><button type="button" class="pb-duration-mode" data-ci="${ci}" data-pi="${pi}" data-mode="date" aria-pressed="${!!ph.endOnDate}">End on date</button></div>
          <div class="nx-phase-week-controls" style="display:${ph.endOnDate?"none":"flex"};align-items:center;gap:8px;margin-bottom:6px">
            <span style="font-size:12px;color:var(--t3);flex:1">Duration (weeks)</span>
            <button type="button" class="pb-phdec nx-pb-stepper" aria-label="Decrease phase duration" data-ci="${ci}" data-pi="${pi}">−</button>
            <span style="font-size:13px;font-weight:600;min-width:24px;text-align:center">${ph.durationWeeks||4}w</span>
            <button type="button" class="pb-phinc nx-pb-stepper" aria-label="Increase phase duration" data-ci="${ci}" data-pi="${pi}">+</button>
          </div>
          ${ph.endOnDate?`<label class="nx-phase-date-label" for="pb-phase-end-${ci}-${pi}">Last planned day</label><input type="date" id="pb-phase-end-${ci}-${pi}" class="pb-phase-end inp" data-ci="${ci}" data-pi="${pi}" min="${phaseStartFor(c,pi)}" value="${esc(ph.endOnDate)}"><p class="nx-phase-date-hint">About ${(phaseDuration(ph)/7).toFixed(1)} weeks · selected day is included. Pausing may extend the effective schedule.</p>`:`<p class="nx-phase-date-hint">Projected last day: ${phaseLastDay(c,pi)}</p>`}
          ${ph.type==="dose"?`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><input class="pb-phdose inp" data-ci="${ci}" data-pi="${pi}" type="number" placeholder="Amount" value="${ph.dose||""}" style="flex:1;height:34px;padding:0 10px"><span style="font-size:11px;color:var(--t4)">${c.unit||cfg(c.name)?.unit||"mg"}</span></div>`:"<div style='font-size:11px;color:var(--t4);margin-bottom:8px'>Rest — no dosing</div>"}
          <div style="display:${advancedPhaseOptions?"flex":"none"};align-items:center;justify-content:space-between;padding-top:6px;border-top:1px solid var(--border-sub)">
            <span style="font-size:12px;color:var(--t3)">Different schedule for this phase</span>
            <label style="position:relative;display:inline-block;width:32px;height:18px"><input type="checkbox" class="pb-ph-sched-toggle" data-ci="${ci}" data-pi="${pi}" ${ph.schedule?"checked":""} style="opacity:0;width:0;height:0"><span style="position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:${ph.schedule?"#A78BFA":"var(--border)"};border-radius:9px;transition:.2s"></span></label>
          </div>
          ${ph.schedule ? (()=>{
            const s = ph.schedule;
            return `<div style="margin-top:8px;background:var(--surface-2);border-radius:7px;padding:8px">
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">
                ${["Daily","Every Other Day","3x/Week","Weekdays","Weekly"].map(sc=>`<button class="pb-ph-sched" data-ci="${ci}" data-pi="${pi}" data-s="${sc}" style="padding:3px 8px;border-radius:99px;font-size:9px;background:${s.type===sc?"#A78BFA22":"transparent"};border:1px solid ${s.type===sc?"#A78BFA":"var(--border)"};color:${s.type===sc?"#A78BFA":"var(--t3)"}">${sc}</button>`).join("")}
              </div>
              <div style="display:flex;gap:3px;justify-content:center;margin-bottom:6px">
                ${DAYS_OF_WEEK.map((d,i)=>`<button class="pb-ph-day" data-ci="${ci}" data-pi="${pi}" data-i="${i}" style="width:24px;height:24px;border-radius:50%;font-size:9px;font-weight:600;background:${(s.days||[]).includes(i)?"#A78BFA":"var(--surface-3)"};color:${(s.days||[]).includes(i)?"#fff":"var(--t3)"};border:1px solid ${(s.days||[]).includes(i)?"#A78BFA":"var(--border)"}">${d}</button>`).join("")}
              </div>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <span style="font-size:10px;color:var(--t3);flex:1">Doses per day</span>
                <button type="button" class="pb-ph-dpdec nx-pb-stepper" aria-label="Decrease doses per day" data-ci="${ci}" data-pi="${pi}">−</button>
                <span style="font-size:12px;font-weight:700;min-width:14px;text-align:center">${s.dosesPerDay||1}</span>
                <button type="button" class="pb-ph-dpinc nx-pb-stepper" aria-label="Increase doses per day" data-ci="${ci}" data-pi="${pi}">+</button>
              </div>
              ${Array.from({length:s.dosesPerDay||1},(_,i)=>`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px"><span style="font-size:10px;color:var(--t4)">${(s.dosesPerDay||1)>1?"Dose "+(i+1):"Time"}</span><input type="time" class="pb-ph-time inp" data-ci="${ci}" data-pi="${pi}" data-i="${i}" value="${(s.times||[])[i]||"08:00"}" style="height:28px;padding:0 6px;width:100px;font-size:11px"></div>`).join("")}
            </div>`;
          })() : ""}
          ${advancedPhaseOptions&&pi>0?`<button type="button" class="pb-phrem nx-pb-remove-trigger" data-ci="${ci}" data-pi="${pi}">Remove this phase</button>`:""}
          ${pendingPhaseRemoval===ci+":"+pi?`<div class="nx-pb-remove-panel" role="alertdialog" aria-label="Confirm phase removal"><strong>Remove phase ${pi+1}?</strong><p>Future schedules may change when you save. Previous dose history stays intact.</p><div><button type="button" id="pb-remove-cancel">Keep phase</button><button type="button" id="pb-remove-confirm">Remove phase</button></div></div>`:""}
        </div>`).join("")}
        ${advancedPhaseOptions?`<p class="nx-pb-phase-summary">Add a change in dose, schedule or a rest period.</p><button class="pb-addphase" data-ci="${ci}" style="width:100%;min-height:44px;padding:10px;border-radius:9px;border:1px dashed var(--border-sub);color:#A78BFA;font-size:13px;margin-top:4px">+ Add another phase</button>`:""}
      </div>`).join("");
    }

    if(curStep()==="Review") {
      const totalWeeks=Math.max(1,...proto.compounds.map(c=>Math.ceil((c.phases||[]).reduce((a,p)=>a+phaseDuration(p),0)/7)||8));
      const gantt=proto.compounds.map(c=>{const bars=(c.phases||[{type:"dose",durationWeeks:totalWeeks}]).map(ph=>`<div style="flex:${phaseDuration(ph)};background:${ph.type==="dose"?"#A78BFA":"#444"};height:10px;border-radius:2px"></div>`).join(""); return`<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px"><span class="nx-pb-gantt-label" style="width:72px;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name)}</span><div style="flex:1;display:flex;gap:2px">${bars}</div><span class="nx-pb-gantt-weeks" style="flex-shrink:0">${totalWeeks}w</span></div>`;}).join("");
      const cx=stackComplexity(proto.compounds);
      const interactions=getInteractions(proto.compounds);
      const dosesPerWeek=proto.schedule.dosesPerDay*(proto.schedule.days?.length||1);
      return prog+`
      <label for="pb-name" class="field-label">PROTOCOL NAME</label><input id="pb-name" class="inp nx-pb-name" autocomplete="off" placeholder="Protocol name *" value="${esc(proto.name)}" style="width:100%;margin-bottom:8px">
      <div style="margin-bottom:10px">
        <button id="pb-name-suggest" type="button" aria-expanded="false" aria-controls="pb-name-panel" style="display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:9px;color:var(--t1);background:var(--surface-2);font-size:13px">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/></svg>Suggest names
        </button>
        <div id="pb-name-panel" hidden style="margin-top:8px">
          <div role="group" aria-label="Naming style" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
            ${[["descriptive","Descriptive"],["creative","Creative"],["research","Research"]].map(([key,label])=>`<button type="button" data-name-style="${key}" aria-pressed="${key==="descriptive"}" style="flex:1;min-width:80px;min-height:44px;padding:8px 6px;border:1px solid var(--border);border-radius:9px;background:var(--surface-2);color:var(--t1);font-size:12px">${label}</button>`).join("")}
          </div>
          <div id="pb-name-options" style="display:grid;gap:6px" aria-label="Suggested protocol names"></div>
          <p class="nx-muted" style="font-size:11px;margin:6px 0 0">Choose a name or edit it yourself. Suggestions do not change your plan.</p>
        </div>
      </div>
      <textarea id="pb-notes" class="inp" placeholder="Notes (optional)" style="width:100%;min-height:50px;resize:vertical;margin-bottom:12px">${esc(proto.notes||"")}</textarea>
      <label for="pb-personal-goal" class="field-label">LINK A PERSONAL GOAL (OPTIONAL)</label>
      <select id="pb-personal-goal" class="inp" style="width:100%;min-height:44px;margin-bottom:6px">
        <option value="">No linked personal goal</option>
        ${(state.plans?.goals||[]).map(g=>`<option value="${esc(String(g.id))}"${String(proto.linkedGoalId||"")===String(g.id)?" selected":""}>${esc(g.name)}</option>`).join("")}
      </select>
      <div class="nx-muted" style="font-size:11px;margin-bottom:14px">This links an existing goal for context. It doesn't change the protocol's purpose, dosing schedule or dose history.</div>
      ${proto.compounds.flatMap(c=>(c.phases||[]).filter(ph=>ph.endOnDate).map(ph=>`<div class="nx-phase-review-end"><span>LAST PLANNED DAY · ${esc(c.name)}</span><strong>${esc(ph.endOnDate)}</strong><small>Selected day included · ${(nexusPhaseDurationDays(ph)/7).toFixed(1)} weeks approx.</small></div>`)).join("")}
      <div class="nx-pb-phase-timeline" style="background:var(--surface-2);border-radius:10px;padding:12px;margin-bottom:10px">
        <div class="nx-pb-phase-timeline-label">Phase timeline</div>
        ${gantt||"<div style='color:var(--t5);font-size:11px'>No compounds added.</div>"}
        <div class="nx-pb-timeline-legend" style="display:flex;gap:10px;margin-top:8px"><div style="display:flex;align-items:center;gap:4px"><div style="width:8px;height:8px;background:#A78BFA;border-radius:2px"></div><span>Active</span></div><div style="display:flex;align-items:center;gap:4px"><div style="width:8px;height:8px;background:#444;border-radius:2px"></div><span>Rest</span></div></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">
        <div style="background:var(--surface-2);border-radius:8px;padding:8px 10px"><div style="font-size:9px;color:var(--t4)">COMPOUNDS</div><div style="font-size:14px;font-weight:700;color:var(--t1)">${proto.compounds.length}</div></div>
        <div style="background:var(--surface-2);border-radius:8px;padding:8px 10px"><div style="font-size:9px;color:var(--t4)">DOSES/WEEK</div><div style="font-size:14px;font-weight:700;color:var(--t1)">${dosesPerWeek}</div></div>
        <div style="background:var(--surface-2);border-radius:8px;padding:8px 10px"><div style="font-size:9px;color:var(--t4)">DURATION</div><div style="font-size:14px;font-weight:700;color:var(--t1)">${totalWeeks}w</div></div>
        <div style="background:var(--surface-2);border-radius:8px;padding:8px 10px"><div style="font-size:9px;color:var(--t4)">COMPLEXITY</div><div style="font-size:13px;font-weight:700;color:${cx.color}">${cx.label}</div></div>
      </div>
      ${interactions.length?`<div style="margin-bottom:10px">${interactions.map(x=>`<div style="font-size:11px;padding:3px 0;color:${x.type==="synergy"?"#7DF9C0":"var(--t3)"}">✦ ${esc(x.a)} + ${esc(x.b)} — ${esc(x.note)}</div>`).join("")}</div>`:""}
      <div style="display:flex;flex-wrap:wrap;gap:5px">${proto.compounds.map(c=>`<span class="pill" style="background:#A78BFA18;color:#A78BFA;border:1px solid #A78BFA33">${esc(c.name)} · ${esc(c.route||"SubQ")}</span>`).join("")}</div>`;
    }
    return prog;
  }

  function wireStep() {
    const m=document.getElementById("proto-builder-wrap");if(!m)return;
    m.querySelector("#pb-prev")?.addEventListener("click",()=>{step--;rebuildModal();});
    m.querySelector("#pb-next")?.addEventListener("click",()=>{step++;rebuildModal();});
    m.querySelector("#pb-save-draft")?.addEventListener("click",()=>saveProto("draft"));
    m.querySelector("#pb-activate")?.addEventListener("click",()=>saveProto("active"));
    m.querySelector("#pb-personal-goal")?.addEventListener("change",ev=>{proto.linkedGoalId=ev.target.value||"";});

    m.querySelectorAll(".pb-goal").forEach(b=>b.onclick=()=>{proto.goalId=b.dataset.id;proto.goal=b.dataset.label;rebuildModal();});
    m.querySelectorAll(".pb-tmpl").forEach(b=>b.onclick=()=>{
      const templates=PROTO_TEMPLATES[proto.goalId]||[];
      const tmpl=templates.find(t=>t.id===b.dataset.id);
      if(tmpl){proto._templateId=tmpl.id;if(tmpl.compounds.length)proto.compounds=JSON.parse(JSON.stringify(tmpl.compounds));if(tmpl.schedule)proto.schedule=JSON.parse(JSON.stringify(tmpl.schedule));}
      rebuildModal();
    });
    m.querySelectorAll(".pb-cadd").forEach(b=>b.onclick=()=>toggleCompound(b.dataset.name));
    m.querySelector("#pb-browse-all")?.addEventListener("click",()=>{
      nexusBrowseAllCompounds(m,ALL_COMPOUNDS.map(name=>({name,value:name})),option=>{
        toggleCompound(option.name);
      });
    });

    const cs=m.querySelector("#pb-csearch");
    if(cs) cs.oninput=()=>{
      const q=cs.value.toLowerCase();
      const list=m.querySelector("#pb-clist");
      if(list) list.innerHTML=ALL_COMPOUNDS.filter(n=>n.toLowerCase().includes(q)||(LIBRARY.find(l=>l.name===n)?.aliases||[]).some(a=>a.toLowerCase().includes(q))).slice(0,5).map(n=>{const sel=proto.compounds.find(c=>c.name===n);const lib=LIBRARY.find(l=>l.name===n);return`<button class="pb-cadd" data-name="${esc(n)}" style="width:100%;text-align:left;padding:7px 12px;border:none;border-bottom:1px solid var(--surface-3);background:${sel?"#A78BFA10":"transparent"};color:${sel?"#A78BFA":"var(--t2)"};font-size:12px">${sel?"✓ ":""}${esc(n)}${lib?.tags?.length?`<span style="font-size:9px;color:var(--t5);margin-left:6px">${lib.tags.slice(0,2).join(" · ")}</span>`:""}</button>`;}).join("");
      m.querySelectorAll(".pb-cadd").forEach(b=>b.onclick=()=>toggleCompound(b.dataset.name));
    };
    if(cs)nexusWireSearchClear(cs,()=>cs.oninput?.(),"Clear protocol compound search");
    m.querySelectorAll(".pb-route").forEach(b=>b.onchange=()=>{if(proto.compounds[+b.dataset.idx])proto.compounds[+b.dataset.idx].route=b.value;});
    m.querySelectorAll(".pb-crem").forEach(b=>b.onclick=()=>{proto.compounds.splice(+b.dataset.idx,1);rebuildModal();});
    m.querySelector("#pb-start")?.addEventListener("input",e=>{proto.startDate=e.target.value;});
    m.querySelector("#pb-same-sched")?.addEventListener("change",e=>{
      proto._sameSchedule=e.target.checked;
      if(e.target.checked) proto.compounds.forEach(c=>c.schedule=JSON.parse(JSON.stringify(proto.schedule)));
      rebuildModal();
    });
    const getS=(ci)=>(ci==="-1"||ci===-1||proto._sameSchedule!==false)?proto.schedule:(proto.compounds[+ci]?.schedule||proto.schedule);
    m.querySelectorAll(".pb-sched").forEach(b=>b.onclick=()=>{
      const s=getS(b.dataset.ci);const sc=b.dataset.s;s.type=sc;
      if(sc==="Daily")s.days=[0,1,2,3,4,5,6];
      else if(sc==="Weekdays")s.days=[1,2,3,4,5];
      else if(sc==="Weekly")s.days=[6];
      else if(sc==="Every Other Day")s.days=[0,2,4,6];
      else if(sc==="3x/Week")s.days=[1,3,5];
      if(proto._sameSchedule!==false) proto.compounds.forEach(c=>c.schedule=JSON.parse(JSON.stringify(proto.schedule)));
      rebuildModal();
    });
    m.querySelectorAll(".pb-day").forEach(b=>b.onclick=()=>{
      const s=getS(b.dataset.ci);const i=+b.dataset.i;const idx=(s.days||[]).indexOf(i);
      idx>=0?s.days.splice(idx,1):s.days.push(i);
      if(proto._sameSchedule!==false) proto.compounds.forEach(c=>c.schedule=JSON.parse(JSON.stringify(proto.schedule)));
      rebuildModal();
    });
    m.querySelectorAll(".pb-dpdec").forEach(b=>b.onclick=()=>{const s=getS(b.dataset.ci);if(s.dosesPerDay>1)s.dosesPerDay--;if(proto._sameSchedule!==false)proto.compounds.forEach(c=>c.schedule=JSON.parse(JSON.stringify(proto.schedule)));rebuildModal();});
    m.querySelectorAll(".pb-dpinc").forEach(b=>b.onclick=()=>{const s=getS(b.dataset.ci);if(s.dosesPerDay<4)s.dosesPerDay++;if(proto._sameSchedule!==false)proto.compounds.forEach(c=>c.schedule=JSON.parse(JSON.stringify(proto.schedule)));rebuildModal();});
    m.querySelectorAll(".pb-time").forEach(b=>b.oninput=()=>{const s=getS(b.dataset.ci);s.times[+b.dataset.i]=b.value;});
    m.querySelector("#pb-advanced-toggle")?.addEventListener("click",()=>{advancedPhaseOptions=!advancedPhaseOptions;focusedPhase=null;pendingPhaseRemoval=null;showBuilderIssue("");rebuildModal();});
    m.querySelector("#pb-protocol-start")?.addEventListener("change",e=>{
      const next=e.target.value;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(next)){showBuilderIssue("Choose a valid start date.");return;}
      const dates=proto.compounds.flatMap(c=>(c.phases||[]).filter(ph=>ph.endOnDate).map(ph=>ph.endOnDate));
      if(dates.some(end=>end<next)){showBuilderIssue("Start date must be on or before the planned ending. Nothing was saved.");return;}
      showBuilderIssue("");proto.startDate=next;
      proto.compounds.forEach(c=>(c.phases||[]).forEach((ph,pi)=>{if(ph.endOnDate)applyExactEnd(ph,phaseStartFor(c,pi),ph.endOnDate);}));
      rebuildModal();
    });
    m.querySelectorAll(".pb-duration-mode").forEach(b=>b.onclick=()=>{
      const ci=+b.dataset.ci,pi=+b.dataset.pi,c=proto.compounds[ci],ph=c?.phases?.[pi];if(!ph)return;
      if(b.dataset.mode==="weeks"){
        if(ph.endOnDate){
          exactDateModeCache.set(ph,ph.endOnDate);
          // An exact 32-day range should offer 5 whole weeks, not silently fall
          // back to the older default of 4. Weeks remains an integer-week model.
          ph.durationWeeks=Math.max(1,Math.ceil(phaseDuration(ph)/7));
          delete ph.durationDays;delete ph.endOnDate;
        }
      } else if(!ph.endOnDate) {
        const first=phaseStartFor(c,pi);
        const remembered=exactDateModeCache.get(ph);
        const lastDay=remembered&&remembered>=first?remembered:addDays(first,phaseDuration(ph)-1);
        applyExactEnd(ph,first,lastDay);
      }
      rebuildModal();
    });
    m.querySelectorAll(".pb-phase-end").forEach(b=>b.onchange=()=>{
      const ci=+b.dataset.ci,pi=+b.dataset.pi,c=proto.compounds[ci],ph=c?.phases?.[pi];
      if(!ph)return;
      if(!applyExactEnd(ph,phaseStartFor(c,pi),b.value)){
        showBuilderIssue("Last planned day must be on or after the phase starts. Nothing was saved.");return;
      }
      exactDateModeCache.set(ph,ph.endOnDate);
      showBuilderIssue("");rebuildModal();
    });

    m.querySelectorAll(".pb-ptype").forEach(b=>b.onclick=()=>{const ci=+b.dataset.ci,pi=+b.dataset.pi;if(proto.compounds[ci]?.phases?.[pi])proto.compounds[ci].phases[pi].type=b.dataset.t;rebuildModal();});
    m.querySelectorAll(".pb-phdec").forEach(b=>b.onclick=()=>{const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph&&ph.durationWeeks>1){ph.durationWeeks--;delete ph.durationDays;delete ph.endOnDate;}rebuildModal();});
    m.querySelectorAll(".pb-phinc").forEach(b=>b.onclick=()=>{const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph){ph.durationWeeks=(ph.durationWeeks||4)+1;delete ph.durationDays;delete ph.endOnDate;}rebuildModal();});
    m.querySelectorAll(".pb-phdose").forEach(b=>b.oninput=()=>{const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph)ph.dose=b.value;});
    m.querySelectorAll(".pb-addphase").forEach(b=>b.onclick=()=>{const c=proto.compounds[+b.dataset.ci];if(c){if(!c.phases)c.phases=[];c.phases.push({type:"dose",durationWeeks:4,dose:""});c.multiPhase=c.phases.length>1;pendingPhaseRemoval=null;focusedPhase={ci:+b.dataset.ci,pi:c.phases.length-1};advancedPhaseOptions=true;rebuildModal();}});
    m.querySelectorAll(".pb-phase-edit").forEach(b=>b.onclick=()=>{
      focusedPhase={ci:+b.dataset.ci,pi:+b.dataset.pi};pendingPhaseRemoval=null;showBuilderIssue("");rebuildModal();
    });
    m.querySelectorAll(".pb-phase-done").forEach(b=>b.onclick=()=>{focusedPhase=null;pendingPhaseRemoval=null;rebuildModal();});
    m.querySelectorAll(".pb-phase-kind").forEach(b=>b.onchange=()=>{
      const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph){ph.type=b.value;rebuildModal();}
    });
    m.querySelectorAll(".pb-phrem").forEach(b=>b.onclick=()=>{
      const ci=+b.dataset.ci,pi=+b.dataset.pi,c=proto.compounds[ci];if(!c?.phases?.[pi]||pi===0)return;
      pendingPhaseRemoval=ci+":"+pi;rebuildModal();
    });
    m.querySelector("#pb-remove-cancel")?.addEventListener("click",()=>{pendingPhaseRemoval=null;showBuilderIssue("");rebuildModal();});
    m.querySelector("#pb-remove-confirm")?.addEventListener("click",()=>{
      if(!pendingPhaseRemoval)return;const [ci,pi]=pendingPhaseRemoval.split(":").map(Number),c=proto.compounds[ci];
      if(!c?.phases?.[pi]||pi===0)return;
      c.phases.splice(pi,1);c.multiPhase=c.phases.length>1;
      focusedPhase=null;pendingPhaseRemoval=null;showBuilderIssue("");rebuildModal();
    });
    // Per-phase schedule override — a phase can change BOTH dose and cadence (e.g.
    // Placenta's loading phase is daily/2x while maintenance is weekly). Toggling on
    // seeds the phase's schedule from the compound's Step 4 schedule, so it starts as a
    // sensible default rather than blank.
    m.querySelectorAll(".pb-ph-sched-toggle").forEach(cb=>cb.onchange=()=>{
      const ci=+cb.dataset.ci, pi=+cb.dataset.pi, c=proto.compounds[ci], ph=c?.phases?.[pi];
      if (!ph) return;
      if (cb.checked) ph.schedule = JSON.parse(JSON.stringify(c.schedule||proto.schedule));
      else delete ph.schedule;
      rebuildModal();
    });
    m.querySelectorAll(".pb-ph-sched").forEach(b=>b.onclick=()=>{
      const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi]; if(!ph?.schedule) return;
      const sc=b.dataset.s; ph.schedule.type=sc;
      if(sc==="Daily")ph.schedule.days=[0,1,2,3,4,5,6];
      else if(sc==="Weekdays")ph.schedule.days=[1,2,3,4,5];
      else if(sc==="Weekly")ph.schedule.days=[6];
      else if(sc==="Every Other Day")ph.schedule.days=[0,2,4,6];
      else if(sc==="3x/Week")ph.schedule.days=[1,3,5];
      rebuildModal();
    });
    m.querySelectorAll(".pb-ph-day").forEach(b=>b.onclick=()=>{
      const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi]; if(!ph?.schedule) return;
      const i=+b.dataset.i; const idx=(ph.schedule.days||[]).indexOf(i);
      idx>=0?ph.schedule.days.splice(idx,1):(ph.schedule.days=ph.schedule.days||[],ph.schedule.days.push(i));
      rebuildModal();
    });
    m.querySelectorAll(".pb-ph-dpdec").forEach(b=>b.onclick=()=>{const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph?.schedule&&ph.schedule.dosesPerDay>1)ph.schedule.dosesPerDay--;rebuildModal();});
    m.querySelectorAll(".pb-ph-dpinc").forEach(b=>b.onclick=()=>{const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi];if(ph?.schedule){ph.schedule.dosesPerDay=Math.min(4,(ph.schedule.dosesPerDay||1)+1);rebuildModal();}});
    m.querySelectorAll(".pb-ph-time").forEach(b=>b.oninput=()=>{
      const ph=proto.compounds[+b.dataset.ci]?.phases?.[+b.dataset.pi]; if(!ph?.schedule) return;
      if(!ph.schedule.times) ph.schedule.times=[];
      ph.schedule.times[+b.dataset.i]=b.value;
    });
    m.querySelector("#pb-name")?.addEventListener("input",e=>{proto.name=e.target.value;});
    nexusWireProtocolNameSuggestions(m,proto);
    m.querySelector("#pb-notes")?.addEventListener("input",e=>{proto.notes=e.target.value;});
  }

  function toggleCompound(name){
    const idx=proto.compounds.findIndex(c=>c.name===name);
    if(idx>=0)proto.compounds.splice(idx,1);
    else proto.compounds.push({name,route:"SubQ",unit:cfg(name)?.unit||"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:4,dose:""}]});
    rebuildModal();
  }

  async function saveProto(status){
    // Validate every exact end before mutating app state or showing save success.
    if(pendingPhaseRemoval){showBuilderIssue("Finish or cancel phase removal before saving.");return;}
    for(const c of proto.compounds)for(let pi=0;pi<(c.phases||[]).length;pi++){
      const ph=c.phases[pi];if(!ph.endOnDate)continue;
      if(!applyExactEnd(ph,phaseStartFor(c,pi),ph.endOnDate)){
        showErrorBanner("End date must be on or after the phase start. Nothing was saved.");return;
      }
    }
    if(!proto.name.trim()){proto.name=proto.goal||"New Protocol";}
    proto.status=status;
    if(!state.protocols)state.protocols=[];
    const idx=state.protocols.findIndex(p=>String(p.id)===String(proto.id));
    idx>=0?state.protocols[idx]=proto:state.protocols.push(proto);
    // Write the actual schedule (and per-phase overrides) onto the compound records the
    // dosing engine reads — a saved protocol drives Today/Next/Log Dose directly, not
    // just its own planning view. Runs on any LIVE save (active or in_progress — a
    // protocol flips to in_progress automatically the moment it has logged doses, which
    // is most of the time you'd actually be editing one), not only the very first
    // activation — otherwise editing a phase's dose or duration mid-protocol updates the
    // Protocol tab and its reminders while the real dosing engine silently keeps using
    // the old numbers.
    if (status==="active" || status==="in_progress") syncProtocolToCompoundData(proto);
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  }

  const m=openModal(`<div id="proto-builder-wrap" style="display:flex;flex-direction:column;max-height:85vh">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-shrink:0">
      <button id="proto-builder-x" style="color:var(--t4);font-size:20px;padding:4px">✕</button>
      <span style="font-size:14px;font-weight:600;color:var(--t1)">${existing?"Edit Protocol":"New Protocol"}</span>
      <span id="proto-builder-count" aria-live="polite" style="font-size:11px;color:#A78BFA">${step+1}/${STEPS.length}</span>
    </div>
    <div id="proto-builder-body" style="flex:1;overflow-y:auto;padding-bottom:8px">${buildStep()}</div>
    <div id="proto-builder-nav" style="flex-shrink:0;padding-top:8px">${buildNav()}</div>
  </div>`,"#A78BFA");
  m.querySelector("#proto-builder-x").onclick=closeModal;
  wireStep();
}

// ── Protocols Tab View ────────────────────────────────────────────────────────
// Canonical month-scale instance collection — reuses getDayOccurrences() per compound
// per day, the same function powering Today/This Week/Nexus. No separate calendar-only
// dose calculation, and no fixed compound list: whichever compounds actually have
// activity (logged, skipped, rescheduled, or projected) in the given month show up here,
// automatically, for any number of compounds.
function getMonthInstances(year, month) {
  const aps = allPeptides();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const dayInstances = {};
  Object.entries(aps).filter(([,d])=>(d.doses||[]).length&&(d.status||"active")==="active").forEach(([n,d])=>{
    for (let day=1; day<=daysInMonth; day++) {
      const k = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
      const slots = getDayOccurrences(d,k);
      if (!slots.length) continue;
      (dayInstances[k]=dayInstances[k]||[]).push(...slots.map(s=>({pep:n,color:cfg(n).color,unit:cfg(n).unit,...s})));
    }
  });
  return dayInstances;
}

function protocolCalendarView() {
  const calSub = state._protoCalSub||"month";
  const subBar=`<div class="seg nx-cal-segment" style="margin-bottom:14px">
    <button id="pcal-month" class="${calSub==="month"?"on":""}" onclick="">Month</button>
    <button id="pcal-week" class="${calSub==="week"?"on":""}" onclick="">Week</button>
    <button id="pcal-logs" class="${calSub==="logs"?"on":""}" onclick="">Logs</button>
  </div>`;

  if(calSub==="logs") return subBar+logsView();

  const off = state._calOff||0;
  const now = new Date();
  const viewDate = new Date(now.getFullYear(), now.getMonth()+off, 1);
  const month = viewDate.getMonth(), year = viewDate.getFullYear();
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const monthLabel = viewDate.toLocaleString("default",{month:"long",year:"numeric"});
  const todayStr = localDate();
  const showPaused = !!state._calShowPaused;
  const monthInstancesRaw = getMonthInstances(year, month);
  // Preserve real history. Only suppress schedule placeholders for paused periods.
  const monthInstances = Object.fromEntries(Object.entries(monthInstancesRaw).map(([day, slots]) =>
    [day, slots.filter(slot => showPaused || slot.status !== "paused")]
  ));

  // Both overview and day history consume the canonical monthly occurrence collection.
  // Future dates do not count as missed; paused and ad-hoc entries never inflate the denominator.
  const weekAnchor=state._calSelectedDate&&state._calSelectedDate.startsWith(year+"-"+String(month+1).padStart(2,"0"))
    ?state._calSelectedDate:todayStr.startsWith(year+"-"+String(month+1).padStart(2,"0"))?todayStr:`${year}-${String(month+1).padStart(2,"0")}-01`;
  const weekStart=startOfWeek(new Date(weekAnchor+"T12:00:00"));
  const weekDates=[...Array(7)].map((_,i)=>addDays(calendarDayKey(weekStart.toISOString()),i));
  const weekInstances=calSub==="week"?getWeekInstances(weekDates):null;
  const periodKeys=calSub==="week"?weekDates:Object.keys(monthInstances);
  const periodRows=periodKeys.filter(k=>k<=todayStr).flatMap(k=>((weekInstances||monthInstances)[k]||[]).filter(x=>!x.adhoc&&x.status!=="paused"));
  const complete=periodRows.filter(x=>x.status==="taken").length;
  const missed=periodRows.filter(x=>x.status==="missed").length;
  const unresolved=periodRows.filter(x=>["overdue","due_now","due_later_today","upcoming"].includes(x.status)).length;
  const eligible=complete+missed;
  const rate=eligible?Math.round(100*complete/eligible):null;
  const overview=`<section class="nx-cal-hub" aria-label="Schedule and activity overview">
    <div class="nx-cal-hub-head"><div><h2>Schedule &amp; activity</h2><p>${calSub==="week"?"Selected week":monthLabel} · ${eligible?"Resolved outcomes":"In progress"}</p></div><div class="nx-cal-hub-score"><strong>${rate===null?"—":rate+"%"}</strong><span>of resolved outcomes completed</span></div></div>
    <div class="nx-cal-hub-stats"><div><strong>${complete}</strong><span>Completed</span></div><div><strong>${missed}</strong><span>Missed</span></div><div><strong>${unresolved}</strong><span>Unresolved</span></div></div>
    <p class="nx-cal-hub-note">Future doses are planned, not missed. Tap a day to explore records.</p>
  </section>`;
  // Day-cell auxiliary data (check-ins, weight) stays a simple date lookup — only the
  // dose/occurrence side needs the canonical engine.
  const dayData={};
  const addD=(date,key,val)=>{const k=dayKey(date);if(!dayData[k])dayData[k]={};dayData[k][key]=dayData[k][key]||[];dayData[k][key].push(val);};
  state.dailyLogs.forEach(l=>addD(l.date,"logs",l));
  state.weightLogs.forEach(l=>addD(l.date,"weight",l));
  (state.measurementLogs||[]).forEach(l=>addD(l.date,"measure",l));

  const dayCell=(day)=>{
    if(!day) return `<div></div>`;
    const k=typeof day==="string"?day:`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const d=dayData[k]||{};
    const isToday=k===todayStr;
    const slots=(weekInstances||monthInstances)[k]||[];
    // A fixed status vocabulary scales regardless of the number of compounds.
    const quick=nexusQuickDisplayProjection(k);
    const existingQuick=new Set(slots.filter(s=>s.status==="taken"&&s.dose?.quickPlanId).map(s=>JSON.stringify([s.pep,String(s.dose.id)])));
    const loggedCount = slots.filter(s=>s.status==="taken").length+nexusQuickHistoryRows(quick).filter(r=>!existingQuick.has(JSON.stringify([r.label,JSON.parse(r.id)[2]]))).length;
    const upcomingCount = slots.filter(s=>["pending","due_now","due_later_today","upcoming","overdue"].includes(s.status)).length+nexusQuickScheduleRows(quick).length;
    const pausedCount = slots.filter(s=>s.status==="paused").length;
    const mood=d.logs?.[0]?MOODS.find(m=>m.v===d.logs[0].mood):null;
    const wt=d.weight?.[0];
    const weightNum = wt && Number.isFinite(Number(wt.weight)) ? Number(wt.weight) : null;
    const weightLabel = weightNum === null ? '' : weightNum.toFixed(1);
    const dayDescription = [loggedCount+' logged',upcomingCount+' scheduled',mood?'Check-in '+mood.label:'',weightLabel?'Weight '+weightLabel+' pounds':''].filter(Boolean).join(', ');
    return `<button class="cal-day nx-cal-compact-day" data-date="${k}" aria-label="${k}: ${dayDescription}" ${isToday?'data-today="true"':''}>
      <span class="nx-cal-day-number">${typeof day==="string"?Number(day.slice(-2)):day}</span>
      <span class="nx-cal-day-signals">
        ${loggedCount?`<span class="nx-cal-log-count" title="${loggedCount} logged">${loggedCount}</span>`:''}
        ${upcomingCount?`<span class="nx-cal-scheduled" title="${upcomingCount} scheduled"></span>`:''}
        ${pausedCount?`<span class="nx-cal-paused" title="Paused"></span>`:''}
        ${mood?`<span class="nx-cal-mood" title="Check-in: ${esc(mood.label)}">${mood.emoji}</span>`:''}
      </span>
      <span class="nx-cal-weight">${weightLabel || '&nbsp;'}</span>
    </button>`;
  };

  const cells=[];
  if(calSub==="week"){weekDates.forEach(k=>cells.push(k));}
  else {for(let i=0;i<firstDay;i++) cells.push(null);for(let d=1;d<=daysInMonth;d++) cells.push(d);}

  return subBar+overview+`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
    <button id="cal-prev" type="button" aria-label="Previous calendar month" style="padding:6px 12px;border-radius:8px;border:1px solid var(--border);color:var(--t2);background:var(--surface-2)">‹</button>
    <span style="font-size:14px;font-weight:600;color:var(--t1)">${monthLabel}</span>
    <button id="cal-next" type="button" aria-label="Next calendar month" style="padding:6px 12px;border-radius:8px;border:1px solid var(--border);color:var(--t2);background:var(--surface-2)">›</button>
  </div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1px;margin-bottom:3px">
    ${["S","M","T","W","T","F","S"].map(d=>`<div style="text-align:center;font-size:9px;color:var(--t5);padding:3px 0">${d}</div>`).join("")}
  </div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-bottom:12px">
    ${cells.map(dayCell).join("")}
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:10px;padding-top:8px;border-top:1px solid var(--border-sub);align-items:center">
    <span style="font-size:11px;color:var(--t4)"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#A78BFA;margin-right:5px"></span>Logged</span>
    <span style="font-size:11px;color:var(--t4)"><span style="display:inline-block;width:12px;height:5px;border-radius:4px;background:var(--t4);opacity:.65;margin-right:5px;vertical-align:middle"></span>Scheduled</span>
    <span style="font-size:11px;color:var(--t4)">😐 Check-in</span>
    <span style="font-size:11px;color:var(--t4)"><span style="color:#8AB4FF">●</span> Weight</span>
  </div>
  <label style="display:flex;align-items:center;gap:9px;font-size:12px;color:var(--t3);margin-bottom:14px;cursor:pointer">
    <input type="checkbox" id="cal-show-paused" ${showPaused?"checked":""} style="accent-color:#A78BFA;width:17px;height:17px">
    Show paused scheduled entries
  </label>
  <div id="cal-day-detail"></div>`;
}

// Canonical phase-position calculator for a compound WITHIN a specific protocol — the
// ONE source every phase-aware surface reads from (Protocol card, Needs Attention
// reminders, the tappable phase bar, Nexus Chat), so none of them can ever disagree about
// where a protocol actually sits in its own timeline. Replaces the previous arrangement
// where the Protocol card computed this itself while the separate phase-transition
// reminder system read a different, not-always-synced copy of the same data — which is
// exactly why a phase change visible right on the card was never surfacing in Needs
// Attention.
function getProtocolPhaseInfo(p, c) {
  if (!p.startDate || !(c.phases||[]).length) return null;
  // Paused time doesn't count against phase progression — the effective start date shifts
  // forward by however many days the protocol has spent paused in total, and while
  // CURRENTLY paused, elapsed time is frozen at the moment pausing began rather than
  // continuing to accrue against real-world "today". Resuming picks up exactly where the
  // protocol left off instead of silently having jumped through phases while paused.
  const pauseDaysAccumulated = p.pauseDaysAccumulated||0;
  const effectiveStartDate = addDays(p.startDate, pauseDaysAccumulated);
  const today = (p.status==="paused" && p.pausedAt) ? dayKey(p.pausedAt) : localDate();
  let cursorDate = effectiveStartDate;
  const phaseDates = c.phases.map(ph=>{
    const dur = nexusPhaseDurationDays(ph);
    const start = cursorDate;
    const end = addDays(cursorDate, dur);
    cursorDate = end;
    return { ...ph, startDate:start, endDate:end };
  });
  if (today < effectiveStartDate) return { notStartedYet:true, phases:phaseDates };
  const idx = phaseDates.findIndex(ph=>today>=ph.startDate && today<ph.endDate);
  if (idx===-1) return { done:true, phases:phaseDates };
  const cur = phaseDates[idx];
  const next = phaseDates[idx+1] || null;
  const weeksElapsed = Math.max(0,nexusCalendarDaysBetween(cur.startDate,today)/7);
  const weekInPhase = Math.floor(weeksElapsed)+1;
  const daysLeft = Math.max(0,nexusCalendarDaysBetween(today,cur.endDate));
  return { index:idx, isRest: cur.type!=="dose", weekInPhase, totalWeeks: Math.ceil(nexusPhaseDurationDays(cur)/7), daysLeft, current:cur, next, phases:phaseDates, isPaused: p.status==="paused" };
}

// Phase-aware timeline summary: use existing pause-aware phase dates, never
// infer a countdown from the number of compounds or logged administrations.
// Post-protocol follow-up is informational: logging a dose never reactivates a protocol.
function nexusPostProtocolDoseFollowup(name,dose,offerReactionAfter=false){
  if(!dose||dose.asNeeded||!Array.isArray(state.protocols))return false;
  const date=dayKey(dose.date);
  const eligible=(state.protocols||[]).filter(p=>(p.compounds||[]).some(c=>c.name===name)).map(p=>{
    const component=(p.compounds||[]).find(c=>c.name===name);
    const info=getProtocolPhaseInfo(p,component);
    const end=info?.phases?.[info.phases.length-1]?.endDate||null;
    const ended=!!end&&date>=end;
    return {p,end,eligible:(ended || (p.status==="completed"&&(!end||date>=end)))&&p.status!=="archived"};
  }).filter(x=>x.eligible).sort((a,b)=>String(b.end||"").localeCompare(String(a.end||"")));
  // A newer active same-compound protocol covering this dose takes precedence over
  // older completed protocols; don't nag when dosing is already covered by a plan.
  const coveredByCurrent=(state.protocols||[]).some(p=>
    p.status!=="completed"&&p.status!=="archived"&&p.status!=="paused"&&
    (p.compounds||[]).some(c=>{
      if(c.name!==name)return false;
      const info=getProtocolPhaseInfo(p,c);
      return !!info&&!info.done&&!info.notStartedYet &&
        info.phases?.some(ph=>date>=ph.startDate&&date<ph.endDate);
    }));
  if(coveredByCurrent)return false;
  const chosen=eligible[0];if(!chosen)return false;
  const key=String(chosen.p.id)+"|"+name;
  if((state.protocolDoseFollowupAcknowledged||{})[key])return false;
  const m=openModal(`<section class="nx-postprotocol-followup">
    <div class="nx-form-stock-editor-head"><strong>Protocol follow-up</strong><button id="x" type="button" aria-label="Close">✕</button></div>
    <h2 style="font-size:20px;margin:8px 0">You're still logging ${esc(name)}</h2>
    <p class="hint">Your previous protocol, ${esc(chosen.p.name||name)}, has ${chosen.p.status==="completed"?"been marked completed":"reached the end of its schedule"}. Your dose has already been saved. Would you like to update the protocol or start another?</p>
    <button type="button" id="nexus-followup-update" class="btn-primary" style="min-height:48px">Update existing protocol</button>
    <button type="button" id="nexus-followup-new" class="btn-primary" style="min-height:48px;margin-top:10px;background:var(--surface-2);color:var(--t1)">Start a new protocol</button>
    <button type="button" id="nexus-followup-dismiss" style="min-height:48px;width:100%;margin-top:10px;color:var(--t2)">Not now · Don't remind me for this protocol</button>
  </section>`,"#A78BFA");
  let followupPending=false;
  const dismiss=async(showReaction=true)=>{
    if(followupPending)return false;
    followupPending=true;
    state.protocolDoseFollowupAcknowledged={
      ...(state.protocolDoseFollowupAcknowledged||{}),
      [key]:new Date().toISOString()
    };
    try {
      // nexusCommitCurrentState restores the last verified canonical state on a
      // rejected/uncertain LIVE write. Never reapply a stale pre-write snapshot.
      if(!await nexusCommitCurrentState())return false;
      closeModal();
      if(showReaction&&offerReactionAfter)nexusPostDoseReactionPrompt(name,dose.id);
      return true;
    } finally {followupPending=false;}
  };
  const transition=async(openBuilder)=>{
    if(await dismiss(false))openBuilder();
  };
  m.querySelector("#x").onclick=()=>{void dismiss();};
  m.querySelector("#nexus-followup-dismiss").onclick=()=>{void dismiss();};
  m.querySelector("#nexus-followup-update").onclick=()=>{void transition(()=>protocolBuilderModal(chosen.p));};
  m.querySelector("#nexus-followup-new").onclick=()=>{void transition(()=>protocolBuilderModal(undefined,name));};
  return true;
}
function protocolCountdownSummary(p) {
  if (p.status==="completed") return {label:"Completed", detail:"Marked complete"};
  const entries=(p.compounds||[]).map(c=>getProtocolPhaseInfo(p,c)).filter(Boolean);
  const endDates=entries.map(info=>info.phases?.[info.phases.length-1]?.endDate).filter(Boolean);
  if(!endDates.length) return {label:"Not scheduled",detail:"Add a start date and phases"};
  const latest=endDates.reduce((a,b)=>a>b?a:b);
  if(p.status==="paused") return {label:"Paused",detail:"Countdown resumes with protocol"};
  const days=Math.max(0,Math.round((new Date(latest+"T12:00")-new Date(localDate()+"T12:00"))/86400000));
  if(entries.every(info=>info.done)) return {label:"0 days",detail:"Schedule elapsed · not automatically completed"};
  if(entries.every(info=>info.notStartedYet)) {
    if(p.nexusStartedAt)return {label:"Active",detail:"Started "+fmtDate(p.nexusStartedAt)+" · next scheduled phase pending"};
    return {label:"Scheduled",detail:"Starts "+fmtDate(p.startDate||localDate())+" · ends "+fmtDate(addDays(latest,-1))};
  }
  return {label:days+" "+(days===1?"day":"days"),detail:"Until scheduled end · "+fmtDate(addDays(latest,-1))};
}

function protocolCompletionCelebration(name) {
  const m=openModal(`<div class="nx-protocol-celebration" role="status" aria-live="polite">
    <div class="nx-protocol-celebration-mark" aria-hidden="true"><svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="m10 24 10 10 19-21"/></svg></div>
    <h2>Protocol completed</h2>
    <p>${esc(name)} has been marked completed. Your past doses and phase records are preserved.</p>
    <button class="btn-primary" id="nx-protocol-celebration-close" type="button">Done</button>
  </div>`, "#A78BFA");
  m.querySelector("#nx-protocol-celebration-close").onclick=closeModal;
}

// Sprint 02A — dedicated Protocol detail surface from the approved Overview / Compound / Completion design.
// Presentation-only until an existing explicit action is invoked; uses canonical phase dates.
function nexusProtocolDetails(protocolId, initialTab="overview") {
  const p=(state.protocols||[]).find(x=>String(x.id)===String(protocolId));if(!p)return;
  const phaseInfos=(p.compounds||[]).map(c=>({compound:c,info:getProtocolPhaseInfo(p,c)}));
  const ends=phaseInfos.map(x=>x.info?.phases?.at(-1)?.endDate).filter(Boolean);
  const lastEnd=ends.length?ends.reduce((a,b)=>a>b?a:b):null;
  const firstDay=p.startDate?addDays(p.startDate,Number(p.pauseDaysAccumulated)||0):null; // Same effective start as getProtocolPhaseInfo
  const frozenDay=p.status==="paused"&&p.pausedAt?dayKey(p.pausedAt):localDate();
  const remaining=lastEnd?Math.max(0,Math.round((new Date(lastEnd+"T12:00")-new Date(frozenDay+"T12:00"))/86400000)):null;
  const total=firstDay&&lastEnd?Math.max(1,Math.round((new Date(lastEnd+"T12:00")-new Date(firstDay+"T12:00"))/86400000)):null;
  const elapsed=total!==null&&remaining!==null?Math.max(0,Math.min(total,total-remaining)):null;
  const pct=total?Math.round(elapsed/total*100):0;
  const ended=Boolean(lastEnd && frozenDay>=lastEnd && p.status!=="paused");
  const label=p.status==="completed"?"Completed":p.status==="paused"?"Paused":ended?"Schedule ended":p.status==="active"||p.status==="in_progress"?"In progress":p.status==="planned"?"Planned":p.status==="draft"?"Not started":"Not started";
  // Goal links are opt-in associations, not evidence that a protocol caused goal progress.
  const linkedGoal=p.linkedGoalId?(state.plans?.goals||[]).find(g=>String(g.id)===String(p.linkedGoalId)):null;
  const overviewRows=phaseInfos.map(({compound:c,info})=>{
    const stage=info?.current?("Phase "+(info.index+1)+" of "+info.phases.length+" · "+(info.isRest?"Rest":"Dosing")):info?.done?"Schedule ended":info?.notStartedYet?"Not started":"No phase dates";
    const detail=info?.current?("Week "+info.weekInPhase+" of "+info.totalWeeks+" · "+info.daysLeft+" days until next phase"):info?.done?"Review completed phases":"Open phase roadmap";
    const fill=info?.done?100:info?.current?Math.max(0,Math.min(100,Math.round(100*(1-info.daysLeft/(info.totalWeeks*7))))):0;
    return '<button type="button" class="nx-proto-detail-compound" data-proto-comp="'+esc(c.name)+'"><span class="nx-proto-detail-compound-head"><strong>'+esc(c.name)+'</strong><span aria-hidden="true">›</span></span><span>'+esc(stage)+'</span>'+(info?.current||info?.done?'<span class="nx-proto-detail-bar" aria-hidden="true"><span style="width:'+fill+'%"></span></span>':"")+'<small>'+esc(detail)+'</small></button>';
  }).join("");
  const m=openModal('<div class="nx-proto-detail-page"><div class="nx-proto-detail-top"><h2>'+esc(p.name)+'</h2><button type="button" id="x" class="nx-proto-detail-close" aria-label="Close Protocol details">✕</button></div><div class="nx-proto-detail-context">Overview</div><div id="nx-proto-detail-body"></div></div>',"#A78BFA");
  m.querySelector(".nx-proto-detail-close").onclick=closeModal;
  const show=(view)=>{

    const body=m.querySelector("#nx-proto-detail-body");
    if(view==="overview"){
      const ring=remaining===null?"—":String(remaining);
      body.innerHTML='<section class="nx-proto-detail-hero"><div class="nx-proto-detail-kicker"><span>'+esc(label)+'</span><span>'+(elapsed===null?"Timeline not set":"Day "+elapsed+" of "+total)+'</span></div><div class="nx-proto-detail-hero-main"><div class="nx-proto-detail-ring" style="--nx-progress:'+pct+'%"><strong>'+ring+'</strong><small>'+(remaining===null?"days":"days left")+'</small></div><div class="nx-proto-detail-finish"><span>ESTIMATED SCHEDULE END</span><strong>'+(lastEnd?esc(fmtDate(addDays(lastEnd,-1))):"Not scheduled")+'</strong><p>'+(total?pct+"% of planned timeline elapsed":"Add dates and phases to see progress")+'</p><small>'+(p.status==="paused"?"Countdown frozen while paused":ended?"Planned schedule ended · protocol status managed separately":"Changes to dates or pauses affect this estimate")+'</small></div></div></section><div class="nx-proto-detail-title"><strong>Compounds and phases</strong><span>'+phaseInfos.length+(phaseInfos.length===1?' compound':' compounds')+'</span></div><div class="nx-proto-detail-compound-list">'+(overviewRows||'<p>No compounds added</p>')+'</div>'+(linkedGoal?'<div class="nx-proto-linked-goal-section"><div class="nx-proto-detail-title"><strong>Linked goal</strong></div><button type="button" class="nx-proto-linked-goal"><span class="nx-proto-goal-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg></span><span class="nx-proto-goal-copy"><strong>'+esc(linkedGoal.name)+'</strong><small>'+esc(linkedGoal.status||"Active")+' goal · View in Plans</small></span><svg class="nx-proto-goal-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>':'')+'<button type="button" class="nx-proto-detail-notice">Manage protocol</button>';
      body.querySelectorAll("[data-proto-comp]").forEach(b=>b.onclick=()=>phaseRoadmapModal(p.id,b.dataset.protoComp,true));
      body.querySelector(".nx-proto-detail-notice").onclick=()=>manageProtocolMenu(String(p.id));
      body.querySelector(".nx-proto-linked-goal")?.addEventListener("click",()=>{
        // Use existing Plans navigator and original goal detail; never copy/modify goal data.
        closeModal();tab="plans";state._plansSub="goals";render();window.scrollTo(0,0);
        goalDetailModal(linkedGoal.id);
      });


    }
  };
  show("overview");
}

function phaseRoadmapModal(protocolId, compoundName, returnToDetails=false) {
  const p = state.protocols.find(x=>x.id===protocolId); if(!p) return;
  const c = (p.compounds||[]).find(x=>x.name===compoundName); if(!c) return;
  const cc = cfg(compoundName);
  const info = getProtocolPhaseInfo(p, c);
  const phases = info ? info.phases : (c.phases||[]).map(ph=>({...ph, startDate:null, endDate:null}));
  // Match the canonical pause-aware phase position; do not advance the roadmap while paused.
  const today = (p.status==="paused" && p.pausedAt) ? dayKey(p.pausedAt) : localDate();
  const m = openModal(`
    <div class="nx-phase-roadmap-header">
      ${returnToDetails?`<button type="button" class="nx-phase-return" aria-label="Back to compound details"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>`:""}
      <span class="nx-phase-roadmap-title">${esc(compoundName)} · Phase timeline</span>
      <button id="x" class="nx-phase-roadmap-close" aria-label="Close phase timeline">✕</button>
    </div>
    ${info?.current?`<section class="nx-protocol-phase-current" aria-label="Current compound phase">
      <span class="nx-protocol-phase-eyebrow">CURRENT PHASE</span>
      <strong>Phase ${info.index+1} of ${phases.length} · ${info.isRest?"Rest":"Dosing"}</strong>
      <div>Week ${info.weekInPhase} of ${info.totalWeeks} · ${info.daysLeft} days left in this phase${info.isPaused?" · Paused":""}</div>
      ${info.next?`<div>Next: ${info.next.type==="dose"?"Dosing":"Rest"} · ${fmtDate(info.next.startDate)}</div>`:""}
    </section>`:info?.done?`<div class="nx-protocol-phase-current">All scheduled phases have elapsed.</div>`:info?.notStartedYet?`<div class="nx-protocol-phase-current">Not started · first phase begins ${fmtDate(phases[0].startDate)}</div>`:""}
    <div class="nx-phase-vertical-timeline" aria-label="Compound phase timeline">
     ${phases.map((ph,i)=>{
       const isPast=Boolean(ph.endDate && today>=ph.endDate);
       const isCurrent=Boolean(ph.startDate && ph.endDate && today>=ph.startDate && today<ph.endDate);
       const stateLabel=isPast?"Completed":isCurrent?(info?.isPaused?"Paused here":"Current"):"Upcoming";
       const label=ph.type==="dose"?"Dosing":"Rest";
       const duration=Math.ceil(nexusPhaseDurationDays(ph)/7);
       return `<div class="nx-phase-timeline-row ${isCurrent?"is-current":isPast?"is-past":"is-upcoming"}">
         <div class="nx-phase-timeline-rail" aria-hidden="true"><span class="nx-phase-timeline-dot">${isPast?"✓":isCurrent?"●":""}</span>${i<phases.length-1?'<span class="nx-phase-timeline-line"></span>':""}</div>
         <div class="nx-phase-timeline-content">
           <div class="nx-phase-timeline-heading"><strong>Phase ${i+1} · ${label}</strong><span>${stateLabel}</span></div>
           <div class="nx-phase-timeline-meta">${duration} ${duration===1?"week":"weeks"}${ph.type==="dose"&&ph.dose?` · ${esc(String(ph.dose))}${esc(cc.unit||"mg")}`:""}</div>
           <div class="nx-phase-timeline-date">${ph.startDate&&ph.endDate?`${fmtDate(ph.startDate)} – ${fmtDate(addDays(ph.endDate,-1))}`:"Dates unavailable"}</div>
         </div>
       </div>`;
     }).join("")}
     </div>
     ${!info?`<div class="hint" style="margin-top:12px">This protocol doesn't have a start date set, so exact phase dates can't be calculated yet.</div>`:""}
  `, cc.color);
  m.querySelector("#x").onclick = closeModal;
  if(returnToDetails) m.querySelector(".nx-phase-return").onclick=()=>nexusProtocolDetails(protocolId,"compound");
}

// Protocol lifecycle + edit/delete actions — previously an always-visible Edit pill and ✕
// button in every card header, plus separate Pause/Complete/Resume buttons per status.
// Activate and Log First Dose stay on the card (the one thing you're likely to do next);
// everything else — editing, pausing, completing, resuming, deleting — moves here.
function manageProtocolMenu(protoId) {
  const p = state.protocols?.find(x=>String(x.id)===String(protoId)); if(!p) return;
  const m = openModal(`
    <div class="nx-sprint2-action-head">
      <div class="nx-sprint2-action-heading"><span class="nx-sprint2-action-eyebrow">PROTOCOL ACTIONS</span><strong>Manage ${esc(p.name)}</strong></div>
      <button type="button" id="x" class="nx-sprint2-action-close" aria-label="Close protocol actions">✕</button>
    </div>
    <button id="mp-edit" class="sheet-row">Edit protocol<div class="sub">Change compounds, schedule, or phases</div></button>
    ${p.status==="in_progress"?`<button id="mp-pause" class="sheet-row">Pause protocol<div class="sub">Temporarily stop — phase timing picks up where it left off on resume</div></button>
    <button id="mp-complete" class="sheet-row">Mark completed<div class="sub">This protocol has run its course</div></button>`:""}
    ${p.status==="paused"?`<button id="mp-resume" class="sheet-row">Resume protocol<div class="sub">Continue from where you paused, with the paused time excluded</div></button>`:""}
    <button id="mp-pastpause" class="sheet-row">Record a past pause<div class="sub">For a pause that already happened but wasn't tracked — corrects adherence/overdue for that window</div></button>
    <button id="mp-delete" class="sheet-row danger">Delete protocol<div class="sub">Permanently removes this protocol — cannot be undone</div></button>
  `, "#A78BFA");
  m.querySelector("#x").onclick = closeModal;
  m.querySelector("#mp-edit").onclick = () => { closeModal(); protocolBuilderModal(p); };
  const pauseBtn = m.querySelector("#mp-pause");
  if (pauseBtn) pauseBtn.onclick = async () => { if(!await nexusBulkProtocolAction("pause",p.id))return;closeModal();renderBody(); };
  const completeBtn = m.querySelector("#mp-complete");
  if (completeBtn) completeBtn.onclick = () => { closeModal(); confirmAction("Mark protocol as completed?", async () => {
    p.status="completed";if(!await nexusCommitCurrentState())return;renderBody();protocolCompletionCelebration(p.name);
  }, { confirmLabel: "Complete", cancelLabel: "Cancel", tone: "success" }); };
  const resumeBtn = m.querySelector("#mp-resume");
  if (resumeBtn) resumeBtn.onclick = async () => { if(!await nexusBulkProtocolAction("resume",p.id))return;closeModal();renderBody(); };
  m.querySelector("#mp-pastpause").onclick = () => { closeModal(); recordPastPauseModal(protoId); };
  m.querySelector("#mp-delete").onclick = () => { closeModal(); confirmAction("Delete this protocol?", async () => {
    state.protocols=(state.protocols||[]).filter(x=>String(x.id)!==String(protoId));if(!await nexusCommitCurrentState())return;renderBody();
  }); };
}

// Retroactive correction for a pause that already happened but predates pauseHistory
// tracking (or was simply never recorded). Nothing downstream persists a "missed"
// verdict anywhere — overdue/missed/adherence are always computed live from
// wasDoseExpected() — so the moment this interval exists, every screen for that window
// self-corrects on next render. No separate recalculation pass needed.
function recordPastPauseModal(protoId) {
  const p = state.protocols?.find(x=>String(x.id)===String(protoId)); if (!p) return;
  const m = openModal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <span style="font-size:15px;font-weight:600;color:var(--t1)">Record a past pause</span>
      <button id="x" style="color:var(--t4);font-size:18px">✕</button>
    </div>
    <div class="hint" style="margin-bottom:14px">For ${esc(p.name)}. This corrects overdue, missed, and adherence for that window everywhere in the app — Today, Needs Attention, weekly score, Trends — automatically.</div>
    <label class="field-label">Paused from</label>
    <input id="rpp-start" type="date" class="inp" style="margin-bottom:10px">
    <label class="field-label">Resumed on</label>
    <input id="rpp-end" type="date" class="inp" style="margin-bottom:14px">
    <div id="rpp-err" style="color:#FF7C7C;font-size:12px;margin-bottom:10px;display:none"></div>
    <button id="rpp-save" class="btn-primary">Save pause interval</button>
  `, "#F9C87D");
  m.querySelector("#x").onclick = closeModal;
  m.querySelector("#rpp-save").onclick = async () => {
    const startVal = m.querySelector("#rpp-start").value;
    const endVal = m.querySelector("#rpp-end").value;
    const errEl = m.querySelector("#rpp-err");
    const showErr = (msg) => { errEl.textContent = msg; errEl.style.display = "block"; };
    if (!startVal || !endVal) return showErr("Both dates are required.");
    const pausedAt = startVal + "T00:00";
    const resumedAt = endVal + "T00:00";
    const newStart = new Date(pausedAt).getTime(), newEnd = new Date(resumedAt).getTime();
    if (newEnd <= newStart) return showErr("Resume date must be after the pause start.");
    // A currently-active pause is already covered by protocolPauseIntervals live — only
    // guard against overlapping a previously CLOSED interval, which would be redundant,
    // sloppy data entry rather than a real second pause.
    const overlaps = (p.pauseHistory||[]).some(h => newStart < new Date(h.resumedAt).getTime() && newEnd > new Date(h.pausedAt).getTime());
    if (overlaps) return showErr("This overlaps a pause interval already recorded for this protocol.");
    p.pauseHistory = p.pauseHistory || [];
    p.pauseHistory.push({ pausedAt, resumedAt });
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  };
}

/* PR124 P-14: coordinated bulk pause/resume. Only changes running protocols and
 * records their previous status. All other statuses, inventory and dose history stay intact.
 * Persistent writes use Nexus's exclusive coordinator to reject stale-tab updates.
 */
async function nexusBulkProtocolAction(direction, individualId=null) {
  if(!["pause","resume"].includes(direction))return false;
  const individual=individualId!==null;
  const isEligible=p=>(!individual||String(p.id)===String(individualId))&&(direction==="pause"
    ?["active","in_progress"].includes(p.status)
    :p.status==="paused"&&p.pausedAt&&(individual||p.nexusBulkPausedFrom));
  const eligible=(state.protocols||[]).filter(isEligible);
  if(!eligible.length)return false;
  const targetIds=new Set(eligible.map(p=>String(p.id)));
  if(targetIds.size!==eligible.length){showErrorBanner("Protocol identifiers could not be verified. Review your saved protocols before retrying.");return false;}
  const expectedTargets=new Map(eligible.map(p=>[String(p.id),{status:p.status,pausedAt:p.pausedAt??null,bulkFrom:p.nexusBulkPausedFrom??null}]));
  const updatedAt=localDatetime();
  const mutate=prior=>{
    const next=JSON.parse(JSON.stringify(prior));
    const current=(next.protocols||[]).filter(p=>targetIds.has(String(p.id)));
    if(current.length!==targetIds.size||new Set(current.map(p=>String(p.id))).size!==targetIds.size)throw Error("Protocol list changed. Reload before retrying.");
    const durableEligible=(next.protocols||[]).filter(isEligible);
    if(durableEligible.length!==targetIds.size||durableEligible.some(p=>!targetIds.has(String(p.id))))throw Error("Eligible protocols changed. Reload before retrying.");
    for(const p of current){
      const expected=expectedTargets.get(String(p.id));
      // Rendering may promote an active protocol to in_progress without saving.
      // Both are pause-eligible; retain its verified durable original status.
      const statusMatches=p.status===expected.status||(direction==="pause"&&p.status==="active"&&expected.status==="in_progress");
      if(!statusMatches||(p.pausedAt??null)!==expected.pausedAt||(p.nexusBulkPausedFrom??null)!==expected.bulkFrom)throw Error("Protocol status changed. Reload before retrying.");
      if(direction==="pause"){
        if(!["active","in_progress"].includes(p.status))throw Error("One protocol is no longer active.");
        if(individual)delete p.nexusBulkPausedFrom;
        else p.nexusBulkPausedFrom=p.status;
        p.status="paused";
        p.pausedAt=updatedAt;
      }else{
        if(p.status!=="paused"||!p.pausedAt||(!individual&&!p.nexusBulkPausedFrom))throw Error("One protocol pause has changed.");
        const priorStatus=individual?"in_progress":p.nexusBulkPausedFrom;
        if(!["active","in_progress"].includes(priorStatus))throw Error("Unrecognised original protocol status.");
        if(p.pauseHistory!=null&&!Array.isArray(p.pauseHistory))throw Error("Pause history could not be verified.");
        if(!Number.isFinite(Date.parse(p.pausedAt))||Date.parse(updatedAt)<Date.parse(p.pausedAt))throw Error("Pause dates could not be verified.");
        p.pauseHistory=p.pauseHistory||[];
        p.pauseHistory.push({pausedAt:p.pausedAt,resumedAt:updatedAt});
        const days=Math.max(0,Math.round((new Date(updatedAt)-new Date(p.pausedAt))/86400000));
        p.pauseDaysAccumulated=(Number(p.pauseDaysAccumulated)||0)+days;
        p.pausedAt=null;
        p.status=priorStatus;
        delete p.nexusBulkPausedFrom;
      }
    }
    return next;
  };
  try{
    if(_demoActive){
      state=nexusPlanOrdinaryTransition(state,mutate(state)).next;
    }else{
      const writer=nexusWriter();
      const raw=writer.expected();
      if(typeof raw!=="string")throw Error("No verified saved protocol state. Reload before retrying.");
      const before=JSON.parse(raw);
      // Do not discard another pending persistent edit when replacing state.
      // Only top-level UI fields and the known render-only status promotion
      // may differ from the verified durable snapshot.
      const persistent=value=>{
        const copy=JSON.parse(JSON.stringify(value));
        for(const key of Object.keys(copy))if(key.startsWith("_"))delete copy[key];
        return copy;
      };
      const visible=persistent(state), durable=persistent(before);
      for(const p of visible.protocols||[]){
        const saved=(durable.protocols||[]).find(q=>String(q.id)===String(p.id));
        if(saved?.status==="active"&&p.status==="in_progress")p.status="active";
      }
      if(JSON.stringify(visible)!==JSON.stringify(durable))
        throw Error("Unsaved persistent changes are pending; reload before saving.");
      const result=await writer.transaction(before,prior=>nexusPlanOrdinaryTransition(prior,mutate(prior)));
      // Preserve current UI navigation without writing it into durable records.
      const transient=Object.fromEntries(Object.entries(state).filter(([key])=>key.startsWith("_")));
      state={...result.next,...transient};
      _nexusLastSavedSnapshot=writer.expected();
      clearSaveWarningAfterVerifiedWrite();
    }
    if(!individual)renderBody();
    return true;
  }catch(error){
    console.error("Nexus bulk protocol action rejected",error);
    if(!_demoActive&&nexusBackedDoseStorageError(error))showSaveWarning();
    else if(typeof showErrorBanner==="function"){
      const message=String(error?.message||"");
      showErrorBanner(/operation already pending/i.test(message)
        ?"Another save is in progress. No protocol change was confirmed. Check the current status before retrying."
        :"Protocol changes were not confirmed saved. Review your latest records and reload before retrying.");
    }
    return false;
  }
}

function protocolsView() {


  const protos = state.protocols||[];
  const STATUS_CFG = {
    draft:    {label:"Draft",    color:"var(--t4)",  bg:"var(--surface-2)"},
    planned:  {label:"Planned",  color:"#8AB4FF",    bg:"#8AB4FF18"},
    active:   {label:"Ready",    color:"#F9C87D",    bg:"#F9C87D18"},
    in_progress:{label:"In Progress",color:"#7DF9C0",bg:"#7DF9C018"},
    paused:   {label:"Paused",   color:"#A78BFA",    bg:"#A78BFA18"},
    completed:{label:"Completed",color:"var(--t4)",  bg:"var(--surface-2)"},
    archived: {label:"Archived", color:"var(--t5)",  bg:"var(--surface-2)"},
  };
  const hasDoses=(p)=>(p.compounds||[]).some(c=>{
    const pd=state.peptides[c.name]||state.customPeptides[c.name],doses=pd?.doses||[];
    // Preserve previous-compound history: counts only increase AFTER a Start Now
    // baseline; for older protocols never use doses before the protocol start.
    const baseline=p.nexusStartNowBaseline?.[c.name];
    if(Number.isInteger(baseline))return doses.length>baseline;
    const start=p.startDate;
    if(!start)return false;
    return doses.some(d=>{const date=String(d.date||"").slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=start&&date<=localDate();});
  });
  protos.forEach(p=>{
    // A future-dated plan must not appear In Progress due to unrelated doses.
    if(p.status==="active"&&p.startDate<=localDate()&&hasDoses(p))p.status="in_progress";
  });
  // This classification is presentation-only: an old future-dated active
  // record remains scheduled until the user explicitly starts it, even if
  // compound history from another protocol exists.
  const futurePending=p=>["active","in_progress"].includes(p.status)&&
    !!p.startDate&&p.startDate>localDate()&&!p.nexusStartedAt&&!hasDoses(p);
  const filter=state._protocolStatusFilter||"all";
  const filterGroups={
    all:()=>true,
    not_started:p=>futurePending(p)||["draft","planned","active"].includes(p.status),
    in_progress:p=>p.status==="in_progress"&&!futurePending(p),
    paused:p=>p.status==="paused",
    completed:p=>p.status==="completed",
    archived:p=>p.status==="archived"
  };
  const matchesFilter=filterGroups[filter]||filterGroups.all;
  const visibleProtos=protos.filter(matchesFilter);
  const quickProjection=nexusQuickDisplayProjection(localDate());
  const quickStatus={draft:"draft",planned:"planned",active:"in_progress",paused:"paused",ended:"completed",archived:"archived"};
  const quickPlans=Array.isArray(state.quickPlans)?state.quickPlans:[];
  const quickVisible=quickProjection.error?[]:quickPlans.filter(p=>({
    all:true,not_started:["draft","planned"].includes(p.status),in_progress:p.status==="active",
    paused:p.status==="paused",completed:p.status==="ended",archived:p.status==="archived"
  })[filter]);
  const qs=(...statuses)=>quickVisible.filter(p=>statuses.includes(p.status));
  const filters=[["all","All"],["not_started","Not started"],["in_progress","In progress"],["paused","Paused"],["completed","Completed"],["archived","Archived"]];
  const bulkCanPause=protos.filter(p=>["active","in_progress"].includes(p.status)).length; // Matches protected Pause All transaction eligibility.
  const bulkCanResume=protos.filter(p=>p.status==="paused"&&p.nexusBulkPausedFrom&&p.pausedAt).length;
  const bulkActions=(bulkCanPause||bulkCanResume)?`<div class="nx-protocol-bulk-actions" aria-label="Protocol schedule controls">${bulkCanPause?`<button type="button" id="nx-pause-all-protocols" class="nx-protocol-bulk-btn">Pause all ${quickPlans.length?"full ":""}protocols <span>${bulkCanPause}</span></button>`:""}${bulkCanResume?`<button type="button" id="nx-resume-all-protocols" class="nx-protocol-bulk-btn nx-protocol-bulk-resume">Resume all ${quickPlans.length?"full protocols ":""}paused by this action <span>${bulkCanResume}</span></button>`:""}</div>`:"";
  const filterBar='<div class="nx-protocol-filter-row" role="group" aria-label="Filter protocols by status" style="display:flex;gap:7px;overflow-x:auto;padding:3px 0 10px;scrollbar-width:none;max-width:100%">'+filters.map(([key,label])=>'<button type="button" class="nx-protocol-filter" data-status="'+key+'" aria-pressed="'+(filter===key)+'" style="min-height:44px;padding:8px 10px;white-space:nowrap;flex:0 0 auto;border-radius:999px;border:1px solid '+(filter===key?'#A78BFA':'var(--border)')+';background:'+(filter===key?'#A78BFA22':'var(--surface-2)')+';color:'+(filter===key?'#A78BFA':'var(--t3)')+';font-size:12px;font-weight:650">'+label+'</button>').join('')+'</div>';
  const live=visibleProtos.filter(p=>["active","in_progress","paused"].includes(p.status)&&!futurePending(p));
  const planned=visibleProtos.filter(p=>p.status==="planned"||futurePending(p));
  const drafts=protos.filter(p=>p.status==="draft");
  const done=visibleProtos.filter(p=>["completed","archived"].includes(p.status));
  const miniGantt=(p)=>{const tw=Math.max(1,...(p.compounds||[]).map(c=>Math.ceil((c.phases||[]).reduce((a,ph)=>a+nexusPhaseDurationDays(ph),0)/7)||8));return(p.compounds||[]).map(c=>{const bars=(c.phases||[{type:"dose",durationWeeks:tw}]).map((ph,pi)=>`<div class="phase-bar-seg" data-proto="${p.id}" data-comp="${esc(c.name)}" data-phase="${pi}" style="flex:${nexusPhaseDurationDays(ph)};background:${ph.type==="dose"?"#A78BFA":"#333"};height:6px;border-radius:2px;cursor:pointer"></div>`).join("");return`<div style="display:flex;align-items:center;gap:5px;margin-bottom:2px"><span style="font-size:9px;color:var(--t5);width:55px;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name)}</span><div style="flex:1;display:flex;gap:1px">${bars}</div></div>`;}).join("");};
  const compoundPhaseStatus = getProtocolPhaseInfo; // kept as an alias — same calls below, same function now
  const to12h = (hhmm) => {
    if (!hhmm) return null;
    const [h, m] = hhmm.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2,"0")} ${period}`;
  };
  const compoundDetailRow = (p, c) => {
    const time = to12h(suggestReminderTime(c.name));
    const phase = compoundPhaseStatus(p, c);
    const compData = allPeptides()[c.name];
    const doseStatus = compData ? getDoseStatus(c.name, compData) : null;
    const bits = [];
    if (doseStatus?.status==="rescheduled") bits.push(`↺ ${doseStatus.label}`);
    if (doseStatus?.status==="skipped") bits.push(`✕ ${doseStatus.label}${doseStatus.nextDueStr?` · Next ${fmtDate(doseStatus.nextDueStr)}`:""}`);
    if (time) bits.push(`⏰ ${time}`);
    if (phase?.done) bits.push(`✓ Phases complete`);
    else if (phase) bits.push(`${phase.isRest?"⏸ Rest":"● Active dosing"} · wk ${phase.weekInPhase}/${phase.totalWeeks}${phase.daysLeft<=7?` · ${phase.daysLeft}d left`:""}`);
    if (!bits.length) return "";
    const accentColor = doseStatus?.status==="rescheduled" ? "#A78BFA" : doseStatus?.status==="skipped" ? "var(--t4)" : "var(--t4)";
    // "Next: X · starts DATE" line — only appears near a real transition (within 7 days),
    // generated purely from the phase data itself, never hardcoded per compound.
    const nextLine = (phase && !phase.done && phase.next && phase.daysLeft<=7)
      ? `<div style="font-size:10px;color:#A78BFA;margin-top:2px;padding-left:2px">Next: ${phase.next.type==="dose"?`${phase.next.dose||"—"}${cfg(c.name).unit||"mg"}`:"Rest"} · starts ${fmtDate(phase.next.startDate)}</div>`
      : "";
    return `<div style="font-size:10px;color:${accentColor};margin-top:3px;padding-left:2px">${bits.join("  ·  ")}</div>${nextLine}`;
  };
  const protoCard = (p) => {
    const futureStart=!!p.startDate&&p.startDate>localDate();
    const loggedForThisProtocol=hasDoses(p);
    const alreadyExplicitlyStarted=!!p.nexusStartedAt;
    const startEligible=["draft","planned","active","in_progress"].includes(p.status)&&!alreadyExplicitlyStarted&&!loggedForThisProtocol;
    const sc = futureStart&&!alreadyExplicitlyStarted&&!loggedForThisProtocol ? {label:"Scheduled",color:"#8AB4FF"} : STATUS_CFG[p.status] || STATUS_CFG.draft;
    const needsFirstDose = !futureStart && p.status==="active" && !loggedForThisProtocol && !startEligible;
    const startReady=Array.isArray(p.compounds)&&p.compounds.length>0&&p.compounds.every(c=>(c.phases||[]).some(ph=>ph.type!=="rest"&&Number(ph.dose)>0));
    const fc = (p.compounds||[])[0]?.name;
    const compounds = p.compounds||[];
    const names = compounds.map(c=>c.name).filter(Boolean);
    const shortNames = names.slice(0,2).map(esc).join(" · ") + (names.length>2 ? ` · +${names.length-2} more` : "");
    const countdown=protocolCountdownSummary(p);
    const phaseEntries=compounds.map(c=>compoundPhaseStatus(p,c)).filter(Boolean);
    const phaseEnds=phaseEntries.map(info=>info.phases?.[info.phases.length-1]?.endDate).filter(Boolean);
    const lastPhaseEnd=phaseEnds.length?phaseEnds.reduce((a,b)=>a>b?a:b):null;
    const effectiveStart=p.startDate?addDays(p.startDate,Number(p.pauseDaysAccumulated)||0):null;
    const timelineDay=p.status==="paused"&&p.pausedAt?dayKey(p.pausedAt):localDate();
    const timelineTotal=effectiveStart&&lastPhaseEnd?Math.max(1,Math.round((new Date(lastPhaseEnd+"T12:00")-new Date(effectiveStart+"T12:00"))/86400000)):null;
    const timelineElapsed=timelineTotal!==null?Math.max(0,Math.min(timelineTotal,Math.round((new Date(timelineDay+"T12:00")-new Date(effectiveStart+"T12:00"))/86400000))):null;
    const timelinePct=timelineTotal!==null?Math.round(timelineElapsed/timelineTotal*100):null;
    const phaseInfo=compounds.length ? compoundPhaseStatus(p,compounds[0]) : null;
    const totalPhaseWeeks=(compounds[0]?.phases||[]).reduce((n,ph)=>n+nexusPhaseDurationDays(ph)/7,0);
    const phaseWeek=phaseInfo&&!phaseInfo.done&&Number.isFinite(phaseInfo.weekInPhase)?phaseInfo.weekInPhase:null;
    const phaseTotal=phaseInfo&&!phaseInfo.done&&Number.isFinite(phaseInfo.totalWeeks)?phaseInfo.totalWeeks:null;
    const firstCompoundData=fc?allPeptides()[fc]:null;
    const firstDoseStatus=fc&&firstCompoundData?getDoseStatus(fc,firstCompoundData):null;
    const nextScheduledCaption=firstDoseStatus?.nextDueStr?fmtDate(firstDoseStatus.nextDueStr):"See schedule";
    const phaseCaption=phaseInfo?.done?"Phases complete":phaseInfo?.isRest?"Rest phase":phaseWeek&&phaseTotal?`Week ${phaseWeek} of ${phaseTotal}`:"See schedule";
    const startCaption=p.startDate?`Started ${fmtDate(p.startDate)}`:"Start date not set";
    const goalRef=p.linkedGoalId?(state.plans?.goals||[]).find(g=>String(g.id)===String(p.linkedGoalId)):null;
    return `<div class="card nexus-protocol-card nx-protocol-2-card" style="border-color:${sc.color}33;margin-bottom:10px">
      <div class="nexus-protocol-card-head">
        <div style="flex:1;min-width:0">
          <div class="nx-proto-title">${esc(p.name)}</div><div class="nx-card-status">${statusBadge(sc.label, sc.color)}</div>
        </div>
        <button class="manage-proto-btn icon-btn" data-id="${p.id}" aria-label="Manage ${esc(p.name)} protocol" title="Manage protocol"><svg class="nx-unified-more-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></button>
      </div>
      <div class="nexus-protocol-summary">${shortNames||"No compounds added"}</div>
      <button type="button" class="nx-proto-view-overview" data-id="${p.id}">View overview <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
      <div class="nx-proto-compact-progress"><span>${esc(countdown.detail)}</span><strong>${esc(countdown.label)}</strong></div>
      ${timelinePct!==null?`<div class="nx-proto-compact-track" role="progressbar" aria-label="Planned protocol timeline elapsed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${timelinePct}"><span style="width:${timelinePct}%"></span></div>`:""}
      ${needsFirstDose&&fc?`<div class="nexus-protocol-start">
        <div style="flex:1;min-width:0"><div class="nx-proto-firstlog-title">Ready for first log</div><div class="nexus-protocol-muted">Protocol is active. You can record the first dose whenever you are ready.</div></div>
        <button class="proto-log-first nx-proto-firstlog-action" data-name="${esc(fc)}">Log first dose</button>
      </div>`:""}
      ${startEligible&&fc&&startReady?`<button type="button" class="proto-start-now nx-proto-firstlog-action" data-id="${p.id}" data-name="${esc(fc)}" style="width:100%;min-height:48px;margin-top:10px">Start now</button><div class="nexus-protocol-muted" style="margin-top:6px">Sets today as the start date. Logging your first dose is optional.</div>`:(p.status==="draft"||p.status==="planned")&&fc?`<button type="button" class="proto-finish-setup nx-proto-firstlog-action" data-id="${p.id}" style="width:100%;min-height:48px;margin-top:10px">Finish setup</button><div class="nexus-protocol-muted" style="margin-top:6px">Add a dose to the protocol before starting.</div>`:""}
    </div>`;
  };

  const section=(title,color,cards,quick=[])=>cards.length+quick.length?`<div class="nexus-protocol-section-label" style="color:${color}">${title} <span style="opacity:.7">${cards.length+quick.length}</span></div>${cards.map(protoCard).join("")}${quick.map(p=>nexusQuickProtocolCard(p,quickProjection,STATUS_CFG[quickStatus[p.status]]||STATUS_CFG.draft)).join("")}`:"";
  return `<h1 class="serif greet">Protocol</h1><button id="new-protocol" class="btn-primary nx-proto-create"><span aria-hidden="true">＋</span> Create protocol</button>${bulkActions}${filterBar}${quickProjection.error?'<p role="alert" class="hint">Quick Protocol records need review.</p>':""}${!visibleProtos.length&&!quickVisible.length&&(protos.length||quickPlans.length)?`<div class="nx-protocol-empty-filter" role="status" style="padding:20px 10px;text-align:center;color:var(--t4);font-size:12px">No protocols match this status.<br><button type="button" id="nx-protocol-reset-filter" style="min-height:44px;margin-top:8px;padding:9px 14px;border-radius:10px;border:1px solid var(--border);color:var(--t2);background:var(--surface-2)">Show all protocols</button></div>`:""}${!live.length&&!planned.length&&!drafts.length&&!done.length&&!protos.length&&!(Array.isArray(state.quickPlans)&&state.quickPlans.length)?`<div style="text-align:center;padding:24px;color:var(--t4);font-size:12px;line-height:1.6">No protocols yet.<br>Build one to connect your goal, inventory, and doses.</div>`:""}${section("LIVE","#7DF9C0",live,qs("active","paused"))}${section("PLANNED","#8AB4FF",planned,qs("planned"))}${section("DRAFTS","var(--t4)",drafts,qs("draft"))}${done.length+qs("ended","archived").length?`<details class="nexus-protocol-archive"><summary>Completed & archived (${done.length+qs("ended","archived").length})</summary>${section("COMPLETED","var(--t5)",done,qs("ended","archived"))}</details>`:""}`;

}

// One Edit/Delete sheet shared by goals, research items, and shopping items — these used to
// render as a permanent Edit pill + ✕ button on every single row across all three lists.
// Same two destinations (goalModal/researchModal/shoppingModal, and the same confirmAction
// delete), just reached through one ⋯ per row instead of two buttons per row.
function managePlanItemMenu(type, id) {
  if(!state.plans) return;
  const key = type==="goal"?"goals":type==="research"?"research":"shopping";
  const item = state.plans[key]?.find(x=>String(x.id)===String(id));
  if(!item) return;
  const label = type==="goal"?"goal":type==="research"?"research item":"shopping item";
  const itemName = item.name || item.compound || item.item || label;
  const m = openModal(`
    <div class="nx-sprint2-action-head">
      <div class="nx-sprint2-action-heading"><span class="nx-sprint2-action-eyebrow">PLAN ACTIONS</span><strong>${esc(itemName)}</strong></div>
      <button type="button" id="x" class="nx-sprint2-action-close" aria-label="Close plan actions">✕</button>
    </div>
    ${type==="goal"?`<div class="nx-goal-status-section"><div class="nx-goal-status-heading">Change status</div><div class="nx-goal-status-options" role="group" aria-label="Change goal status">
      ${[["planned","Planned"],["active","In progress"],["paused","Paused"],["completed","Completed"]].map(([value,title])=>`<button type="button" class="nx-goal-quick-status" data-status="${value}" aria-pressed="${(item.status||"active")===value}">${esc(title)}${(item.status||"active")===value?` <span aria-hidden="true">✓</span>`:""}</button>`).join("")}
    </div><p class="nx-goal-status-note">Only this goal's status changes. Linked protocols and existing logs are unaffected.</p></div>`:""}
    <button id="pm-edit" class="sheet-row">Edit</button>
    <button id="pm-delete" class="sheet-row danger">Delete<div class="sub">Removes this ${esc(label)} — cannot be undone</div></button>
  `, "#7DF9C0");
  m.querySelector("#x").onclick = closeModal;
  if(type==="goal"){
    m.querySelectorAll(".nx-goal-quick-status").forEach(button=>button.onclick=async()=>{
      const next=button.dataset.status;
      if(!["planned","active","paused","completed"].includes(next))return;
      const current=state.plans?.goals?.find(goal=>String(goal.id)===String(id));
      if(!current)return;
      if((current.status||"active")!==next){current.status=next;if(!await nexusCommitCurrentState())return;}
      closeModal();renderBody();
    });
  }
  m.querySelector("#pm-edit").onclick = () => {
    closeModal();
    if(type==="goal") goalModal(item);
    else if(type==="research") researchModal(item);
    else shoppingModal(item);
  };
  m.querySelector("#pm-delete").onclick = () => { closeModal(); confirmAction(`Delete this ${label}?`, async () => {
    if(!state.plans) return;
    state.plans[key]=state.plans[key].filter(x=>String(x.id)!==String(id));if(!await nexusCommitCurrentState())return;renderBody();
  }); };
}

function goalDetailModal(goalId) {
  const g=(state.plans?.goals||[]).find(x=>String(x.id)===String(goalId));
  if(!g)return;
  const linked=(state.protocols||[]).filter(p=>String(p.linkedGoalId||"")===String(g.id));
  const el=(v)=>esc(String(v||""));
  let active="overview";
  const pm=g.progressModel||{type:"exploratory"};
  const modelLabel={numeric:"Measurable target",subjective:"Personal rating",milestones:"Milestones",exploratory:"Exploratory review"}[pm.type]||"Exploratory review";
  const modelSummary=()=>pm.type==="numeric"
    ? (()=>{if(!Number.isFinite(pm.baseline)||!Number.isFinite(pm.target))return 'Add a starting value and target to configure measurable progress.';
       const goalUnit=String(pm.unit||"").toLowerCase().trim(),appUnit=String(state.settings?.weightUnit||"lbs").toLowerCase().trim();
       const comparable=(goalUnit==="lb"||goalUnit==="lbs")&&(appUnit==="lb"||appUnit==="lbs")||(goalUnit==="kg"&&appUnit==="kg");
       const points=(state.weightLogs||[]).filter(w=>w.date&&Number.isFinite(Number(w.weight))&&Number(w.weight)>0).sort((a,b)=>new Date(b.date)-new Date(a.date));
       const header='Starting '+el(pm.baseline)+' '+el(pm.unit)+' · Target '+el(pm.target)+' '+el(pm.unit)+'. ';
       if(pm.source!=="weightLogs")return header+'No automatic measurement source selected.';
       if(!comparable)return header+'Weight history not compared: goal unit and app weight unit do not match.';
       if(!points.length)return header+'No weight records available yet.';
       const latest=points[0],value=Number(latest.weight),range=pm.target-pm.baseline,ratio=range!==0?(value-pm.baseline)/range:null;
       const completion=ratio===null?'':ratio>=1?' Target reached or exceeded (confirm manually).':' '+Math.max(0,Math.min(100,Math.round(ratio*100)))+'% toward numerical target.';
       return header+'Latest recorded weight: '+el(value)+' '+el(pm.unit)+' on '+el(fmtDate(latest.date))+'.'+completion+' Based only on recorded measurements; protocol effects are not inferred.';
     })()
    :pm.type==="subjective"?(pm.rating?'Current self-rating: '+el(pm.rating)+' / 5. This is a personal observation, not an objective clinical measure.':'No rating recorded yet.')
    :pm.type==="milestones"?((pm.milestones||[]).length+' milestones planned. Completion tracking is planned for the next update.'):'Exploration and regular reflection; no automatic progress percentage.';
  const matchingCheckIns=()=>g.evidenceSymptom?(state.dailyLogs||[]).filter(l=>l.date&&(l.symptoms||[]).some(v=>(typeof v==="string"?v:v?.name)===g.evidenceSymptom)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,12):[];
  const checkInEvidence=()=>!g.evidenceSymptom?'<div class="nx-muted" role="status">No Check-In symptom selected. Edit this goal to connect one.</div>':matchingCheckIns().length?'<div class="nx-muted" style="margin-bottom:9px">Recorded observations for '+el(g.evidenceSymptom)+'. No protocol causality is implied.</div>'+matchingCheckIns().map(l=>{const item=(l.symptoms||[]).find(v=>(typeof v==="string"?v:v?.name)===g.evidenceSymptom);const intensity=item&&typeof item==="object"&&item.intensity!=null?' · Intensity: '+el(item.intensity):'';const reflection=typeof l.notes==='string'&&l.notes.trim()?'<div class="nx-goal-reflection" style="margin-top:10px"><div class="mono" style="font-size:10px;color:var(--t4);letter-spacing:.6px">CHECK-IN REFLECTION FROM THE SAME ENTRY</div><div style="font-size:12px;line-height:1.55;color:var(--t2);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:5px">'+el(l.notes.trim())+'</div></div>':'';const origin=l.id!=null?'<button type="button" class="nx-goal-checkin-source" data-checkin-id="'+el(String(l.id))+'" style="min-height:44px;margin-top:6px;color:var(--accent,#A78BFA);font-size:12px;background:transparent;border:0;text-align:left;padding:8px 0">View original Check-In</button>':'';return '<div style="border-bottom:1px solid var(--border-sub);padding:12px 0"><div style="font-size:12px;font-weight:650;color:var(--t1)">'+el(fmtDate(l.date))+'</div><div class="nx-muted">'+el(g.evidenceSymptom)+intensity+'</div>'+reflection+origin+'</div>';}).join(''):'<div class="nx-muted" role="status">No existing Check-Ins contain this symptom.</div>';
  const content=()=>active==="overview"
    ? '<div class="nx-goal-detail-section nx-goal-hierarchy">'+
      '<section class="nx-goal-overview-panel"><div class="nx-goal-eyebrow">PROGRESS METHOD</div><h3 class="nx-goal-section-title">'+el(modelLabel)+'</h3><p class="nx-goal-section-body">'+modelSummary()+'</p></section>'+
      '<section class="nx-goal-context-panel"><h3 class="nx-goal-section-title">Goal context</h3><p class="nx-goal-section-body">'+(g.metrics?el(g.metrics):'No success metric defined yet. You can add one when editing this goal.')+'</p></section>'+
      (g.targetDate?'<section class="nx-goal-target-panel"><div class="nx-goal-eyebrow">TARGET DATE</div><div class="nx-goal-target-value">'+el(fmtDate(g.targetDate))+'</div></section>':'')+
      (g.notes?'<section class="nx-goal-notes-panel"><h3 class="nx-goal-section-title">Notes</h3><p class="nx-goal-section-body">'+el(g.notes)+'</p></section>':'')+
      '<p class="nx-goal-progress-disclaimer">Progress tracking requires a configured measurement or review method. Protocol activity alone does not establish progress.</p></div>'
    :active==="connections"
    ? '<div class="mono" style="font-size:10px;color:var(--t4);letter-spacing:1px;margin-bottom:9px">LINKED PROTOCOLS</div>'+(linked.length?linked.map(p=>'<button type="button" class="nx-goal-open-protocol" data-protocol-id="'+el(String(p.id))+'" style="width:100%;min-height:54px;text-align:left;padding:12px;border:1px solid var(--border-sub);background:var(--surface-2);border-radius:12px;margin-bottom:9px;color:var(--t1)"><span style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong style="font-size:13px">'+el(p.name)+'</strong><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></span><span class="nx-muted" style="display:block;margin-top:4px">'+el(p.status||'draft')+' · View protocol overview</span></button>').join(''):'<div class="nx-muted" role="status">No protocols linked yet. Edit a protocol and choose this goal in its Review step.</div>')+'<div class="nx-muted" style="margin-top:12px">Connections provide context, not evidence of treatment effectiveness.</div>'
    : '<div class="mono" style="font-size:10px;color:var(--t4);letter-spacing:1px;margin-bottom:9px">GOAL ACTIVITY · CHECK-IN</div>'+checkInEvidence()+'<div class="nx-muted" style="margin-top:12px">Other Journal sources and contextual Insights are planned separately. Reflections are read from original Check-Ins, not copied into Goals.</div>';
  const modal=openModal('<div class="nx-goal-detail nx-shared-goal-sheet"><div class="nx-dose-head nx-shared-sheet-header"><div><div class="nx-dose-kicker">PLANS · GOAL DETAILS</div><h2 class="nx-dose-title">'+el(g.name)+'</h2><div class="nx-dose-subtitle">'+el(g.category||'Personal goal')+' · '+el(g.status||'active')+'</div></div><button id="nx-goal-detail-close" class="nx-dose-close" type="button" aria-label="Close goal details"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div class="nx-goal-detail-tabs" role="tablist" aria-label="Goal details sections">'+['overview','connections','activity'].map(t=>'<button class="nx-goal-detail-tab" type="button" role="tab" id="nx-goal-tab-'+t+'" aria-controls="nx-goal-detail-content" data-tab="'+t+'">'+t[0].toUpperCase()+t.slice(1)+'</button>').join('')+'</div><div id="nx-goal-detail-content" role="tabpanel"></div></div>','#A78BFA');
  const paint=()=>{modal.querySelectorAll('.nx-goal-detail-tab').forEach(b=>{const chosen=b.dataset.tab===active;b.setAttribute('aria-selected',chosen);b.tabIndex=chosen?0:-1;b.style.background=chosen?'#A78BFA22':'var(--surface-2)';b.style.borderColor=chosen?'#A78BFA':'var(--border)';});modal.querySelector('#nx-goal-detail-content').innerHTML=content();modal.querySelectorAll('.nx-goal-checkin-source').forEach(b=>{b.onclick=()=>{const source=(state.dailyLogs||[]).find(l=>String(l.id)===b.dataset.checkinId);if(source){closeModal();dailyModal(source);}};});modal.querySelectorAll('.nx-goal-open-protocol').forEach(b=>{b.onclick=()=>{const id=b.dataset.protocolId;closeModal();tab="protocols";render();window.scrollTo(0,0);nexusProtocolDetails(id);};});};
  modal.querySelector('#nx-goal-detail-close').onclick=closeModal;
  modal.querySelectorAll('.nx-goal-detail-tab').forEach(b=>{b.onclick=()=>{active=b.dataset.tab;paint();};b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=[...modal.querySelectorAll('.nx-goal-detail-tab')],i=tabs.indexOf(b),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next]?.click();tabs[next]?.focus();};});
  paint();
}

function plansView() {
  if(!state.plans) state.plans={goals:[],research:[],shopping:[]};
  const {goals,research,shopping}=state.plans;
  const sub=state._plansSub||"goals";
  const subBtn=(k,label,count)=>`<button class="plans-sub" data-sub="${k}" aria-selected="${sub===k}">${label}${count?` <span style="color:#7DF9C0;font-size:9px">${count}</span>`:""}</button>`;
  // removed protocols sub-tab — protocols now live exclusively in the Protocol tab
  const statusPill=(s,map)=>{const[col,label]=(map[s])||["var(--t4)",s];return statusBadge(label,col);};
  const goalStatus={active:["#7DF9C0","Active"],planned:["#8AB4FF","Planned"],paused:["#F9C87D","Paused"],completed:["#A78BFA","Completed"]};
  const resStatus={researching:["#F9C87D","Researching"],considering:["#8AB4FF","Considering"],planned:["#7DF9C0","Planned"],"not now":["var(--t4)","Not now"]};
  const protoStatus={idea:["var(--t4)","Idea"],researching:["#F9C87D","Researching"],planned:["#8AB4FF","Planned"],ready:["#7DF9C0","Ready"]};
  const shopStatus={needed:["#F9C87D","Needed"],ordered:["#8AB4FF","Ordered"],received:["#7DF9C0","Received"]};
  const shopCat={compound:"Compound",supply:"Supply",equipment:"Equipment"};
  const manageBtn=(type,id)=>`<button class="manage-plan-btn icon-btn" data-type="${type}" data-id="${id}" aria-label="Manage ${type}" title="Manage" style="width:44px;height:44px;min-width:44px;border-radius:11px;flex:0 0 44px"><svg class="nx-unified-more-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></button>`;
  let content="";

  const goalSummary=(g)=>{
    const pm=g.progressModel||{type:"exploratory"};
    if(pm.type==="numeric"){
      const start=Number(pm.baseline),target=Number(pm.target);
      const unit=String(pm.unit||"").trim();
      const appUnit=String(state.settings?.weightUnit||"lbs").toLowerCase();
      const sameUnit=(["lb","lbs"].includes(unit.toLowerCase())&&["lb","lbs"].includes(appUnit))||(unit.toLowerCase()==="kg"&&appUnit==="kg");
      const recorded=pm.source==="weightLogs"&&sameUnit?(state.weightLogs||[]).filter(w=>w.date&&Number(w.weight)>0).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0]:null;
      const current=recorded?Number(recorded.weight):null;
      const valid=Number.isFinite(start)&&Number.isFinite(target)&&start!==target&&current!==null;
      const ratio=valid?(current-start)/(target-start):null;
      const percent=ratio===null?null:Math.max(0,Math.min(100,Math.round(ratio*100)));
      return {label:"Measurable target",detail:current===null?"No comparable recorded measurement":("Latest: "+current+" "+unit+" · Target: "+target+" "+unit),percent};
    }
    if(pm.type==="subjective")return {label:"Personal rating",detail:pm.rating?"Self-rating: "+pm.rating+" / 5":"No rating recorded yet",percent:null};
    if(pm.type==="milestones")return {label:"Milestones",detail:(pm.milestones||[]).length+" milestones planned · completion not yet tracked",percent:null};
    return {label:"Exploratory review",detail:"Reflection-based · no automatic percentage",percent:null};
  };
  const goalCard=(g)=>{
    const sm=goalSummary(g);
    const linked=(state.protocols||[]).filter(p=>String(p.linkedGoalId||"")===String(g.id));
    return `<article class="nx-plan-item nx-plan-2-goal nx-goal-v2">
      <div class="nx-plan-head"><div style="flex:1;min-width:0"><div class="nx-plan-item-title">${esc(g.name)}</div><div class="nx-card-status">${statusPill(g.status||"active",goalStatus)}</div><div class="nx-goal-v2-meta">${esc(g.category||"Personal goal")}${g.targetDate?" · Target "+esc(fmtDate(g.targetDate)):" · Target not set"}</div></div>${manageBtn("goal",g.id)}</div>
      <div class="nx-goal-v2-progress"><div class="nx-goal-v2-row"><strong>${esc(sm.label)}</strong>${sm.percent!==null?`<span>${sm.percent}%</span>`:""}</div><div class="nx-goal-v2-detail">${esc(sm.detail)}</div>
      ${sm.percent!==null?`<div class="nx-goal-v2-track" role="progressbar" aria-label="Measurement progress toward goal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${sm.percent}"><span style="width:${sm.percent}%"></span></div>`:""}</div>
      ${linked.length?`<div class="nx-goal-v2-connected"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/></svg><span>${linked.length} linked protocol${linked.length===1?"":"s"}</span></div>`:""}
      <button type="button" class="nx-open-goal nx-goal-v2-open" data-id="${esc(String(g.id))}">View goal details <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
    </article>`;
  };
  if(sub==="goals"){
    const active=goals.filter(g=>!g.status||g.status==="active");
    const other=goals.filter(g=>g.status&&g.status!=="active");
    content=`<div class="nx-goals-page-header"><div><h2>Goals</h2><p>Personal milestones and connected progress</p></div><button type="button" id="add-goal" class="nx-goals-header-add" aria-label="Add Goal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add Goal</span></button></div>${!goals.length?emptyState("No goals set yet", "Add a goal to connect your compounds to a purpose.", {id:"empty-add-goal", label:"+ Add Goal"}):""}
    ${active.map(goalCard).join("")}
    ${other.length?`<div class="mono" style="font-size:10px;color:var(--t4);letter-spacing:1px;margin:16px 0 8px">OTHER GOALS</div>${other.map(goalCard).join("")}`:""}
    `;
  } else if(sub==="research"){
    content=`<div class="nx-goals-page-header nx-research-page-header"><div><h2>Research</h2><p>Your personal research queue</p></div><button id="add-research" type="button" class="nx-goals-header-add" aria-label="Add Research"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add Research</span></button></div>
    ${!research.length?emptyState("No compounds researched yet", "Compounds you're considering or researching appear here.", {id:"empty-add-research", label:"+ Add Research", color:"#8AB4FF"}):""}
    ${research.map(r=>`<article class="nx-research-card nx-plan-2-research nx-research-v3">
      <div class="nx-plan-head"><div style="flex:1;min-width:0"><div class="nx-research-title">${esc(r.compound)}</div><div class="nx-card-status">${statusPill(r.status||"researching",resStatus)}</div>${r.goal?`<div class="nx-research-goal">Linked goal · ${esc(r.goal)}</div>`:""}</div>${manageBtn("research",r.id)}</div>
      <div class="nx-research-reason-label">RESEARCH REASON</div><div class="nx-research-reason">${r.reason?esc(r.reason):"No research reason added yet."}</div>
      ${r.notes?`<div class="nx-research-notes"><button type="button" class="nx-research-note-toggle" aria-expanded="false" aria-controls="nx-research-note-${esc(String(r.id))}" data-id="${esc(String(r.id))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14v16H5zM8 9h8M8 13h6"/></svg><span>Show personal notes</span></button><div class="nx-research-note-body" id="nx-research-note-${esc(String(r.id))}" hidden>${esc(r.notes)}</div></div>`:""}
      <div class="nx-plan-secondary"><button class="compound-intel-btn nx-plan-intel" data-name="${esc(r.compound)}" aria-label="View Intel for ${esc(r.compound)}">Compound intel <svg class="nx-plan-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>
    </article>`).join("")}`;
  } else if(sub==="shopping"){
    const needed=shopping.filter(s=>!s.status||s.status==="needed");
    const ordered=shopping.filter(s=>s.status==="ordered");
    const received=shopping.filter(s=>s.status==="received");
    const row=s=>`<div class="nx-shopping-row">
      <span class="nx-shopping-category">${shopCat[s.category]||"Item"}</span>
      <div class="nx-shopping-main"><div class="nx-shopping-name">${esc(s.item)}${s.qty?` <span class="nx-shopping-qty">×${esc(s.qty)}</span>`:""}</div>${s.goal?`<div class="nx-shopping-goal">${esc(s.goal)}</div>`:""}</div>
      ${manageBtn("shopping",s.id)}
    </div>`;
    const grp=(label,col,items)=>items.length?`<div class="mono" style="font-size:9px;color:${col};letter-spacing:1.5px;margin-bottom:4px;margin-top:10px">${label}</div><div style="background:var(--surface-2);border:1px solid var(--border-sub);border-radius:10px;padding:0 12px">${items.map(row).join("")}</div>`:"";
    content=`<div class="nx-goals-page-header nx-shopping-page-header"><div><h2>Shopping</h2><p>Needed, ordered and received</p></div><button type="button" id="add-shopping" class="nx-goals-header-add" aria-label="Add Item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add Item</span></button></div>${!shopping.length?emptyState("Your procurement list is empty", "Add items you need to order or restock.", {id:"empty-add-shopping", label:"+ Add Item", color:"#F9C87D"}):""}
    ${grp("NEEDED","#F9C87D",needed)}${grp("ORDERED","#8AB4FF",ordered)}${grp("RECEIVED","#7DF9C0",received)}
    `;
  }

  return `<div class="nx-page-intro"><h1 class="serif greet">Plans</h1><p>Track your goals, research queue, and shopping needs.</p></div>
  
  <nav class="nx-plan-nav" aria-label="Plans sections">
    ${subBtn("goals","Goals",goals.filter(g=>!g.status||g.status==="active").length||"")}
    ${subBtn("research","Research",research.length||"")}
    ${subBtn("shopping","Shopping",shopping.filter(s=>!s.status||s.status==="needed").length||"")}
  </nav>${content}`;
}

function goalModal(existing) {
  const g=existing||{id:uid(),name:"",category:"",status:"active",compounds:[],metrics:"",notes:"",targetDate:""};
  const GOAL_CATS=["Weight Loss","Recovery / Injury","Skin & Hair","Sleep","Cognitive","Longevity","Hormonal Health","Custom"];
  const compNames=Object.keys(allPeptidesIncArchived());
  let selC=g.compounds?[...g.compounds]:[];
  const refresh=()=>{m.querySelectorAll(".goal-comp").forEach(b=>{const sel=selC.includes(b.dataset.name);b.style.background=sel?"#A78BFA22":"transparent";b.style.borderColor=sel?"#A78BFA":"var(--border)";b.style.color=sel?"#A78BFA":"var(--t4)";});};
  const m=openModal(`<div style="display:flex;justify-content:space-between;margin-bottom:14px"><span class="mono" style="font-size:12px;color:var(--nx-hybrid-accent,#A78BFA);letter-spacing:1px">${existing?"EDIT":"ADD"} GOAL</span><button id="x" style="color:var(--t4);font-size:18px">✕</button></div>
    <input id="g-name" class="inp" placeholder="Goal name *" value="${esc(g.name)}" style="width:100%;margin-bottom:8px">
    <select id="g-cat" class="inp" style="width:100%;margin-bottom:8px"><option value="">Category...</option>${GOAL_CATS.map(c=>`<option${g.category===c?" selected":""}>${c}</option>`).join("")}</select>
    <select id="g-status" class="inp" style="width:100%;margin-bottom:8px"><option value="active"${g.status==="active"?" selected":""}>Active</option><option value="planned"${g.status==="planned"?" selected":""}>Planned</option><option value="paused"${g.status==="paused"?" selected":""}>Paused</option><option value="completed"${g.status==="completed"?" selected":""}>Completed</option></select>
    <div style="font-size:11px;color:var(--t4);margin-bottom:6px">Compounds (tap to link)</div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px">${compNames.map(c=>`<button class="goal-comp" data-name="${esc(c)}" style="padding:4px 10px;border-radius:99px;font-size:11px;background:${selC.includes(c)?"#A78BFA22":"transparent"};border:1px solid ${selC.includes(c)?"#A78BFA":"var(--border)"};color:${selC.includes(c)?"#A78BFA":"var(--t4)"}">${esc(c)}</button>`).join("")}</div>
    <input id="g-metrics" class="inp" placeholder="Success metrics (e.g. pain level, weight, energy)" value="${esc(g.metrics||"")}" style="width:100%;margin-bottom:8px">
    <div style="margin:12px 0 7px;font-size:12px;font-weight:650;color:var(--t2)">How will you recognize progress?</div>
    <select id="g-progress-type" aria-label="Goal progress method" class="inp" style="width:100%;min-height:44px;margin-bottom:8px">
      ${[["exploratory","Exploratory · reflection and review"],["numeric","Measurable · numbers and a target"],["subjective","Subjective · personal 1–5 rating"],["milestones","Milestones · steps completed"]].map(([v,t])=>`<option value="${v}"${(g.progressModel?.type||"exploratory")===v?" selected":""}>${t}</option>`).join("")}
    </select>
    <div id="g-progress-settings" style="padding:10px 0 12px"></div>
    <label for="g-evidence-symptom" style="display:block;font-size:12px;color:var(--t3);margin-bottom:6px">Check-In symptom connection (optional)</label>
    <select id="g-evidence-symptom" class="inp" style="width:100%;min-height:48px;margin-bottom:8px"><option value="">No Check-In connection</option>${[...new Set((state.dailyLogs||[]).flatMap(l=>(l.symptoms||[]).map(v=>typeof v==="string"?v:v?.name).filter(Boolean)))].sort().map(n=>`<option value="${esc(n)}"${g.evidenceSymptom===n?" selected":""}>${esc(n)}</option>`).join("")}</select>
    ${(state.dailyLogs||[]).some(l=>(l.symptoms||[]).some(v=>typeof v==="string"&&v.trim()||v?.name))?`<div class="nx-muted" style="font-size:11px;margin-bottom:10px">Selected observations remain in their original Check-In history.</div>`:`<div class="nx-goal-connection-empty" role="status">No symptoms in Check-In history yet. This connection is optional; you can add one later.</div>`}
    <label for="g-target" class="nx-hybrid-field-label">Target date <span>(optional)</span></label><input id="g-target" class="inp" type="date" aria-label="Target date, opens calendar" value="${g.targetDate||""}" style="width:100%;min-height:48px;margin-bottom:8px">
    <textarea id="g-notes" class="inp" placeholder="Notes" style="width:100%;min-height:60px;resize:vertical;margin-bottom:14px">${esc(g.notes||"")}</textarea>
    <button id="g-save" class="btn-primary">${existing?"Save changes":"Add Goal"}</button>`,"#7DF9C0");

  const model=g.progressModel||{};
  const progressSettings=m.querySelector("#g-progress-settings");
  const renderProgressSettings=()=>{
    const type=m.querySelector("#g-progress-type").value;
    const numberInput=(id,label,val,placeholder)=>'<label for="'+id+'" style="display:block;font-size:11px;color:var(--t3);margin-bottom:5px">'+label+'</label><input id="'+id+'" class="inp" inputmode="decimal" type="number" step="any" placeholder="'+placeholder+'" value="'+esc(String(val??""))+'" style="width:100%;min-height:44px;margin-bottom:10px">';
    progressSettings.innerHTML=type==="numeric"
      ? numberInput("g-p-baseline","Starting value",model.baseline,"e.g. 200")+numberInput("g-p-target","Target value",model.target,"e.g. 180")+'<label for="g-p-unit" style="display:block;font-size:11px;color:var(--t3);margin-bottom:5px">Unit or measurement</label><input id="g-p-unit" class="inp" value="'+esc(model.unit||"")+'" placeholder="e.g. lb, cm, hours" style="width:100%;min-height:44px">'+'<label for="g-p-source" style="display:block;font-size:11px;color:var(--t3);margin:10px 0 5px">Progress source</label><select id="g-p-source" class="inp" style="width:100%;min-height:44px"><option value="">Manual target only (no live value)</option><option value="weightLogs"'+(model.source==="weightLogs"?' selected':'')+'>Existing Nexus weight history</option></select><p class="nx-muted">Weight history can only be used when your goal unit matches the app weight unit.</p>'
      :type==="subjective"
      ? '<label for="g-p-rating" style="display:block;font-size:11px;color:var(--t3);margin-bottom:5px">Current self-rating (1–5)</label><select id="g-p-rating" class="inp" style="width:100%;min-height:44px">'+['','1','2','3','4','5'].map(v=>'<option value="'+v+'"'+(String(model.rating||"")===v?' selected':'')+'>'+(v||'Not rated yet')+'</option>').join('')+'</select><p class="nx-muted">Personal observations only. They do not measure biological function.</p>'
      :type==="milestones"
      ? '<label for="g-p-milestones" style="display:block;font-size:11px;color:var(--t3);margin-bottom:5px">Milestones (one per line)</label><textarea id="g-p-milestones" class="inp" style="width:100%;min-height:75px" placeholder="e.g. Establish a routine">'+esc((model.milestones||[]).join("\n"))+'</textarea>'
      : '<p class="nx-muted">Use your notes, reviews, and connected observations to explore progress. No artificial score is assigned.</p>';
  };
  // Preserve in-progress progress configurations when switching methods.
  const progressDrafts={};
  const readProgressDraft=(type)=>{
    const read=id=>m.querySelector("#"+id)?.value;
    if(type==="numeric")return {baseline:read("g-p-baseline"),target:read("g-p-target"),unit:read("g-p-unit"),source:read("g-p-source")};
    if(type==="subjective")return {rating:read("g-p-rating")};
    if(type==="milestones")return {milestones:read("g-p-milestones")};
    return {};
  };
  const writeProgressDraft=(type,draft)=>{
    const ids=type==="numeric"?{baseline:"g-p-baseline",target:"g-p-target",unit:"g-p-unit",source:"g-p-source"}:type==="subjective"?{rating:"g-p-rating"}:type==="milestones"?{milestones:"g-p-milestones"}:{};
    Object.keys(ids).forEach(key=>{const el=m.querySelector("#"+ids[key]);if(el&&draft[key]!==undefined)el.value=draft[key];});
  };
  let priorProgressType=m.querySelector("#g-progress-type").value;
  m.querySelector("#g-progress-type").addEventListener("change",()=>{
    progressDrafts[priorProgressType]=readProgressDraft(priorProgressType);
    renderProgressSettings();
    const newType=m.querySelector("#g-progress-type").value;
    if(progressDrafts[newType])writeProgressDraft(newType,progressDrafts[newType]);
    priorProgressType=newType;
  });
  renderProgressSettings();
  m.querySelector("#x").onclick=closeModal;
  m.querySelectorAll(".goal-comp").forEach(b=>b.onclick=()=>{const n=b.dataset.name,i=selC.indexOf(n);i>=0?selC.splice(i,1):selC.push(n);refresh();});
  // Four-stage Goal wizard: move existing form controls without changing their IDs,
  // data mapping, or final save handler. Hidden stages stay mounted so edits persist.
  const wizard=document.createElement("div");
  wizard.className="nx-goal-wizard";
  wizard.innerHTML='<div class="nx-goal-wizard-top"><span id="nx-g-step-label" aria-live="polite">Step 1 of 4 · Basics</span><div class="nx-goal-wizard-track" aria-hidden="true"><span id="nx-g-step-fill"></span></div></div><div id="nx-g-wizard-panels"></div><div class="nx-goal-wizard-footer"><button type="button" id="nx-g-back">Back</button><button type="button" id="nx-g-next">Continue</button></div>';
  const panels=wizard.querySelector("#nx-g-wizard-panels");
  const host=m.querySelector("#g-name").parentElement;
  const steps=[document.createElement("section"),document.createElement("section"),document.createElement("section"),document.createElement("section")];
  const labels=["Basics","Progress","Connections","Review"];
  steps.forEach((panel,i)=>{panel.className="nx-goal-wizard-panel";panel.setAttribute("aria-label",labels[i]);panel.hidden=i!==0;panels.appendChild(panel);});
  const move=(selector,to)=>{const el=m.querySelector(selector);if(el)steps[to].appendChild(el);};
  move("#g-name",0);move("#g-cat",0);move("#g-status",0);
  // Capture the existing compound label and chip group, not only the buttons.
  const chip=m.querySelector(".goal-comp");
  if(chip){const group=chip.parentElement;const label=group.previousElementSibling;if(label&&label.parentElement===host)steps[2].appendChild(label);steps[2].appendChild(group);}
  move("#g-metrics",1);
  const method=m.querySelector("#g-progress-type");
  if(method){const label=method.previousElementSibling;if(label&&label.parentElement===host)steps[1].appendChild(label);steps[1].appendChild(method);}
  move("#g-progress-settings",1);
  const symptom=m.querySelector("#g-evidence-symptom");
  if(symptom){const label=symptom.previousElementSibling;if(label&&label.parentElement===host)steps[2].appendChild(label);steps[2].appendChild(symptom);}
  const evidenceNote=Array.from(host.children).find(el=>(el.classList?.contains("nx-muted")&&el.textContent?.includes("Selected observations remain"))||el.classList?.contains("nx-goal-connection-empty"));
  if(evidenceNote)steps[2].appendChild(evidenceNote);
  // A selector with only 'No Check-In connection' is not an actionable picker.
  // Preserve the existing optional value and mapping, but disable the empty picker.
  if(symptom && symptom.options.length===1) symptom.disabled=true;
  move("#g-target",0);move("#g-notes",2);
  const save=m.querySelector("#g-save");
  if(save){steps[3].appendChild(save);save.textContent=existing?"Save changes":"Add Goal";}
  host.appendChild(wizard);
  let currentStep=0;
  const review=document.createElement("div");review.className="nx-goal-wizard-review";steps[3].insertBefore(review,save);
  const paintWizard=()=>{
    steps.forEach((panel,i)=>{panel.hidden=i!==currentStep;});
    wizard.querySelector("#nx-g-step-label").textContent="Step "+(currentStep+1)+" of 4 · "+labels[currentStep];
    wizard.querySelector("#nx-g-step-fill").style.width=((currentStep+1)*25)+"%";
    wizard.querySelector("#nx-g-back").disabled=currentStep===0;
    wizard.querySelector("#nx-g-next").hidden=currentStep===3;
    if(currentStep===3){
      const field=id=>m.querySelector("#"+id)?.value||"";
      const row=(label,value)=>'<div><span>'+label+'</span><strong>'+esc(String(value||"Not set"))+'</strong></div>';
      review.innerHTML=row("Goal",field("g-name"))+row("Category",field("g-cat"))+row("Status",field("g-status"))+row("Progress",field("g-progress-type"))+row("Target date",field("g-target"))+row("Compounds",selC.length?selC.join(", "):"None linked")+row("Check-In symptom",field("g-evidence-symptom"));
    }
  };
  wizard.querySelector("#nx-g-back").onclick=()=>{currentStep=Math.max(0,currentStep-1);paintWizard();};
  wizard.querySelector("#nx-g-next").onclick=()=>{
    if(currentStep===0&&!m.querySelector("#g-name").value.trim()){m.querySelector("#g-name").focus();return;}
    currentStep=Math.min(3,currentStep+1);paintWizard();
  };
  paintWizard();
  m.querySelector("#g-save").onclick=async()=>{
    const name=(m.querySelector("#g-name").value||"").trim();if(!name)return;
    const type=m.querySelector("#g-progress-type").value;
    const val=id=>m.querySelector("#"+id)?.value?.trim()||"";
    const numeric=value=>value!==""&&Number.isFinite(Number(value))?Number(value):null;
    const progressModel=type==="numeric"
      ? {type,baseline:numeric(val("g-p-baseline")),target:numeric(val("g-p-target")),unit:val("g-p-unit"),source:val("g-p-source")}
      : type==="subjective"?{type,rating:numeric(val("g-p-rating"))}
      : type==="milestones"?{type,milestones:val("g-p-milestones").split("\n").map(v=>v.trim()).filter(Boolean).slice(0,25)}
      : {type:"exploratory"};
    if(type==="numeric"&&((val("g-p-baseline")&&progressModel.baseline===null)||(val("g-p-target")&&progressModel.target===null))){return;}
    const updated={...g,name,category:m.querySelector("#g-cat").value,status:m.querySelector("#g-status").value,compounds:selC,metrics:m.querySelector("#g-metrics").value,targetDate:m.querySelector("#g-target").value,notes:m.querySelector("#g-notes").value,evidenceSymptom:m.querySelector("#g-evidence-symptom").value,progressModel:{...(g.progressModel||{}),...progressModel}};
    if(!state.plans)state.plans={goals:[],research:[],shopping:[]};
    const idx=state.plans.goals.findIndex(x=>x.id===g.id);idx>=0?state.plans.goals[idx]=updated:state.plans.goals.push(updated);
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  };
}
function researchModal(existing) {
  const r=existing||{id:uid(),compound:"",reason:"",goal:"",status:"researching",notes:""};
  const goalNames=(state.plans?.goals||[]).map(g=>g.name);
  let selComp=r.compound?[r.compound]:[];
  state._cpickQ_rcomp="";
  const m=openModal(`<div class="nx-plan-edit-header"><div><span class="nx-plan-edit-eyebrow">PLANS · RESEARCH</span><h2>${existing?"Edit research":"Add research"}</h2><p>Organize a compound you're exploring.</p></div><button type="button" id="x" class="nx-plan-edit-close" aria-label="Close research editor">×</button></div>
    <div class="nx-plan-edit-fields">
      <div class="nx-plan-edit-field"><label for="rcomp-picker">Compound <span aria-hidden="true">*</span></label><div id="rcomp-picker">${compoundPickerHTML(selComp,"rcomp")}</div></div>
      <div class="nx-plan-edit-field"><label for="r-status">Research status</label><select id="r-status" class="inp"><option value="researching"${r.status==="researching"?" selected":""}>Researching</option><option value="considering"${r.status==="considering"?" selected":""}>Considering</option><option value="planned"${r.status==="planned"?" selected":""}>Planned</option><option value="not now"${r.status==="not now"?" selected":""}>Not now</option></select></div>
      <div class="nx-plan-edit-field"><label for="r-reason">Research reason</label><input id="r-reason" class="inp" placeholder="Why are you interested?" value="${esc(r.reason||"")}"></div>
      <div class="nx-plan-edit-field"><label for="r-goal">Related goal <small>Optional</small></label><select id="r-goal" class="inp"><option value="">No linked goal</option>${goalNames.map(g=>`<option${r.goal===g?" selected":""}>${esc(g)}</option>`).join("")}</select></div>
      <div class="nx-plan-edit-field"><label for="r-notes">Personal notes <small>Optional</small></label><textarea id="r-notes" class="inp" placeholder="Capture useful context and questions">${esc(r.notes||"")}</textarea></div>
    </div>
    <div class="nx-plan-edit-footer"><button type="button" id="r-save" class="btn-primary">${existing?"Save changes":"Add research"}</button></div>`,"#A78BFA");
  m.classList.add("nx-plan-edit-modal","nx-plan-research-edit");
  m.querySelector("#x").onclick=closeModal;
  const rp=m.querySelector("#rcomp-picker");
  const refreshR=()=>{rp.innerHTML=compoundPickerHTML(selComp,"rcomp");wireCompoundPicker(rp,selComp,"rcomp",refreshR);};
  wireCompoundPicker(rp,selComp,"rcomp",refreshR);
  m.querySelector("#r-save").onclick=async()=>{
    const compound=selComp[0]||"";if(!compound)return;
    const updated={...r,compound,status:m.querySelector("#r-status").value,reason:m.querySelector("#r-reason").value,goal:m.querySelector("#r-goal").value,notes:m.querySelector("#r-notes").value};
    if(!state.plans)state.plans={goals:[],research:[],shopping:[]};
    const idx=state.plans.research.findIndex(x=>String(x.id)===String(r.id));idx>=0?state.plans.research[idx]=updated:state.plans.research.push(updated);
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  };
}
function protocolModal(existing) {
  const pr=existing||{id:uid(),name:"",goal:"",compounds:[],status:"idea",startDate:"",duration:"",notes:""};
  const goalNames=(state.plans?.goals||[]).map(g=>g.name);
  let selC=pr.compounds?[...pr.compounds]:[];
  state._cpickQ_pcomp="";
  const m=openModal(`<div style="display:flex;justify-content:space-between;margin-bottom:14px"><span class="mono" style="font-size:12px;color:#8AB4FF;letter-spacing:1px">${existing?"EDIT":"ADD"} PROTOCOL</span><button id="x" style="color:var(--t4);font-size:18px">✕</button></div>
    <input id="p-name" class="inp" placeholder="Protocol name *" value="${esc(pr.name)}" style="width:100%;margin-bottom:8px">
    <select id="p-goal" class="inp" style="width:100%;margin-bottom:8px"><option value="">Link to goal...</option>${goalNames.map(g=>`<option${pr.goal===g?" selected":""}>${esc(g)}</option>`).join("")}</select>
    <select id="p-status" class="inp" style="width:100%;margin-bottom:8px"><option value="idea"${pr.status==="idea"?" selected":""}>Idea</option><option value="researching"${pr.status==="researching"?" selected":""}>Researching</option><option value="planned"${pr.status==="planned"?" selected":""}>Planned</option><option value="ready"${pr.status==="ready"?" selected":""}>Ready to start</option></select>
    <div id="pcomp-picker">${compoundPickerHTML(selC,"pcomp")}</div>
    <input id="p-start" class="inp" type="date" value="${pr.startDate||""}" style="width:100%;margin-bottom:8px">
    <input id="p-dur" class="inp" placeholder="Duration (e.g. 12 weeks)" value="${esc(pr.duration||"")}" style="width:100%;margin-bottom:8px">
    <textarea id="p-notes" class="inp" placeholder="Notes" style="width:100%;min-height:55px;resize:vertical;margin-bottom:14px">${esc(pr.notes||"")}</textarea>
    <button id="p-save" class="btn-primary" style="background:#8AB4FF;color:#000">${existing?"Save":"Add Protocol"}</button>`,"#8AB4FF");
  m.querySelector("#x").onclick=closeModal;
  const pp=m.querySelector("#pcomp-picker");
  const refreshP=()=>{pp.innerHTML=compoundPickerHTML(selC,"pcomp");wireCompoundPicker(pp,selC,"pcomp",refreshP);};
  wireCompoundPicker(pp,selC,"pcomp",refreshP);
  m.querySelector("#p-save").onclick=async()=>{
    const name=(m.querySelector("#p-name").value||"").trim();if(!name)return;
    const updated={...pr,name,goal:m.querySelector("#p-goal").value,status:m.querySelector("#p-status").value,compounds:selC,startDate:m.querySelector("#p-start").value,duration:m.querySelector("#p-dur").value,notes:m.querySelector("#p-notes").value};
    if(!state.plans)state.plans={goals:[],research:[],shopping:[]};
    const idx=state.plans.protocols.findIndex(x=>String(x.id)===String(pr.id));idx>=0?state.plans.protocols[idx]=updated:state.plans.protocols.push(updated);
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  };
}
function shoppingModal(existing) {
  const s=existing||{id:uid(),item:"",category:"supply",status:"needed",qty:"",goal:"",notes:""};
  const linkedNames=[...(state.plans?.goals||[]).map(g=>g.name),...(state.protocols||[]).map(p=>p.name)];
  const m=openModal(`<div class="nx-plan-edit-header"><div><span class="nx-plan-edit-eyebrow">PLANS · SHOPPING</span><h2>${existing?"Edit item":"Add item"}</h2><p>Keep track of what you need and receive.</p></div><button type="button" id="x" class="nx-plan-edit-close" aria-label="Close item editor">×</button></div>
    <div class="nx-plan-edit-fields">
      <div class="nx-plan-edit-field"><label for="s-item">Item name <span aria-hidden="true">*</span></label><input id="s-item" class="inp" placeholder="What do you need?" value="${esc(s.item)}"></div>
      <div class="nx-plan-edit-field"><label for="s-cat">Category</label><select id="s-cat" class="inp"><option value="compound"${s.category==="compound"?" selected":""}>Compound</option><option value="supply"${s.category==="supply"?" selected":""}>Supply</option><option value="equipment"${s.category==="equipment"?" selected":""}>Equipment</option></select></div>
      <div class="nx-plan-edit-field"><label for="s-status">Order status</label><select id="s-status" class="inp"><option value="needed"${s.status==="needed"?" selected":""}>Needed</option><option value="ordered"${s.status==="ordered"?" selected":""}>Ordered</option><option value="received"${s.status==="received"?" selected":""}>Received</option></select></div>
      <div class="nx-plan-edit-field"><label for="s-qty">Quantity <small>Optional</small></label><input id="s-qty" class="inp" placeholder="e.g. 2" value="${esc(s.qty||"")}"></div>
      <div class="nx-plan-edit-field"><label for="s-goal">Related goal or protocol <small>Optional</small></label><select id="s-goal" class="inp"><option value="">No connection</option>${linkedNames.map(n=>`<option${s.goal===n?" selected":""}>${esc(n)}</option>`).join("")}</select></div>
      <div class="nx-plan-edit-field"><label for="s-notes">Notes <small>Optional</small></label><textarea id="s-notes" class="inp" placeholder="Any details to remember">${esc(s.notes||"")}</textarea></div>
    </div>
    <div class="nx-plan-edit-footer"><button type="button" id="s-save" class="btn-primary">${existing?"Save changes":"Add item"}</button></div>`,"#A78BFA");
  m.classList.add("nx-plan-edit-modal","nx-plan-shopping-edit");
  m.querySelector("#x").onclick=closeModal;
  m.querySelector("#s-save").onclick=async()=>{
    const item=(m.querySelector("#s-item").value||"").trim();if(!item)return;
    const updated={...s,item,category:m.querySelector("#s-cat").value,status:m.querySelector("#s-status").value,qty:m.querySelector("#s-qty").value,goal:m.querySelector("#s-goal").value,notes:m.querySelector("#s-notes").value};
    if(!state.plans)state.plans={goals:[],research:[],shopping:[]};
    const idx=state.plans.shopping.findIndex(x=>x.id===s.id);idx>=0?state.plans.shopping[idx]=updated:state.plans.shopping.push(updated);
    if(!await nexusCommitCurrentState())return;closeModal();renderBody();
  };
}

// BEGIN GENERATED QUICK PLANS DOMAIN
const NexusQuickPlans = (()=>{
"use strict";
const model=(()=>{
// Pure candidate domain model. Not loaded by the application. No I/O, state mutation,
// default dose, time, catch-up, reminder, inventory operation or schedule conversion.
const TYPES = new Set(['fixed','flexible','as_needed']);
const STATUSES = new Set(['draft','planned','active','paused','ended','archived']);
const RESERVED = new Set(['planned','active','paused']);
const DAY = 86400000;
const text = v => typeof v === 'string' && v.trim().length > 0 && v === v.trim();
function dayNumber(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error('Exact local calendar day required');
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== value) throw Error('Invalid calendar day');
  return date.getTime()/DAY;
}
const dayKey = n => new Date(n*DAY).toISOString().slice(0,10);
const weekday = n => new Date(n*DAY).getUTCDay();
function validate(plan) {
  if (!plan || !text(plan.id) || !text(plan.compoundKey) || !STATUSES.has(plan.status) || !TYPES.has(plan.type))
    throw Error('Explicit plan identity, compound, status and schedule type required');
  const first=dayNumber(plan.startDate), last=plan.endDate==null?Infinity:dayNumber(plan.endDate);
  if(last<first) throw Error('End date must not precede start date');
  if(plan.type==='fixed'){
    if(!Array.isArray(plan.weekdays)||!plan.weekdays.length||
       plan.weekdays.some(n=>!Number.isInteger(n)||n<0||n>6)||
       new Set(plan.weekdays).size!==plan.weekdays.length||plan.weeklyTarget!=null)
      throw Error('Choose distinct calendar weekdays only');
  }else if(plan.type==='flexible'){
    if(!Number.isSafeInteger(plan.weeklyTarget)||plan.weeklyTarget<1||plan.weekdays!=null)
      throw Error('Choose a positive weekly tracking target; no fixed days');
  }else if(plan.weekdays!=null||plan.weeklyTarget!=null) throw Error('As needed has no scheduled days or weekly target');
  return {first,last};
}
function onCalendar(plan,date) {
  const {first,last}=validate(plan), n=dayNumber(date);
  // A calendar match is only a prospectively visible plan day; no assumed dose/time,
  // due, missed, overdue or make-up event is generated. Pause history belongs to later integration.
  return plan.status==='active' && plan.type==='fixed' && n>=first && n<=last && plan.weekdays.includes(weekday(n));
}
function windowFor(plan,asOf) {
  const {first,last}=validate(plan), now=dayNumber(asOf);
  // Sunday–Saturday matches Nexus Protocol calendar startOfWeek. UTC day arithmetic
  // operates on already-resolved local dates, never timestamps, so DST is irrelevant.
  const weekFirst=now-weekday(now), weekLast=weekFirst+6;
  const lower=Math.max(first,weekFirst), upper=Math.min(last,weekLast,now);
  return {weekStart:dayKey(weekFirst),weekEnd:dayKey(weekLast),
    from:lower<=upper?dayKey(lower):null,through:lower<=upper?dayKey(upper):null};
}
function progress(plan,asOf,records) {
  validate(plan);
  const window=windowFor(plan,asOf);
  if(!Array.isArray(records)) throw Error('Canonical recorded-log projection required');
  // Adapter must use stable original log IDs (not allocations, vial actions, synthetic
  // events or inferred compound matches). Same ID repeated identically counts once;
  // contradictory duplicates fail closed, even when one refers to another plan.
  const ids=new Map();
  for(const r of records){
    if(!r||!text(r.id)) throw Error('Stable original log ID required');
    const projection=JSON.stringify([r.planId??null,r.compoundKey??null,r.date??null,r.state??null]);
    if(ids.has(r.id)&&ids.get(r.id).projection!==projection) throw Error('Conflicting duplicate log identity');
    ids.set(r.id,{projection,r});
  }
  let count=0;
  for(const {r} of ids.values()){
    if(r.planId!==plan.id)continue;
    if(r.compoundKey!==plan.compoundKey) throw Error('Explicit plan attribution compound mismatch');
    if(!['recorded','reversed'].includes(r.state)) throw Error('Unknown explicitly attributed log state');
    dayNumber(r.date);
    if(r.state==='recorded'&&window.from&&r.date>=window.from&&r.date<=window.through)count++;
  }
  return {type:plan.type,window,count,target:plan.type==='flexible'?plan.weeklyTarget:null};
}
// Only evaluate a fully enumerated ownership projection: active/planned/paused full
// protocols, quick plans, and standalone legacy schedules. Unknown or missing data
// blocks activation instead of assuming there is no current schedule. Draft/ended/
// archived records do not reserve an owner. A paused owner remains reserved.
function assertSingleOwner(plan,owners) {
  validate(plan);
  if(!Array.isArray(owners))throw Error('Complete ownership projection required');
  const ids=new Set();
  for(const owner of owners){
    if(!owner||!text(owner.id)||!text(owner.compoundKey)||!STATUSES.has(owner.status)||
       !['quick','full','legacy'].includes(owner.kind)) throw Error('Unknown schedule ownership');
    const key=JSON.stringify([owner.kind,owner.id,owner.compoundKey]);
    if(ids.has(key))throw Error('Duplicate ownership identity');
    ids.add(key);
    if(RESERVED.has(plan.status)&&RESERVED.has(owner.status)&&owner.compoundKey===plan.compoundKey&&
       !(owner.kind==='quick'&&owner.id===plan.id))throw Error('Compound already has a reserved schedule owner');
  }
  return true;
}
return Object.freeze({validate,onCalendar,windowFor,progress,assertSingleOwner});

})();
const persistence=(()=>{
// Candidate-only: uses real shared writer contract in tests. Not loaded in LIVE/DEMO.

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
return Object.freeze({projectOwners,planDraftChange,previewActivation,saveDraft});

})();
const activation=(()=>{
// Ownership and lifecycle contract. Activation is not exported through the browser
// bundle or wired to UI; only the ownership checks support the staged log writer.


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
return Object.freeze({assertQuickOwnership,assertOrdinaryTransition,planActivation,saveActivation,planLifecycle,saveLifecycle});

})();
const tracking=(()=>{
// Read/attribution contract. Bundled for explicit writer integration; activation remains disabled.

const {projectOwners}=persistence;
const {assertQuickOwnership,assertOrdinaryTransition}=activation;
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
return Object.freeze({attributed,projectDay,annotateNewDose,planQuickDose});

})();
return Object.freeze({model,persistence,tracking,planActivation:activation.planActivation,planLifecycle:activation.planLifecycle,assertOrdinaryTransition:activation.assertOrdinaryTransition});
})();
// END GENERATED QUICK PLANS DOMAIN

// Quick Protocol candidate. Existing full protocol builder remains untouched.
function nexusQuickPlanCatalogue(){
  return [...new Set([...Object.keys(PEPTIDES),...LIBRARY.map(x=>x.name),...Object.keys(state.peptides||{}),...Object.keys(state.customPeptides||{})])].sort((a,b)=>a.localeCompare(b));
}
// Read projection is independent of reviewed lifecycle and logging actions.
// Corrupt ownership is visible as review-required, never guessed from names.
function nexusQuickDisplayProjection(day){
 if(!Array.isArray(state.quickPlans)||!state.quickPlans.some(p=>p?.status!=="draft"))return {fixed:[],tracking:[],history:[],error:false};
 try{return {...nexusProjectQuickProtocolDay(state,day),error:false};}
 catch(error){return {fixed:[],tracking:[],history:[],error:true};}
}
function nexusQuickPlanLabel(id){
 const p=(Array.isArray(state.quickPlans)?state.quickPlans:[]).find(p=>p.id===id);
 return p?.name||p?.compoundKey||"Quick Protocol";
}
function nexusQuickHistoryRows(projection){
 return projection.history.map(r=>{
   const [bucket,name,id]=JSON.parse(r.id);
   const dose=(state[bucket]?.[name]?.doses||[]).find(d=>String(d.id)===id);
   return {id:r.id,planId:r.planId,label:name,desc:"Quick Protocol · "+nexusQuickPlanLabel(r.planId)+(dose?.dose?" · "+dose.dose+" "+(cfg(name).unit||""):"")};
 });
}
function nexusQuickScheduleRows(projection){
 return projection.fixed.filter(p=>!projection.history.some(h=>h.planId===p.planId)).map(p=>({label:p.compoundKey,desc:"Quick Protocol · "+nexusQuickPlanLabel(p.planId)+" · Planned day"}));
}
// Quick Protocol actions use only explicit reviewed intent; no compound-name
// matching is permitted to create a history link in an ordinary log transaction.
function nexusQuickLogicalDay(){const n=Number(state.settings?.dayRolloverHour);return shiftedDayKey(new Date(),n>0&&n<=12?n:0);}
function nexusQuickIntent(p){return {planId:p.id,expectedRevision:p.revision};}
function nexusQuickActionChoices(p){
 const day=nexusQuickLogicalDay(),within=day>=p.startDate&&(!p.endDate||day<=p.endDate);
 return p.status==="draft"?[["activate-draft",p.startDate>day?"Schedule protocol":"Activate protocol"]]:
 p.status==="planned"?[...(within?[["start-planned","Start protocol"]]:[]),["end","End protocol"]]:
 p.status==="active"?[...(within?[["pause","Pause protocol"]]:[]),["end","End protocol"]]:
 p.status==="paused"?[...(within?[["resume","Resume protocol"]]:[]),["end","End protocol"]]:p.status==="ended"?[["archive","Archive protocol"]]:[];
}
function nexusQuickManageMenu(p){
 const m=openModal('<div class="nx-sprint2-action-head"><div class="nx-sprint2-action-heading"><span class="nx-sprint2-action-eyebrow">PROTOCOL ACTIONS</span><strong>Manage '+esc(p.name||p.compoundKey)+'</strong></div><button type="button" id="x" class="nx-sprint2-action-close" aria-label="Close protocol actions">✕</button></div>'+
 nexusQuickActionChoices(p).map(([kind,label])=>'<button type="button" class="sheet-row nx-quick-life-action" data-id="'+esc(p.id)+'" data-kind="'+kind+'">'+label+'</button>').join(""),"#A78BFA");
 m.querySelector("#x").onclick=closeModal;
 m.querySelectorAll(".nx-quick-life-action").forEach(b=>b.onclick=()=>{closeModal();nexusQuickActionModal(p,b.dataset.kind);});
}
function nexusQuickActionModal(p,kind){
 const labels={"activate-draft":p.startDate>nexusQuickLogicalDay()?"Schedule protocol":"Activate protocol","start-planned":"Start protocol",pause:"Pause protocol",resume:"Resume protocol",end:"End protocol",archive:"Archive protocol"};
 const command={...nexusQuickIntent(p),kind};
 try{nexusPlanQuickLifecycleChange(state,command);}catch(error){showErrorBanner(error.message);return;}
 const label=labels[kind];if(!label)return;
 const m=openModal('<section id="nx-quick-life-review"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">'+label+'</h2><div class="nx-dose-subtitle">'+esc(p.name||p.compoundKey)+'</div></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><dl class="nx-shared-review-grid"><dt>Compound</dt><dd>'+esc(p.compoundKey)+'</dd><dt>Start</dt><dd>'+esc(p.startDate)+'</dd><dt>End</dt><dd>'+esc(p.endDate||"Not set")+'</dd><dt>Effective day</dt><dd>'+esc(nexusQuickLogicalDay())+'</dd></dl><p class="hint">Existing history and inventory remain unchanged. No past dates or doses are created.</p><p id="nx-quick-life-error" role="alert" hidden></p><div class="nx-unified-footer"><button type="button" id="nx-quick-life-confirm" class="btn-primary">'+label+'</button></div></section>',"#A78BFA");
 m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");m.querySelector("#x").onclick=closeModal;
 const b=m.querySelector("#nx-quick-life-confirm");b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await nexusCommitQuickLifecycleChange(command);closeModal();render();}catch(e){const x=m.querySelector("#nx-quick-life-error");x.textContent=e.message;x.hidden=false;b.disabled=false;}};
}
function nexusQuickGetVials(name){
 const result=[];
 for(const k of state.supplies||[])if(k.name===name&&k.activeKit){
   for(const v of k.vials||[])if(["open","active"].includes(v.status)&&v.id!=null){
     const route=v.intendedUse&&v.intendedUse!=="undecided"?v.intendedUse:k.preparationMethod||k.administrationMethod||k.route;
     if(!["Injectable","Oral","Topical","Other"].includes(nexusPhysicalForm(route)))continue;
     let balance=v.remainingMg;
     if(k.isBlend){if((k.vials||[]).filter(x=>["open","active"].includes(x.status)).length!==1)continue;try{balance=getBlendOpenVialRemainingMg(JSON.parse(JSON.stringify(k)));}catch{continue;}}
     if(Number.isFinite(balance)&&balance>0)result.push({kitId:k.id,vialId:v.id,kind:k.isBlend?"blend":"physical",route,balance,label:"Kit "+String(k.id)+" · Vial "+String(v.sequenceNumber??v.id)});
   }
 }
 return result;
}
function nexusQuickComboPeers(p){
 return (state.quickPlans||[]).filter(x=>x.status==="active"&&x.id!==p.id&&nexusQuickGetVials(x.compoundKey).some(v=>nexusPhysicalForm(v.route)==="Injectable")&&["mg","mcg"].includes(cfg(x.compoundKey).unit));
}
function nexusQuickLogChooser(p,occTime=null,formChoice=null){
 if(p.status!=="active")return;
 const name=p.compoundKey,intent=nexusQuickIntent(p),unit=cfg(name).unit,canMass=["mg","mcg"].includes(unit),vials=canMass?nexusQuickGetVials(name):[];
 const containers=(state.formulationStocks||[]).filter(x=>x.compound===name&&x.status!=="finished");
 const ready=(state.preparedDoses||[]).filter(x=>x.remainingCount>0&&getSyringeComponents(x).some(c=>c.compoundName===name));
 const other=nexusQuickComboPeers(p);
 // Honor the existing explicit tracking preference, never infer stock-free logging.
 if(nexusUseSetupFor(name)?.trackingMode==="untracked")return doseModal(name,null,occTime,"legacy-route",intent);
 const choices=[...(vials.some(v=>v.kind==="physical"&&nexusPhysicalForm(v.route)==="Injectable")?[["physical","Injectable vial · SubQ, IM or IV"]]:[]),
 ...(vials.some(v=>v.kind==="physical"&&nexusPhysicalForm(v.route)==="Oral")?[["oral-physical","Oral vial · Log by amount"]]:[]),
 ...(vials.some(v=>v.kind==="blend")?[["blend-physical","Blend vial"]]:[]),...(vials.some(v=>v.kind==="physical"&&["Topical","Other"].includes(nexusPhysicalForm(v.route)))?[["other-physical","Other vial"]]:[]),
 ...(canMass&&containers.some(c=>c.containerType==="capsule-bottle"&&c.remainingCount>0)?[["capsule","Capsules · Log by count"]]:[]),
 ...(canMass&&NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED&&containers.some(c=>c.containerType==="nasal-bottle"&&c.remainingMg>0&&c.remainingMl>0&&c.balanceStatus!=="unverified"&&c.mgPerSpray>0&&c.mlPerSpray>0)?[["nasal","Prepared nasal spray · Log sprays"]]:[]),
 ...ready.map((x,i)=>["prepared-"+i,"Prepared syringe · "+getSyringeComponents(x).map(c=>c.compoundName).join(" + ")])];
 const open=choice=>{
   if(choice==="physical")return doseModal(name,null,occTime,"vial",intent);
   if(choice==="oral-physical")return doseModal(name,null,occTime,"oral-vial",intent);
   if(choice==="blend-physical"||choice==="other-physical")return nexusQuickRecordModal([p],true);
   if(choice==="capsule")return nexusCapsuleDoseModal(name,occTime,intent);
   if(choice==="nasal")return nexusNasalDoseModal(name,occTime,intent);
   if(choice==="combo")return nexusQuickChooseCombo(p,other);
   if(choice.startsWith("prepared-"))return nexusQuickPreparedReviewModal(ready[Number(choice.split("-")[1])]);
 };
 // No extra screen for a single actual form. With no verified usable form the
 // common logger retains its stock guard and existing Dose preferences control.
 if(!choices.length)return doseModal(name,null,occTime,formChoice||"legacy-route",intent);
 if(choices.length===1)return open(choices[0][0]);
 // Genuine competing physical forms use the ordinary form-selection treatment.
 // Combination is a distinct reviewed session, never an alternative to stock.
 if(other.length&&choices.some(x=>x[0]==="physical"))choices.push(["combo","Combination record"]);
 const m=openModal('<div class="nx-dose-form"><div class="nx-dose-head nx-shared-sheet-header"><div><div class="nx-dose-kicker">PRODUCT FORM</div><h2 class="nx-dose-title">What did you use?</h2><div class="nx-dose-subtitle">'+esc(name)+'</div></div><button id="x" type="button" class="nx-dose-close" aria-label="Close">✕</button></div><p class="hint">Choose the physical form. Nexus will show only fields relevant to that source.</p>'+choices.map(([id,label])=>'<button type="button" class="btn-primary" style="width:100%;min-height:48px" data-quick-choice="'+id+'">'+esc(label)+'</button>').join("")+'</div>',"#A78BFA");
 m.classList.add("nx-form-log-sheet","nx-form-choice-sheet","nx-shared-form-sheet");m.querySelector("#x").onclick=closeModal;
 m.querySelectorAll("[data-quick-choice]").forEach(b=>b.onclick=()=>{closeModal();open(b.dataset.quickChoice);});
}
function nexusQuickChooseCombo(p,others){
 const m=openModal('<section id="nx-quick-combo-select"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">Combination record</h2><div class="nx-dose-subtitle">'+esc(p.name||p.compoundKey)+'</div></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><p class="hint">Select the other protocols actually recorded in this session. This does not suggest combining products.</p>'+others.map((q,i)=>'<label class="nx-kit-type-choice nx-quick-radio"><input type="checkbox" value="'+i+'"><span><strong>'+esc(q.name||q.compoundKey)+'</strong></span></label>').join("")+'<div class="nx-unified-footer"><button id="nx-quick-combo-next" class="btn-primary" disabled>Continue</button></div></section>',"#A78BFA");
 m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");m.querySelector("#x").onclick=closeModal;
 const selected=()=>[...m.querySelectorAll("input:checked")].map(x=>others[Number(x.value)]),next=m.querySelector("#nx-quick-combo-next");
 m.querySelectorAll("input").forEach(x=>x.onchange=()=>next.disabled=!selected().length);
 next.onclick=()=>{const plans=[p,...selected()];if(plans.length<2)return;closeModal();nexusQuickRecordModal(plans,true);};
}
function nexusQuickRecordModal(plans,tracked){
 const combo=plans.length>1,copy=v=>JSON.parse(JSON.stringify(v)),qplans=copy(plans),sources=plans.map(p=>tracked?nexusQuickGetVials(p.compoundKey):[]);
 const options=methods=>'<option value="">Choose method</option>'+methods.map(x=>'<option value="'+x+'">'+esc(x)+'</option>').join("");
 const m=openModal('<section id="nx-quick-record"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">'+(combo?"Review combination":"Log dose")+'</h2><div class="nx-dose-subtitle">'+esc(plans.map(p=>p.name||p.compoundKey).join(" + "))+'</div></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><div id="nx-quick-record-fields"><label class="field-label" for="nx-quick-record-date">DATE & TIME</label><input class="inp" type="datetime-local" id="nx-quick-record-date" value="'+esc(localDatetime())+'"><label class="field-label" for="nx-quick-record-method">METHOD</label><select id="nx-quick-record-method" class="inp">'+options(combo?["SubQ","IM"]:tracked?["SubQ","IM","Oral","Topical","Other"]:["SubQ","IM","IV","Oral","Nasal","Topical","Other"])+'</select><label class="field-label" for="nx-quick-record-site">SITE</label><select id="nx-quick-record-site" class="inp"><option value="">Not applicable</option></select>'+(combo?'<label class="field-label" for="nx-quick-group">RECORDED SESSION TYPE</label><select class="inp" id="nx-quick-group"><option value="">Choose recorded type</option><option value="separate_injection">Separate injections</option><option value="mixed_syringe">One mixed syringe</option></select>':'')+
 plans.map((p,i)=>'<fieldset class="nx-quick-fieldset nx-quick-field"><legend class="field-label">'+esc(p.compoundKey)+'</legend>'+(tracked?'<p class="hint">Enter the amount actually drawn from each exact vial ('+esc(cfg(p.compoundKey).unit)+'). Leave unused sources blank.</p>'+sources[i].map((v,j)=>'<label class="field-label" for="nx-qsrc-'+i+'-'+j+'">'+esc(v.label)+' · '+esc(v.balance)+' mg available</label><input id="nx-qsrc-'+i+'-'+j+'" class="inp nx-qsrc" type="number" min="0" step="any" data-member="'+i+'" data-source="'+j+'" aria-label="'+esc(p.compoundKey+" "+v.label+" amount")+'">').join(""):'<label class="field-label" for="nx-quick-record-amount">RECORDED AMOUNT ('+esc(cfg(p.compoundKey).unit)+')</label><input id="nx-quick-record-amount" type="number" min="0" step="any" class="inp">')+'<label class="field-label" for="nx-qnotes-'+i+'">NOTES · OPTIONAL</label><textarea id="nx-qnotes-'+i+'" class="inp" rows="2"></textarea></fieldset>').join("")+'<button type="button" id="nx-quick-record-review" class="btn-primary">Review entry</button></div><div id="nx-quick-record-summary" hidden><div class="nx-shared-review-title">Confirm recorded details</div><dl class="nx-shared-review-grid" id="nx-quick-record-grid"></dl><p class="hint">No record or inventory changes until confirmation.</p><div class="nx-unified-footer"><button type="button" class="btn-ghost" id="nx-quick-record-back">Back</button><button type="button" class="btn-primary" id="nx-quick-record-confirm">Confirm & save</button></div></div><p id="nx-quick-record-error" role="alert" hidden></p></section>',"#A78BFA");
 m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");const q=id=>m.querySelector(id),err=q("#nx-quick-record-error"),method=q("#nx-quick-record-method"),site=q("#nx-quick-record-site");
 const setError=e=>{err.textContent=e.message||String(e);err.hidden=false;};
 q("#x").onclick=closeModal;
 method.onchange=()=>{site.innerHTML='<option value="">'+(nexusAdminSites(method.value).length?"Choose site":"Not applicable")+'</option>'+nexusAdminSites(method.value).map(x=>'<option value="'+esc(x)+'">'+esc(nexusAdminSiteLabel(x))+'</option>').join("");};
 let reviewed=null;
 q("#nx-quick-record-review").onclick=()=>{
   try{
     const date=q("#nx-quick-record-date").value,route=method.value,where=site.value,group=combo?q("#nx-quick-group").value:"separate_injection";
     if(!Number.isFinite(Date.parse(date))||shiftedDayKey(date,Number(state.settings?.dayRolloverHour)||0)!==nexusQuickLogicalDay()||!route||(nexusAdminSites(route).length&&!nexusAdminSites(route).includes(where))||!group)throw Error("Review date, method, site and session type.");
     const comboId="quick-"+uid(),entries=qplans.map((p,i)=>{
       const name=p.compoundKey,nativeUnit=cfg(name).unit,divisor=nativeUnit==="mcg"?1000:1,chosen=[];
       if(tracked)m.querySelectorAll('.nx-qsrc[data-member="'+i+'"]').forEach(input=>{if(input.value==="")return;const n=Number(input.value),s=sources[i][Number(input.dataset.source)];if(!Number.isFinite(n)||n<=0||!s||!nexusPhysicalVialCompatible(s.route,route)||n/divisor>s.balance+0.000001)throw Error("Review exact vial, entered amount and compatible method.");chosen.push({...s,mg:n/divisor});});
       const expectedMassMg=tracked?chosen.reduce((a,b)=>a+b.mg,0):null,amount=tracked?expectedMassMg*divisor:Number(q("#nx-quick-record-amount").value);
       if(!Number.isFinite(amount)||amount<=0||tracked&&!chosen.length)throw Error("Enter a positive recorded amount for every selected protocol.");
       const kind=chosen.some(x=>x.kind==="blend")?"blend":"physical";
       if(kind==="blend"&&(chosen.length!==1||!["SubQ","IM"].includes(route)))throw Error("A whole premix needs one exact source.");
       const dose={id:uid(),date,dose:String(amount),method:route,site:where,notes:q("#nx-qnotes-"+i).value,symptoms:[],escalation:false,trackingMode:tracked?"backed":"untracked",...(combo||kind==="blend"?{comboId,comboAdministration:group}:{})};
       return {kind,intent:nexusQuickIntent(p),entry:{name,builtin:!!PEPTIDES[name],dose,method:route,nativeUnit,expectedMassMg,steps:chosen.map(({kitId,vialId,mg})=>({kitId,vialId,mg})),},chosen};
     });
     reviewed={comboId,date,method:route,grouping:group,entries};
     // Pure preflight for the same locked writer. No application mutation.
     if(combo||entries[0].kind==="blend")nexusPlanQuickComboBatch(state,{...reviewed,kind:combo?"combo":"blend-session"});
     else if(tracked){const e=entries[0];nexusPlanQuickAwareDose(state,e.entry.name,e.entry.builtin,e.entry.dose,false,e.intent,p=>nexusPlanQuickPhysicalDose(p,e.entry));}
     q("#nx-quick-record-grid").innerHTML='<dt>Date & time</dt><dd>'+esc(date)+'</dd><dt>Method</dt><dd>'+esc(route+(where?" · "+where:""))+'</dd>'+entries.map(e=>'<dt>'+esc(e.entry.name)+'</dt><dd>'+esc(e.entry.dose.dose+' '+e.entry.nativeUnit)+(tracked?e.chosen.map(s=>'<div>'+esc(s.label)+' · '+esc(s.mg)+' mg</div>').join(""):'<div>Record only · stock unchanged</div>')+'</dd>').join("");
     err.hidden=true;q("#nx-quick-record-fields").hidden=true;q("#nx-quick-record-summary").hidden=false;
   }catch(e){setError(e);}
 };
 q("#nx-quick-record-back").onclick=()=>{reviewed=null;q("#nx-quick-record-fields").hidden=false;q("#nx-quick-record-summary").hidden=true;err.hidden=true;};
 const button=q("#nx-quick-record-confirm");button.onclick=async()=>{
   if(button.disabled||!reviewed)return;button.disabled=true;try{
     const e=reviewed.entries[0];let r;
     if(combo||e.kind==="blend")r=await nexusCommitQuickComboBatch({...reviewed,kind:combo?"combo":"blend-session"});
     else if(tracked)r=await nexusCommitBackedPhysicalDose(e.entry,e.intent);
     else r=await nexusCommitUntrackedDose(e.entry.name,e.entry.dose,false,e.intent);
     if(!r)throw Error("No save confirmed. Check saved history and source.");
     closeModal();render();
   }catch(e){setError(e);button.disabled=false;}
 };
}

// Render in the existing Your schedule filter, never as a separate floating section.
function nexusQuickTodayEntries(view){
 const projection=nexusQuickDisplayProjection(nexusQuickLogicalDay());
 if(projection.error)return [];
 const rows=[];
 for(const t of projection.tracking){
   const p=state.quickPlans.find(p=>p.id===t.planId),recorded=projection.history.filter(h=>h.planId===t.planId).length;
   const due=projection.fixed.some(f=>f.planId===t.planId);
   const active=p.status==="active"&&!t.needsLifecycleReview;
   const visible=view==="today"?(active&&due)||recorded>0:view==="completed"?recorded>0:view==="active"?active:view==="all";
   if(!visible)continue;
   const sub=t.needsLifecycleReview?"Lifecycle review required":t.status==="planned"?"Planned · "+p.startDate:t.status==="paused"?"Paused":
      t.type==="flexible"?t.progress.count+" / "+p.weeklyTarget+" recorded this week":t.type==="as_needed"?(recorded?recorded+" recorded today":"As needed · no schedule"):
      recorded?recorded+" recorded today":due?"Planned day · no time assigned":"Fixed schedule";
   const group=view==="today"||view==="completed"?(recorded?"completed":"due"):active?"active":p.status==="paused"?"paused":"notstarted";
   const label=recorded?"Logged":active?(due?"Planned day":"Active"):p.status==="paused"?"Paused":"Planned";
   const data=allPeptides()[p.compoundKey]||{doses:[]};
   const html=renderCompoundCardCompact(p.compoundKey,data,view,false,{plan:p,sub,label,active,recorded,due});
   rows.push({group,html,compoundKey:p.compoundKey});
 }
 const closed=new Map();
 for(const h of nexusQuickHistoryRows(projection))if(!projection.tracking.some(t=>t.planId===h.planId)&&["today","completed"].includes(view)){
   if(!closed.has(h.label)&&!rows.some(r=>r.compoundKey===h.label))closed.set(h.label,h);
 }
 for(const h of closed.values()){
   const data=allPeptides()[h.label]||{doses:[]};
   // A later ordinary schedule owns the card; its recorded history remains visible.
   if(data.status!=="log_only"&&data.quickProtocolLogOnly!==true)continue;
   const plan=state.quickPlans?.find(p=>p.id===h.planId);
   rows.push({group:"completed",compoundKey:h.label,html:renderCompoundCardCompact(h.label,data,view,false,{plan,sub:"Recorded today",label:"Logged",active:false,recorded:1,due:false})});
 }
 return rows;
}
function nexusQuickCorrectionButtons(p,d){
 if(p.status!=="active"||d.quickPlanLocalDate!==nexusQuickLogicalDay())return "";
 if(d.preparedSessionId)return '<button type="button" class="btn-ghost nx-quick-prepared-undo" data-session="'+esc(d.preparedSessionId)+'">Undo syringe</button>';
 const group=d.comboId!=null&&nexusIsProtectedQuickComboDose(state,d),edit=group||d.trackingMode==="untracked"||d.sourceKind==="formulation-container"||d.allocations?.length===1;
 const button=(mode,label)=>'<button type="button" class="btn-ghost nx-quick-correction" data-plan="'+esc(p.id)+'" data-dose="'+esc(String(d.id))+'" data-mode="'+mode+'">'+label+'</button>';
 return '<div class="nx-quick-actions">'+(edit?button("edit",group?"Edit session":"Edit"):"")+button("undo",group?"Undo session":"Undo")+'</div>';
}
function nexusQuickCorrectionModal(p,d,mode){
 if(!d||!["edit","undo"].includes(mode))return;
 const old=JSON.parse(JSON.stringify(d)),intent={...nexusQuickIntent(p),expectedDose:old},name=p.compoundKey,builtin=!!PEPTIDES[name],nativeUnit=cfg(name).unit;
 const group=old.comboId!=null?nexusQuickComboLedger(state).find(e=>e.kind==="session"&&e.id===String(old.comboId)):null;
 const container=old.sourceKind==="formulation-container"?(state.formulationStocks||[]).find(x=>String(x.id)===String(old.sourceContainerId)):null;
 const formulation=container?.containerType==="capsule-bottle"?"capsule":container?.containerType==="nasal-bottle"?"nasal":null;
 const transaction=formulation?container.transactions?.find(x=>String(x.doseId)===String(old.id)&&x.doseSnapshot):null;
 const members=group?.members||[],isEdit=mode==="edit";
 const capturedMembers=members.map(r=>({name:r.name,bucket:r.bucket,dose:r.dose,expectedRevision:r.dose.quickPlanId?state.quickPlans.find(x=>x.id===r.dose.quickPlanId)?.revision:null}));
 const fields=isEdit?(group?members.map((r,i)=>'<fieldset class="nx-quick-fieldset"><legend class="field-label">'+esc(r.name)+'</legend>'+r.dose.allocations.map((a,j)=>'<label class="field-label" for="nx-qedit-'+i+'-'+j+'">Kit '+esc(String(a.kitId))+' · Vial '+esc(String(a.vialId))+' ('+esc(r.nativeUnit)+')</label><input class="inp" type="number" step="any" min="0" id="nx-qedit-'+i+'-'+j+'" value="'+esc(String(a.amount))+'">').join("")+'<label class="field-label" for="nx-qedit-note-'+i+'">Notes</label><textarea class="inp" id="nx-qedit-note-'+i+'">'+esc(r.dose.notes||"")+'</textarea></fieldset>').join(""):'<label class="field-label" for="nx-qedit-amount">'+(formulation==="capsule"?"Capsules":formulation==="nasal"?"Sprays":"Recorded amount ("+esc(nativeUnit)+")")+'</label><input class="inp" id="nx-qedit-amount" type="number" min="0" step="'+(formulation?"1":"any")+'" value="'+esc(String(formulation==="capsule"?old.capsuleCount??transaction?.count??"":formulation==="nasal"?old.sprayCount??transaction?.sprays??"":old.dose))+'"><label class="field-label" for="nx-qedit-notes">Notes</label><textarea class="inp" id="nx-qedit-notes">'+esc(old.notes||"")+'</textarea>'):"";
 const m=openModal('<section id="nx-quick-correction"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">'+(isEdit?"Correct record":"Undo record")+'</h2><div class="nx-dose-subtitle">'+esc(group?members.map(x=>x.name).join(" + "):name)+'</div></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><div class="nx-unified-body"><p class="hint">'+(group?"The complete original session is corrected together.":formulation||old.trackingMode==="backed"?"Only the original verified source may be restored or corrected.":"No inventory movement.")+'</p><p class="hint">Original date: '+esc(old.date)+'</p>'+fields+'<p id="nx-qedit-error" role="alert" class="nx-quick-error" hidden></p></div><div class="nx-unified-footer"><button class="btn-primary" id="nx-qedit-confirm" type="button">'+(isEdit?"Confirm correction":"Confirm Undo")+'</button></div></section>',"#A78BFA");
 m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");const q=x=>m.querySelector(x),b=q("#nx-qedit-confirm");q("#x").onclick=closeModal;
 b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{
   let result;
   if(group){
     const expectedMembers=capturedMembers;
     const command={operation:mode,comboId:group.id,reversalId:"quick-reversal-"+uid(),expectedMembers};
     if(isEdit){
       const comboId="quick-"+uid();
       command.replacement={comboId,date:group.date,method:group.method,grouping:group.grouping,kind:group.sessionKind,entries:members.map((r,i)=>{
         const divisor=r.nativeUnit==="mcg"?1000:1,steps=r.dose.allocations.map((a,j)=>{const amount=Number(q("#nx-qedit-"+i+"-"+j).value);if(!Number.isFinite(amount)||amount<=0)throw Error("Enter a positive amount for every original source");return {kitId:a.kitId,vialId:a.vialId,mg:amount/divisor};});
         const mass=steps.reduce((n,a)=>n+a.mg,0),dose={id:uid(),date:group.date,dose:String(mass*divisor),method:group.method,site:r.dose.site,notes:q("#nx-qedit-note-"+i).value,symptoms:r.dose.symptoms||[],escalation:!!r.dose.escalation,trackingMode:"backed",comboId,comboAdministration:group.grouping};
         return {kind:r.kind,intent:r.dose.quickPlanId?{planId:r.dose.quickPlanId,expectedRevision:expectedMembers[i].expectedRevision}:null,entry:{name:r.name,builtin:r.bucket==="peptides",dose,method:group.method,nativeUnit:r.nativeUnit,expectedMassMg:mass,steps}};
       })};
     }
     nexusPlanQuickComboCorrection(state,command);result=await nexusCommitQuickComboBatch(command);
   }else if(old.sourceKind==="formulation-container"){
     if(!formulation||!transaction)throw Error("Original container transaction unavailable");
     const tx={sourceId:container.id,transactionId:transaction.id,reversalId:"quick-reversal-"+uid(),doseId:old.id,compound:name};
     const command={type:isEdit?"edit":"reverse",tx};
     if(isEdit){
       const count=Number(q("#nx-qedit-amount").value);if(!Number.isSafeInteger(count)||count<=0)throw Error("Enter a positive whole count");
       command.replacement={id:"quick-form-"+uid(),doseId:String(uid()),sourceId:container.id,compound:name,date:old.date,nativeUnit,notes:q("#nx-qedit-notes").value,...(formulation==="capsule"?{count}:{sprays:count,method:"Nasal",trackingMode:"backed",sourceKind:"formulation-container"})};
     }
     result=await nexusCommitQuickFormulationOperation(formulation,command,intent);
   }else{
     const patch=isEdit?{dose:q("#nx-qedit-amount").value,notes:q("#nx-qedit-notes").value}:{};
     const entry={name,builtin,doseId:old.id,operation:mode,nativeUnit,patch};
     result=old.trackingMode==="untracked"?await nexusCommitQuickUntrackedDoseChange(entry,intent):await nexusCommitBackedDoseChange(entry,intent);
   }
   if(!result)throw Error("No correction confirmed. Review the original record and source.");closeModal();render();
 }catch(e){const error=q("#nx-qedit-error");error.hidden=false;error.textContent=e.message;b.disabled=false;}};
}
function nexusQuickProtocolCard(p,projection,sc){
 const tracking=projection.tracking.find(t=>t.planId===p.id);
 const schedule=p.type==="fixed"?(p.weekdays||[]).map(i=>["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][i]).join(", "):p.type==="flexible"?p.weeklyTarget+" per week":"As needed";
 const records=[...Object.values(state.peptides||{}),...Object.values(state.customPeptides||{})].flatMap(r=>r.doses||[]).filter(d=>d.quickPlanId===p.id);
 const labels={planned:"Planned",active:"In Progress",paused:"Paused",ended:"Completed",archived:"Archived"};
 const history=(p.lifecycleEvents||[]).map(e=>'<div class="nx-cal-history-row"><div><strong>'+esc(labels[e.to]||e.to)+'</strong><span>'+esc(e.day)+'</span></div></div>').join("");
 const doses=records.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(d=>'<div class="nx-cal-history-row"><div><strong>'+esc(d.quickPlanLocalDate)+'</strong><span>'+esc(d.dose+" "+(cfg(p.compoundKey).unit||"")+" · Recorded")+'</span></div>'+nexusQuickCorrectionButtons(p,d)+'</div>').join("");
 const day=nexusQuickLogicalDay(),within=day>=p.startDate&&(!p.endDate||day<=p.endDate);
 const more=nexusQuickActionChoices(p).length?'<button type="button" class="manage-proto-btn nx-quick-manage icon-btn" data-id="'+esc(p.id)+'" aria-label="Manage '+esc(p.name||p.compoundKey)+' protocol"><svg class="nx-unified-more-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></button>':"";
 const chevron='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
 return '<article class="card nexus-protocol-card nx-protocol-2-card nx-quick-lifecycle" data-quick-plan="'+esc(p.id)+'"><div class="nexus-protocol-card-head"><div style="flex:1;min-width:0"><div class="nx-proto-title">'+esc(p.name||p.compoundKey)+'</div><div class="nx-card-status">'+statusBadge(sc.label,sc.color)+'</div></div>'+more+'</div><div class="nexus-protocol-summary">'+esc(p.compoundKey+" · "+schedule)+'</div>'+
 (p.status==="draft"?'<button type="button" class="nx-proto-view-overview nx-quick-edit" data-id="'+esc(p.id)+'">Edit draft '+chevron+'</button>':'<details class="nx-quick-overview"><summary class="nx-proto-view-overview">View overview</summary><div class="nexus-protocol-muted">Started '+esc(p.startDate)+(p.endDate?" · Ends "+esc(p.endDate):"")+'</div><div class="nexus-protocol-muted">Protocol history · '+records.length+' recorded</div>'+history+doses+(!history&&!doses?'<p class="hint">No recorded history.</p>':'')+'</details>')+
 (tracking?.needsLifecycleReview?'<p class="hint">Lifecycle review required.</p>':'')+
 (p.status==="draft"&&(!p.endDate||day<=p.endDate)?'<button type="button" class="nx-proto-firstlog-action nx-quick-start-now" data-id="'+esc(p.id)+'" style="width:100%;min-height:48px;margin-top:10px">Start now</button><div class="nexus-protocol-muted" style="margin-top:6px">Sets today as the start date. Logging your first dose is optional.</div>':p.status==="planned"&&within?'<button type="button" class="nx-proto-firstlog-action nx-quick-start-now" data-id="'+esc(p.id)+'" style="width:100%;min-height:48px;margin-top:10px">Start now</button>':"")+'</article>';
}
// Reuse the shared form selection and product-sheet patterns; keep entry routes independent.
function nexusProtocolCreationChooser(){
  const option=(id,label,detail)=>`<button type="button" id="${id}" class="nx-kit-type-choice"><strong>${label}</strong><span>${detail}</span></button>`;
  const m=openModal(`<section id="nx-protocol-create-menu"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">Create a protocol</h2></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><div class="nx-open-vial-form-options nx-quick-choices">${option("nx-quick-new","Quick Protocol","Simple single-compound tracking with a short setup.")}${option("nx-full-protocol-new","Full Protocol","Structured cycles, phases and multiple compounds.")}</div></section>`,"#A78BFA");
  m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");
  m.querySelector("#x").onclick=()=>closeModal();
  m.querySelector("#nx-quick-new").onclick=()=>{closeModal();nexusQuickPlanWizard();};
  m.querySelector("#nx-full-protocol-new").onclick=()=>{closeModal();protocolBuilderModal();};
}
function nexusQuickPlanWizard(existing){
  const catalogue=nexusQuickPlanCatalogue();
  if(existing&&existing.status!=="draft")return;
  const editing=!!existing;
  const draft=existing?JSON.parse(JSON.stringify(existing)):{id:"qp-"+(globalThis.crypto?.randomUUID?.()||String(uid())),compoundKey:"",type:"",status:"draft",startDate:localDate(),endDate:null,name:"",notes:""};
  const revision=draft.revision;delete draft.revision;
  let step=1,saving=false;
  const wd=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const typeLabel={fixed:"Fixed days",flexible:"Flexible weekly",as_needed:"As needed"};
  const m=openModal(`<section id="nx-quick-wizard"><div class="nx-dose-head nx-shared-sheet-header"><div><h2 class="nx-dose-title">${editing?"Edit Quick Protocol":"New Quick Protocol"}</h2><div id="nx-quick-step" class="nx-dose-subtitle" aria-live="polite"></div></div><button type="button" id="x" class="nx-dose-close" aria-label="Close">✕</button></div><div id="nx-quick-fields" class="nx-dose-form"></div><p id="nx-quick-error" class="nx-validation-inline" role="alert" hidden></p></section><div><button type="button" id="nx-quick-back" class="btn-ghost">Back</button><button type="button" id="nx-quick-next" class="btn-primary">Continue</button></div>`,"#A78BFA");
  m.classList.add("nx-shared-form-sheet","nx-quick-protocol-sheet");
  const field=m.querySelector("#nx-quick-fields"),err=m.querySelector("#nx-quick-error"),next=m.querySelector("#nx-quick-next");
  function issue(message){err.hidden=!message;err.textContent=message||"";}
  // Editing a schedule clears stale validation; Continue still runs the full guard.
  for(const event of ["input","change"])field.addEventListener(event,()=>{if(step===1&&!saving&&!err.hidden)issue("");});
  function draw(){
    issue("");m.querySelector(".nx-unified-body")?.scrollTo(0,0);m.querySelector("#nx-quick-step").textContent=step+" of 2 · "+(step===1?"Schedule":"Review and save");
    m.querySelector("#nx-quick-back").hidden=step===1;next.textContent=step===1?"Continue":"Save draft";
    if(step===1){
      field.innerHTML=`<div class="nx-quick-field"><label class="field-label" for="nx-quick-compound">Compound</label><select class="inp" id="nx-quick-compound" ${editing?"disabled":""}><option value="">Choose a compound</option>${catalogue.map(n=>`<option value="${esc(n)}" ${n===draft.compoundKey?"selected":""}>${esc(n)}</option>`).join("")}</select></div><fieldset class="nx-quick-fieldset"><legend class="field-label">Schedule type</legend><div class="nx-quick-options">${[["fixed","Fixed days","Choose specific weekdays."],["flexible","Flexible weekly","Track a weekly target without assigning days."],["as_needed","As needed","No scheduled or overdue tasks."]].map(([key,label,detail])=>`<label class="nx-kit-type-choice nx-quick-radio"><input type="radio" name="nx-quick-type" value="${key}" ${draft.type===key?"checked":""}/><span><strong>${label}</strong><span>${detail}</span></span></label>`).join("")}</div></fieldset><div id="nx-quick-cadence"></div>`;
      field.querySelector("#nx-quick-compound").onchange=e=>{draft.compoundKey=e.target.value;};
      const cadence=field.querySelector("#nx-quick-cadence");
      function drawCadence(){
        cadence.innerHTML=draft.type==="fixed"?`<fieldset class="nx-quick-fieldset nx-quick-field"><legend class="field-label">Weekdays</legend><div class="nx-quick-weekdays">${wd.map((day,i)=>`<label class="nx-kit-type-choice nx-quick-day"><input type="checkbox" data-day="${i}" ${draft.weekdays?.includes(i)?"checked":""}>${day}</label>`).join("")}</div></fieldset>`:draft.type==="flexible"?`<div class="nx-quick-field"><label class="field-label" for="nx-quick-target">Weekly tracking target</label><input class="inp" id="nx-quick-target" type="number" min="1" step="1" inputmode="numeric" value="${esc(draft.weeklyTarget??"")}" placeholder="Enter count"><p class="hint">Tracks your recorded count; no make-up instructions.</p></div>`:"";
        cadence.querySelectorAll("[data-day]").forEach(el=>el.onchange=()=>{const set=new Set(draft.weekdays||[]);el.checked?set.add(+el.dataset.day):set.delete(+el.dataset.day);draft.weekdays=[...set].sort((a,b)=>a-b);});
        const target=cadence.querySelector("#nx-quick-target");if(target)target.oninput=()=>{draft.weeklyTarget=target.value===""?undefined:Number(target.value);};
      }
      field.querySelectorAll('input[name="nx-quick-type"]').forEach(el=>el.onchange=()=>{if(draft.type!==el.value){draft.type=el.value;delete draft.weekdays;delete draft.weeklyTarget;if(draft.type==="fixed")draft.weekdays=[];drawCadence();}});
      drawCadence();
    }else{
      const cadence=draft.type==="fixed"?(draft.weekdays||[]).map(i=>wd[i]).join(", "):draft.type==="flexible"?draft.weeklyTarget+" per week":"No scheduled days";
      field.innerHTML=`<section class="nx-dose-section"><h3 class="nx-shared-review-title">Schedule summary</h3><dl class="nx-shared-review-grid"><dt>Compound</dt><dd>${esc(draft.compoundKey)}</dd><dt>Schedule</dt><dd>${esc(typeLabel[draft.type])}</dd><dt>Frequency</dt><dd>${esc(cadence)}</dd></dl></section><div class="nx-quick-field"><label class="field-label" for="nx-quick-name">Name (optional)</label><input class="inp" id="nx-quick-name" maxlength="160" value="${esc(draft.name)}" placeholder="${esc(draft.compoundKey)}"></div><div class="nx-quick-field"><label class="field-label" for="nx-quick-start">Start date</label><input class="inp" id="nx-quick-start" type="date" value="${esc(draft.startDate)}"></div><div class="nx-quick-field"><label class="field-label" for="nx-quick-end">End date (optional)</label><input class="inp" id="nx-quick-end" type="date" value="${esc(draft.endDate||"")}"></div><div class="nx-quick-field"><label class="field-label" for="nx-quick-notes">Notes (optional)</label><textarea class="inp" id="nx-quick-notes" maxlength="2000" rows="2">${esc(draft.notes)}</textarea></div><p class="nx-shared-review-footnote">Saved as a draft only. Existing schedules, logs and inventory remain unchanged.</p>`;
      for(const [id,key] of [["name","name"],["start","startDate"],["end","endDate"],["notes","notes"]])field.querySelector("#nx-quick-"+id).oninput=e=>{draft[key]=key==="endDate"?(e.target.value||null):e.target.value;};
    }
  }
  m.querySelector("#x").onclick=()=>{if(!saving)closeModal();};
  m.querySelector("#nx-quick-back").onclick=()=>{if(!saving){step=1;draw();}};
  next.onclick=async()=>{
    if(saving)return;
    try{
      if(step===1){
        if(!draft.compoundKey)throw Error("Choose a compound.");
        if(!draft.type)throw Error("Choose a schedule type.");
        if(draft.type==="fixed"&&!draft.weekdays?.length)throw Error("Choose at least one weekday.");
        if(draft.type==="flexible"&&(!Number.isSafeInteger(draft.weeklyTarget)||draft.weeklyTarget<1))throw Error("Enter a whole-number weekly tracking target of at least 1.");
      }
      NexusQuickPlans.model.validate(draft);
      if(step===1){step=2;draw();return;}
      saving=true;next.disabled=true;next.textContent="Saving…";
      const operation=editing?{kind:"edit-draft",expectedRevision:revision,draft}:{kind:"create-draft",draft};
      // Existing shared verified-state snapshot is required for LIVE; DEMO uses
      // the same scoped transform in isolated in-memory state, never live storage.
      let result;
      if(_demoActive){nexusDemoQuickVerifyCurrent();result=NexusQuickPlans.persistence.planDraftChange(state,operation,catalogue);}
      else{
        const writer=nexusWriter(),serialized=writer.expected();
        if(typeof serialized!=="string")throw Error("Durable state unavailable; reload before saving.");
        const durable=JSON.parse(serialized);
        const persistent=value=>JSON.stringify(Object.fromEntries(Object.entries(value).filter(([key])=>!key.startsWith("_"))));
        if(persistent(state)!==persistent(durable))throw Error("Unsaved persistent changes are pending; reload before saving.");
        const transient=Object.fromEntries(Object.entries(state).filter(([key])=>key.startsWith("_")));
        result=await NexusQuickPlans.persistence.saveDraft(writer,durable,operation,catalogue);
        result.next={...result.next,...transient};
        _nexusLastSavedSnapshot=writer.expected();
        clearSaveWarningAfterVerifiedWrite();
      }
      if(_demoActive)nexusDemoQuickRemember(result.next);else state=result.next;
      const showSavedDraft=tab==="home"&&modalEl?.querySelector(".modal")===m;
      if(modalEl?.querySelector(".modal")===m)closeModal();
      if(showSavedDraft){tab="protocols";render();window.scrollTo(0,0);}
      else renderBody();
    }catch(error){
      if(saving&&!_demoActive)showSaveWarning();
      if(modalEl?.querySelector(".modal")===m){saving=false;next.disabled=false;next.textContent=step===1?"Continue":"Save draft";issue(String(error?.message||"Draft could not be saved.").replace(/\bQuick Plans\b/g,"Quick Protocols").replace(/\bQuick Plan\b/g,"Quick Protocol"));}
    }
  };
  draw();
}

function renderBody() {
  const app=$("#app"); let inner="";
  if(tab==="home")    inner=homeView();
  else if(tab==="trends") inner=trendsView();
  else if(tab==="calendar") inner=`<h1 class="serif greet">Calendar</h1>${protocolCalendarView()}`;
  else if(tab==="stash")  inner=stashView();
  else if(tab==="plans")  inner=plansView();
  else if(tab==="protocols") inner=protocolsView();
  else if(tab==="profile") inner = profileView();
  else if(tab==="amino")   inner=aminoView();
  else if(tab==="learn") {
    if (state._guideOpen!=null) inner = guideDetail(state._guideOpen);
    else if (state._discoverOpen!=null) inner = discoverDetail(state._discoverOpen);
    else inner = `<h1 class="serif greet">Learn</h1>${learnContent()}`;
  }
  // Product-wide screen boundary: shared design and accessible content region.
  const nx2Screen = ['home','trends','calendar','stash','plans','protocols','profile','amino','learn'].includes(tab)?tab:'other';
  inner = `<section class="nx2-page nx2-page--${nx2Screen}" aria-label="${({home:'Today',trends:'Trends',calendar:'Calendar',stash:'Stash',plans:'Plans',protocols:'Protocols',profile:'Profile and settings',amino:'Nexus',learn:'Learn'})[nx2Screen]||'Nexus'}">${inner}</section>`;
  const themeIcon = document.documentElement.dataset.theme==="light"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15.3A8.5 8.5 0 0 1 8.7 4a8.5 8.5 0 1 0 11.3 11.3Z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const hasUnseenUpdate = CURRENT_CHANGELOG_VERSION > (state.settings.lastSeenChangelog||0);
  const profileBtn = tab==="profile" ? "" : `<div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px"><button id="profile-btn" aria-label="Open profile" title="Profile" style="position:relative;background:var(--surface-2);border:1px solid var(--border);color:var(--t2);border-radius:20px;padding:4px 12px 4px 4px;font-size:12px;display:flex;align-items:center;gap:6px">
  ${state.profile.avatar
    ?`<img src="${state.profile.avatar}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;flex-shrink:0">`
    :`<span class="nx-profile-avatar-fallback" aria-hidden="true"><svg class="nx-avatar-placeholder" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.3-4 2.8-6 7-6s6.7 2 7 6"/></svg></span>`}
  <span style="color:var(--t3)">Profile</span>${hasUnseenUpdate?`<span style="position:absolute;top:2px;right:2px;width:8px;height:8px;border-radius:50%;background:#A78BFA;border:1.5px solid var(--bg)"></span>`:""}</button><button id="theme-toggle" aria-label="Toggle light and dark theme" title="Toggle light/dark">${themeIcon}</button></div>`;
  // Keep the existing Profile/theme controls and handlers; Today groups them with Alerts.
  if(tab==="home") inner=inner.replace('<div class="nx-today-header-actions">','<div class="nx-today-header-actions">'+profileBtn);
  app.innerHTML = `<div id="body" class="nexus-screen-${tab}">${tab==="home"?"":profileBtn}${inner}</div>`;
  wireBody();
}

// ─── Missing helpers ──────────────────────────────────────────────────────────
function wireCalTips() {
  document.querySelectorAll(".calday").forEach(b=>{
    b.addEventListener("mouseenter",()=>{
      const tip=document.getElementById("cal-tip"); if(!tip) return;
      const content=buildTipContent(b.dataset.date);
      if(!content){tip.style.display="none";return;}
      tip.innerHTML=content; tip.style.display="block";
      const rect=b.getBoundingClientRect();
      tip.style.left=Math.min(rect.left,window.innerWidth-200)+"px";
      tip.style.top=(rect.top+window.scrollY-tip.offsetHeight-6)+"px";
    });
    b.addEventListener("mouseleave",()=>{ const t=document.getElementById("cal-tip");if(t)t.style.display="none"; });
  });
}
function buildTipContent(dateIso) {
  if(!dateIso) return "";
  const k=dayKey(dateIso);
  const aps=allPeptides();
  const doses=Object.entries(aps).flatMap(([n,p])=>(p.doses||[]).filter(d=>dayKey(d.date)===k).map(d=>({...d,pep:n})));
  const log=state.dailyLogs.find(l=>dayKey(l.date)===k);
  const wt=state.weightLogs.find(w=>dayKey(w.date)===k);
  const reschedFrom=Object.entries(aps).flatMap(([n,p])=>(p.reschedules||[]).filter(r=>dayKey(r.originalDate)===k).map(r=>({...r,pep:n})));
  if(!doses.length&&!log&&!wt&&!reschedFrom.length) return "";
  const lines=[];
  if(doses.length) lines.push(doses.map(d=>`💉 ${esc(d.pep)}${d.dose?" "+esc(d.dose)+cfg(d.pep).unit:""}`).join("<br>"));
  if(reschedFrom.length) lines.push(reschedFrom.map(r=>`↺ ${esc(r.pep)} rescheduled → ${fmtDate(r.newDate)}`).join("<br>"));
  if(log){const mood=MOODS.find(m=>m.v===log.mood);if(mood)lines.push(mood.emoji+" "+mood.label);}
  if(wt) lines.push(`⚖ ${esc(wt.weight)} ${state.settings.weightUnit}`);
  return lines.join("<br>");
}
function checkAndNotify() {
  if(!state.settings.remindersEnabled) return;
  const today=localDate();
  if(state.settings.lastNotifyDate===today) return;
  const aps=allPeptides();
  const due=[], overdue=[];
  Object.entries(aps).filter(([,d])=>(d.doses||[]).length&&(d.status||"active")==="active").forEach(([n,d])=>{
    const last=[...d.doses].sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
    if(!last) return;
    const nextDay=addDays(dayKey(last.date),d.scheduleDays);
    if(nextDay===today) due.push(n);
    else if(nextDay<today) overdue.push(n);
  });
  if((due.length||overdue.length)&&"Notification" in window&&Notification.permission==="granted"){
    const msg=overdue.length?`💉 ${overdue[0]} overdue`:`💉 ${due[0]} due today`;
    try{new Notification("Nexus",{body:msg,icon:"/icon.png"});}catch(e){}
    void nexusCommitScopedStateChange({kind:"setting",key:"lastNotifyDate",value:today});
  }
}
function enableReminders() {
  if(!("Notification" in window)){alert("Notifications not supported in this browser.");return;}
  Notification.requestPermission().then(async p=>{const saved=await nexusCommitScopedStateChange({kind:"setting",key:"remindersEnabled",value:p==="granted"});if(!saved)return;if(p!=="granted")alert("Please allow notifications in your browser settings.");render();});
}
function disableReminders() {
  void nexusCommitScopedStateChange({kind:"setting",key:"remindersEnabled",value:false}).then(saved=>{if(saved)render();});
}
// Phase 2A: five primary destinations, with secondary destinations retained in More.
// The existing screen renderers and application state are unchanged.
function renderTabbar() {
  // Keyboard users can bypass the persistent navigation and reach the current screen.
  if(!document.querySelector('.nx-a11y-skip')){
    const skip=document.createElement('a');
    skip.className='nx-a11y-skip';skip.href='#app';skip.textContent='Skip to app content';
    document.body.prepend(skip);
  }
  document.getElementById('app')?.setAttribute('tabindex','-1');
  document.querySelector('.tabbar')?.remove();
  document.querySelector('#nexus-more-panel')?.remove();
  const nav = document.createElement('nav');
  nav.className = 'tabbar nexus-tabbar-v2';
  nav.setAttribute('aria-label', 'Primary navigation');
  const moreTabs = ['trends','plans','amino','profile'];
  const tabs = [['home','Today'],['calendar','Calendar'],['protocols','Protocol'],['stash','Stash'],['more','More']];
  const goTo = (id) => {
    // A fresh Calendar visit always opens the current month's calendar,
    // not the previously selected Logs tab or an old month offset.
    if (id === 'calendar') {
      state._protoCalSub = 'month';
      state._calOff = 0;
    }
    // Primary Stash navigation opens its default root, not a remembered Other forms/Supplies tab.
    // In-page category switching and the Add Other Form post-save destination still persist within that visit.
    if (id === "stash") state._stashSub = "kits";
    if (id === "plans") state._plansSub = "goals";
    if (id === "trends") state._nxHistorySelected = null; // Fresh tab entry starts at Trends home.
    // A fresh Profile visit should not resurrect the last Settings subpage.
    // Keep normal in-page Settings Back navigation and all saved profile data.
    if (id === "profile") {
      state._profileTab = "profile";
      state._settingsDetail = null;
    }
    tab=id;
    state._guideOpen=null; state._discoverOpen=null;
    state._compoundIntel=null; state._intelReturn=null;
    state._profileReturn=null;
    render(); window.scrollTo(0,0);
  };
  tabs.forEach(([id,label]) => {
    const button = document.createElement('button');
    button.type='button'; button.dataset.tab=id;
    const selected = tab===id || (id==='more' && moreTabs.includes(tab));
    if(selected) button.className='active';
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',selected?'true':'false');
    if(selected) button.setAttribute('aria-current','page');
    const path=id==='more' ? '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>' : (ICONS[id]||'');
    button.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg><span>${label}</span>`;
    button.onclick=()=>id==='more' ? showNexusMorePanel(goTo) : goTo(id);
    nav.appendChild(button);
  });
  document.body.appendChild(nav);
}
function showNexusMorePanel(goTo) {
  document.querySelector('#nexus-more-panel')?.remove();
  const backdrop=document.createElement('div');
  backdrop.id='nexus-more-panel'; backdrop.className='nexus-more-backdrop';
  const sheet=document.createElement('section');
  sheet.className='nexus-more-sheet'; sheet.setAttribute('role','dialog');
  sheet.setAttribute('aria-modal','true'); sheet.setAttribute('aria-label','More destinations');
  sheet.innerHTML=`<div class="nexus-more-handle" aria-hidden="true"></div><div class="nexus-more-heading"><strong>More</strong><button type="button" aria-label="Close menu" class="nexus-more-close">✕</button></div><p>Explore additional Nexus tools</p><div class="nexus-more-items"></div>`;
  const close=()=>{backdrop.remove();document.removeEventListener('keydown',onKey);};
  const onKey=(e)=>{if(e.key==='Escape')close();};
  document.addEventListener('keydown',onKey);
  backdrop.onclick=(e)=>{if(e.target===backdrop)close();};
  sheet.querySelector('.nexus-more-close').onclick=close;
  [['trends','Trends','History and analytics'],['plans','Plans','Schedules and planning'],['amino','Nexus','AI assistant and insights'],['profile','Profile & Settings','Preferences and account']].forEach(([id,label,detail])=>{
    const item=document.createElement('button'); item.type='button'; item.className='nexus-more-item';
    const title=document.createElement('strong');title.textContent=label;
    const desc=document.createElement('small');desc.textContent=detail;
    const arrow=document.createElement('span');arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
    const texts=document.createElement('span');texts.append(title,desc);item.append(texts,arrow);
    item.onclick=()=>{close();goTo(id);};
    sheet.querySelector('.nexus-more-items').appendChild(item);
  });
  backdrop.appendChild(sheet);document.body.appendChild(backdrop);
  sheet.querySelector('.nexus-more-close').focus();
}

function render() {
  try {
    renderBody();
  } catch(e) {
    console.error("renderBody failed:", e);
    const app = document.getElementById("app");
    if(app) app.innerHTML = `<div id="body"><div class="card" style="border-color:#ff4d4d44;margin-top:20px"><div style="color:#ff4d4d;font-size:13px;margin-bottom:6px">⚠️ Something failed to render</div><div style="font-size:11px;color:var(--t4);font-family:monospace">${e.message}</div></div></div>`;
  }
  renderTabbar();
  // Demo banner
  const demoBanner = document.getElementById("demo-banner");
  if(demoBanner) {
    demoBanner.style.display = isDemoMode() ? "block" : "none";
    const appEl = document.getElementById("app");
    if(appEl) appEl.style.paddingTop = isDemoMode() ? "calc(env(safe-area-inset-top) + 42px)" : "calc(env(safe-area-inset-top) + 8px)";
  }
  checkAndNotify();
}

