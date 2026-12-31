import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','tests/protocol-required-fields.test.cjs'],{stdio:'inherit'});
import {chromium} from 'playwright';

const VERSION=JSON.parse(fs.readFileSync('release/release.json','utf8')).version;
const demo=path.resolve('dist/Nexus_'+VERSION+'_FULL_DEMO.html');
const results=[];
if(!fs.existsSync(demo))throw Error('Missing full app DEMO artifact');
if(!fs.readFileSync('assets/js/11-nexus.js','utf8').includes('nx-proto-firstlog-action'))throw Error('DS2 first-log action missing');
if(!fs.readFileSync('assets/css/nexus-hybrid-preview.css','utf8').includes('.nx-proto-firstlog-action'))throw Error('DS2 first-log lavender styling missing');

const protocolSource=fs.readFileSync('assets/js/11-nexus.js','utf8');
const supplySource=fs.readFileSync('assets/js/09-nexus.js','utf8');
const ds2Css=fs.readFileSync('assets/css/nexus.css','utf8');
if(!protocolSource.includes('class="nx-pb-phase-timeline-label">Phase timeline</div>')||protocolSource.includes('📊 PHASE TIMELINE'))
  throw Error('Protocol phase timeline heading must use plain DS2 label');
if(!supplySource.includes('class="nx-supply-planner-heading">Supply Planner</span>')||supplySource.includes('📊 SUPPLY PLANNER'))
  throw Error('Supply Planner heading must use plain DS2 typography without emoji');
if(!ds2Css.includes('.nx-pb-phase-timeline-label')||!ds2Css.includes('.nx-supply-planner-heading'))
  throw Error('Scoped DS2 typography missing for protocol and Supply Planner');
if(!protocolSource.includes('class="nx-pb-timeline-legend"')||!protocolSource.includes('class="nx-pb-gantt-label"')||!ds2Css.includes('.nx-pb-phase-timeline .nx-pb-gantt-label'))
  throw Error('DS2 phase timeline labels and legend must use readable scoped styles');

const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
function check(pass,message){if(!pass)throw Error(message)}
try{
 for(const width of [320,390]){
  for(const theme of ['dark','light']){
   for(const kind of ['live','demo']){
    const ctx=await browser.newContext({viewport:{width,height:840},isMobile:true,hasTouch:true});
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(kind==='live'?'http://127.0.0.1:8777/':'file://'+demo,{waitUntil:'domcontentloaded'});
    // Startup is an awaited exclusive write; initialize fictional tests only
    // after the first render and commit LIVE fixtures via the same coordinator.
    await page.waitForFunction(()=>{const root=document.querySelector('#app');
      return root&&!root.textContent.includes('LOADING…');});
    await page.evaluate(async value=>{
      const fixture=buildDemoState('weight_loss');
      fixture.profile.onboardingDone=true;
      // The fictional starter kits can use legacy vial shapes. Real Nexus
      // normalizes its inventory during boot before it acknowledges storage.
      // Normalize this synthetic fixture before the first durable save too;
      // otherwise rendering lazily adds supplies[].vials and the correct
      // exclusive writer rejects an unrelated settings edit as unsaved stock.
      state=fixture;
      migrateToInventoryV2();
      (state.supplies||[]).forEach(kit=>{
        if(!kit.isBlend){migrateKitToV2(kit);ensureKitVials(kit);}
      });
      const normalized=JSON.parse(JSON.stringify(state));
      if(_demoActive)state=normalized;
      else {
        const writer=nexusWriter(),raw=writer.expected();
        const before=raw===null?null:JSON.parse(raw);
        const result=await writer.transaction(before,()=>({next:normalized}));
        state=result.next;_nexusLastSavedSnapshot=writer.expected();
      }
      document.documentElement.dataset.theme=value;
    },theme);
    // Source-backed fictional protocol reminders: day boundaries, pauses and
    // non-destructive manual completion. Run in LIVE and standalone DEMO.
    const protocolAlerts=await page.evaluate(()=>{
      const previous=JSON.parse(JSON.stringify(state));
      try {
        const name=Object.keys(PEPTIDES)[0],today=localDate();
        const phase=(weeks=1)=>({type:"dose",durationWeeks:weeks,dose:1});
        state.peptides={};state.customPeptides={};state.supplies=[];
        state.settings.phaseRemindersEnabled=true;
        const proto={id:"qa-reminder-protocol",name:"Fictional reminder schedule",status:"active",
          startDate:today,compounds:[{name,phases:[phase(),phase()]}]};
        state.protocols=[proto];
        const alerts=()=>buildReminders().filter(x=>x.type==="phase").map(x=>x.title);
        const first=alerts();
        // A seven-day phase warning must not compete with a Phase 1 starts-today
        // alert. Use a 2-week opening phase to test the pure upcoming transition.
        proto.compounds[0].phases=[phase(2),phase()];
        proto.startDate=addDays(today,-7);const inSeven=alerts();
        proto.compounds[0].phases=[phase(),phase()];
        proto.startDate=addDays(today,-6);const nextDay=alerts();
        proto.startDate=addDays(today,-7);const transition=alerts();
        proto.compounds[0].phases=[phase()];
        proto.startDate=today;const seven=alerts();
        proto.startDate=addDays(today,-6);const one=alerts();
        proto.startDate=addDays(today,-7);const ended=alerts();
        proto.status="paused";proto.pausedAt=today;const paused=alerts();
        proto.status="completed";const completed=alerts();
        proto.status="active";proto.startDate=addDays(today,1);const future=alerts();
        proto.status="planned";const plannedFuture=alerts();
        proto.startDate=today;const plannedStart=alerts();
        proto.startDate=addDays(today,-2);const plannedOverdue=alerts();
        const stateBefore=JSON.stringify({protocols:state.protocols,peptides:state.peptides,supplies:state.supplies});
        alerts();
        const unchanged=stateBefore===JSON.stringify({protocols:state.protocols,peptides:state.peptides,supplies:state.supplies});
        return {first,inSeven,nextDay,transition,seven,one,ended,paused,completed,future,plannedFuture,plannedStart,plannedOverdue,unchanged};
      } finally {state=previous;}
    });
    check(protocolAlerts.first.some(x=>x.includes("Phase 1 starts today")) &&
      protocolAlerts.inSeven.some(x=>x.includes("phase change in 7 days")),
      "Protocol Phase 1/7-day transition alert missing: "+JSON.stringify(protocolAlerts));
    check(protocolAlerts.nextDay.some(x=>x.includes("enters Phase 2 tomorrow")) &&
      protocolAlerts.transition.some(x=>x.includes("enters Phase 2 today")),
      "Phase transition day alerts missing: "+JSON.stringify(protocolAlerts));
    check(protocolAlerts.seven.some(x=>x.includes("ends in 7 days")) &&
      protocolAlerts.one.some(x=>x.includes("ends in 1 day")) &&
      protocolAlerts.ended.some(x=>x.includes("protocol schedule ended")),
      "Protocol 7-day/1-day/end-day reminders missing: "+JSON.stringify(protocolAlerts));
    check(!protocolAlerts.paused.length && !protocolAlerts.completed.length &&
      protocolAlerts.future.some(x=>x.includes("Phase 1 starts tomorrow")) &&
      protocolAlerts.plannedFuture.some(x=>x.includes("Phase 1 starts tomorrow")) &&
      protocolAlerts.plannedStart.some(x=>x.includes("Phase 1 starts today")) &&
      !protocolAlerts.plannedOverdue.length && protocolAlerts.unchanged,
      "Protocol pause/completion/future/non-destructive reminder regression: "+JSON.stringify(protocolAlerts));

    // Issue #155 — real app modal actions, fictional local fixture, mocked save acknowledgement.
    // Production state / browser storage is never written by this scoped handoff test.
    const renewal=await page.evaluate(async()=>{
      const previous=state;
      const originalCommit=nexusCommitCurrentState;
      let commits=0;
      try {
        state=JSON.parse(JSON.stringify(previous));
        const old={id:"qa-finished-reta",name:"Previous Reta",status:"completed",
          startDate:addDays(localDate(),-60),compounds:[{name:"Retatrutide",
            route:"SubQ",phases:[{type:"dose",durationWeeks:4,dose:1}]}]};
        state.protocols=[old];
        state.protocolDoseFollowupAcknowledged={};
        const dose={id:"qa-reta-dose",date:localDate(),asNeeded:false};
        // Model real nexusCommitCurrentState rejection: it restores a canonical
        // durable snapshot. The follow-up must not overwrite that recovered data.
        nexusCommitCurrentState=async()=>{commits++;
          state.protocolDoseFollowupAcknowledged={persistedOther:"safe"};
          return false;
        };
        const failOpened=nexusPostProtocolDoseFollowup("Retatrutide",dose,false);
        document.querySelector("#nexus-followup-new")?.click();
        await new Promise(resolve=>setTimeout(resolve,20));
        const failurePreserved=!!document.querySelector("#nexus-followup-new")&&
          !document.querySelector("#proto-builder-wrap")&&
          !state.protocolDoseFollowupAcknowledged["qa-finished-reta|Retatrutide"]&&
          state.protocolDoseFollowupAcknowledged.persistedOther==="safe";
        closeModal();
        nexusCommitCurrentState=async()=>{commits++;await Promise.resolve();return true;};
        const opened=nexusPostProtocolDoseFollowup("Retatrutide",dose,false);
        document.querySelector("#nexus-followup-new")?.click();
        await new Promise(resolve=>setTimeout(resolve,20));
        const builder=document.querySelector("#proto-builder-wrap");
        const renewalVisible=!!builder&&!!document.querySelector(".nx-proto-stack-selected");
        const preselected=!!builder?.textContent.includes("Retatrutide");
        const newNeverPersisted=state.protocols.length===1&&state.protocols[0].id===old.id;
        closeModal();
        state.protocolDoseFollowupAcknowledged={};
        const updateOpened=nexusPostProtocolDoseFollowup("Retatrutide",dose,false);
        document.querySelector("#nexus-followup-update")?.click();
        await new Promise(resolve=>setTimeout(resolve,20));
        const editVisible=!!document.querySelector("#proto-builder-wrap")?.textContent.includes("Edit Protocol");
        const oldUnchanged=JSON.stringify(state.protocols[0])===JSON.stringify(old);
        closeModal();
        return {failOpened,failurePreserved,opened,renewalVisible,preselected,newNeverPersisted,updateOpened,editVisible,oldUnchanged,commits};
      } finally {nexusCommitCurrentState=originalCommit;state=previous;closeModal();}
    });
    check(renewal.failOpened&&renewal.failurePreserved&&renewal.opened&&renewal.renewalVisible&&renewal.preselected&&renewal.newNeverPersisted&&
      renewal.updateOpened&&renewal.editVisible&&renewal.oldUnchanged&&renewal.commits===3,
      "Protocol follow-up async/new/edit regression: "+JSON.stringify(renewal));

    // Approved Start Now: no write on cancel, today on explicit confirmation,
    // dose log optional and no mutation of existing historical doses/stock.
    const startNow=await page.evaluate(async()=>{
      const previous=state,originalCommit=nexusCommitCurrentState,previousTab=tab;
      try{
        state=JSON.parse(JSON.stringify(previous));
        state._protocolStatusFilter="all";
        state.protocols=[{id:"qa-start-now",name:"QA Start Now",status:"planned",
          startDate:"2027-02-01",schedule:{type:"Weekly",days:[1],dosesPerDay:1,times:["08:00"]},
          compounds:[{name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:false,
            phases:[{type:"dose",durationWeeks:4,dose:"1"}]}]}];
        const beforeDoses=JSON.stringify(state.peptides?.Retatrutide?.doses||[]);
        const beforeSupplies=JSON.stringify(state.supplies||[]);
        let saves=0;nexusCommitCurrentState=async()=>{saves++;return true;};
        tab="protocols";renderBody();
        const button=document.querySelector(".proto-start-now");
        const visible=!!button&&button.textContent.toLowerCase().includes("start now");
        button?.click();
        const confirmation=!!document.querySelector("#ca-ok")&&
          document.querySelector(".modal")?.textContent.includes("sets its start date");
        document.querySelector("#ca-cancel")?.click();
        const cancellation=state.protocols[0].status==="planned"&&saves===0;
        document.querySelector(".proto-start-now")?.click();
        document.querySelector("#ca-ok")?.click();
        await new Promise(resolve=>setTimeout(resolve,35));
        const activated=state.protocols[0].status==="active"&&
          state.protocols[0].startDate===localDate()&&saves===1;
        const schedulerAnchored=state.peptides?.Retatrutide?.startDate===localDate();
        const oldHistoryNotFirstDose=state.protocols[0].status==="active"&&state.protocols[0].nexusStartNowBaseline?.Retatrutide===(state.peptides?.Retatrutide?.doses||[]).length;
        const explicitlyStarted=state.protocols[0].nexusStartedAt===localDate();
        const offered=!!document.querySelector("#ca-ok")&&
          document.querySelector(".modal")?.textContent.includes("log a dose");
        document.querySelector("#ca-cancel")?.click();
        const noDose=JSON.stringify(state.peptides?.Retatrutide?.doses||[])===beforeDoses;
        const noStock=JSON.stringify(state.supplies||[])===beforeSupplies;
        state.protocols[0].status="draft";state.protocols[0].compounds[0].phases[0].dose="";renderBody();
        const incompleteGuard=!document.querySelector(".proto-start-now")&&!!document.querySelector(".proto-finish-setup");
        // User-reported physical iPhone failure: an active protocol whose
        // planned start remains in the future must display Start Now (not
        // Log First Dose or contradictory In Progress / Not started).
        state.protocols[0].status="active";
        state.protocols[0].startDate=addDays(localDate(),20);
        state.protocols[0].compounds[0].phases[0].dose="1";
        delete state.protocols[0].nexusStartedAt;
        delete state.protocols[0].nexusStartNowBaseline;
        renderBody();
        const futureAction=!!document.querySelector(".proto-start-now")&&!document.querySelector(".proto-log-first");
        const futureStatus=!!document.querySelector(".nx-card-status")?.textContent.includes("Scheduled");
        const futureSummary=document.querySelector(".nx-proto-compact-progress")?.textContent||"";
        const futureConsistent=futureSummary.includes("Scheduled")&&!futureSummary.includes("Not started");
        document.querySelector(".proto-start-now")?.click();
        const futureStartConfirmation=!!document.querySelector("#ca-ok");
        document.querySelector("#ca-cancel")?.click();
        const futureCancelPreserves=state.protocols[0].startDate===addDays(localDate(),20)&&state.protocols[0].status==="active";
        return {visible,confirmation,cancellation,activated,schedulerAnchored,oldHistoryNotFirstDose,explicitlyStarted,offered,noDose,noStock,incompleteGuard,futureAction,futureStatus,futureConsistent,futureStartConfirmation,futureCancelPreserves};
      }finally{nexusCommitCurrentState=originalCommit;state=previous;tab=previousTab;closeModal();renderBody();}
    });
    check(Object.values(startNow).every(Boolean),"Approved Start Now confirmation/dose-optional regression: "+JSON.stringify(startNow));

    // Issue #157: exact end on calendar date, inclusive final day and
    // fully isolated builder UI; legacy week-only protocols stay unchanged.
    const calendarMode=await page.evaluate(async()=>{
      const before=state,originalCommit=nexusCommitCurrentState;
      try{
        state=JSON.parse(JSON.stringify(before));
        const historical=JSON.stringify(state.peptides?.Retatrutide?.doses||[]);
        const c={name:"Retatrutide",route:"SubQ",unit:"mg",multiPhase:false,phases:[{type:"dose",durationWeeks:4,durationDays:32,endOnDate:"2027-01-01",dose:"1"}]};
        const p={id:"qa-date-bound",status:"active",name:"QA exact last day",startDate:"2026-12-01",schedule:{type:"Weekly",days:[2],dosesPerDay:1,times:["08:00"]},compounds:[c]};
        const info=getProtocolPhaseInfo(p,c);
        const exactBoundary=info?.phases?.[0]?.endDate==="2027-01-02" && nexusPhaseDurationDays(c.phases[0])===32;
        const oldPhase=nexusPhaseDurationDays({durationWeeks:4})===28;
        const dstSafe=nexusCalendarDaysBetween("2027-03-13","2027-03-15")===2;
        const comp={startDate:"2026-12-01",scheduleDays:7,dosesPerDay:1,phases:[{durationWeeks:4,durationDays:32,endOnDate:"2027-01-01",dose:"1"}]};
        const lastDay=getEffectiveSchedule(comp,"2027-01-01");
        const nextDay=getEffectiveSchedule(comp,"2027-01-02");
        const stopsAfter=(!lastDay.isRest)&&nextDay.isRest===true&&nextDay.endedByDate===true;
        state.protocols.push(p);
        comp.protocolScheduleId=p.id;
        p.pauseDaysAccumulated=2;
        const pausedShift=(getEffectiveSchedule(comp,"2027-01-03").isRest!==true)&&getEffectiveSchedule(comp,"2027-01-04").endedByDate===true;
        p.status="paused";p.pausedAt="2026-12-12T12:00:00";
        const pausedStops=getEffectiveSchedule(comp,"2026-12-13").pausedByProtocol===true;
        p.status="active";delete p.pausedAt;p.pauseDaysAccumulated=0;
        nexusCommitCurrentState=async()=>true;
        protocolBuilderModal(undefined,"Retatrutide");
        document.querySelector("#pb-next")?.click();
        document.querySelector("#pb-next")?.click();
        const phaseUI=!!document.querySelector("#pb-protocol-start")&&!!document.querySelector(".nx-phase-duration-toggle")&&!!document.querySelector("#pb-advanced-toggle");
        document.querySelector("#pb-advanced-toggle")?.click();
        const advancedUI=!!document.querySelector(".nx-pb-timeline")&&!!document.querySelector(".pb-addphase")&&
          !document.querySelector(".pb-duration-mode")&&!!document.querySelector(".pb-phase-edit");
        document.querySelector(".pb-addphase")?.click();
        const durationWithSecondPhase=!!document.querySelector(".pb-duration-mode[data-mode=weeks]");
        const secondPhaseVisible=document.querySelectorAll(".nx-pb-timeline-row").length===2;
        const phaseEditorFocused=!!document.querySelector(".nx-pb-editor-heading")&&!!document.querySelector(".pb-phase-kind");
        document.querySelector(".pb-phrem")?.click();
        const removeConfirmation=!!document.querySelector(".nx-pb-remove-panel")&&!!document.querySelector("#pb-remove-confirm");
        document.querySelector("#pb-remove-cancel")?.click();
        const phasePreservedAfterCancel=document.querySelectorAll(".nx-pb-timeline-row").length===2;
        document.querySelector(".pb-phrem")?.click();
        document.querySelector("#pb-remove-confirm")?.click();
        const removalLeavesSingle=document.querySelectorAll(".nx-pb-timeline-row").length===1;
        document.querySelector("#pb-advanced-toggle")?.click();
        const start=document.querySelector("#pb-protocol-start");
        if(start){start.value="2026-12-01";start.dispatchEvent(new Event("change",{bubbles:true}));}
        document.querySelector(".pb-duration-mode[data-mode=date]")?.click();
        const dateInput=document.querySelector(".pb-phase-end");
        let invalidGuard=false;
        if(dateInput){dateInput.value="2026-11-30";dateInput.dispatchEvent(new Event("change",{bubbles:true}));invalidGuard=/Last planned day must be on or after/.test(document.querySelector("#pb-inline-error")?.textContent||"");
          dateInput.value="2027-01-01";dateInput.dispatchEvent(new Event("change",{bubbles:true}));}
        const exactUI=!!document.querySelector(".pb-phase-end")&&document.querySelector(".nx-phase-date-hint")?.textContent.includes("weeks");
        // User-reported Issue157 regression: a 32-day date switched to Weeks
        // must suggest 5 weeks and returning to date must restore Jan 1.
        document.querySelector(".pb-duration-mode[data-mode=weeks]")?.click();
        const weeksOnSwitch=document.querySelector(".nx-phase-week-controls")?.textContent.includes("5w")===true;
        const weeksModel=document.querySelector(".pb-duration-mode[data-mode=weeks]")?.getAttribute("aria-pressed")==="true";
        document.querySelector(".pb-duration-mode[data-mode=date]")?.click();
        const restoredEnd=document.querySelector(".pb-phase-end")?.value==="2027-01-01";
        const amount=document.querySelector(".pb-phdose");amount.value="1";amount.dispatchEvent(new Event("input",{bubbles:true}));
        document.querySelector("#pb-next")?.click();
        const reviewExact=document.querySelector(".nx-phase-review-end")?.textContent.includes("2027-01-01")===true;
        document.querySelector("#pb-save-draft")?.click();
        await new Promise(resolve=>setTimeout(resolve,25));
        const saved=state.protocols.find(x=>x.name==="Retatrutide — New Protocol");
        const persisted=!!saved&&saved.startDate==="2026-12-01"&&saved.compounds[0].phases[0].durationDays===32&&saved.compounds[0].phases[0].endOnDate==="2027-01-01";
        const historySafe=JSON.stringify(state.peptides?.Retatrutide?.doses||[])===historical;
        return {exactBoundary,oldPhase,dstSafe,stopsAfter,pausedShift,pausedStops,phaseUI,advancedUI,durationWithSecondPhase,secondPhaseVisible,phaseEditorFocused,removeConfirmation,phasePreservedAfterCancel,removalLeavesSingle,invalidGuard,exactUI,weeksOnSwitch,weeksModel,restoredEnd,reviewExact,persisted,historySafe};
      }finally{nexusCommitCurrentState=originalCommit;state=before;closeModal();}
    });
    check(Object.values(calendarMode).every(Boolean),"Issue157 exact day/date builder: "+JSON.stringify(calendarMode));
    // Visual proof from the actual full app, not a feature-only mockup.
    await page.evaluate(()=>{
      protocolBuilderModal(undefined,"Retatrutide");
      document.querySelector("#pb-next")?.click();
      document.querySelector("#pb-next")?.click();
      document.querySelector(".pb-duration-mode[data-mode=date]")?.click();
    });
    const phaseGeometry=await page.locator("#proto-builder-wrap").evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth,targets:[...el.querySelectorAll(".pb-phase-end,.pb-duration-mode,.pb-phdose,#pb-advanced-toggle")].map(n=>({kind:n.className,h:n.getBoundingClientRect().height}))}));
    check(phaseGeometry.scroll<=phaseGeometry.client+3,"Issue157 phase form overflows at "+width+": "+JSON.stringify(phaseGeometry));
    check(phaseGeometry.targets.every(x=>x.h>=44),"Issue157 phase control under 44px: "+JSON.stringify(phaseGeometry.targets));
    await page.screenshot({path:"dist/issue157-duration-"+kind+"-"+theme+"-"+width+".png"});
    await page.evaluate(()=>closeModal());
    // Today 2.0 smoke: use the exact app's state and handlers, never fixture-only HTML.
    await page.evaluate(()=>{render();closeModal();}); // Dismiss fictional onboarding overlay before Today interaction smoke.

    // Today DS2 header: all three actions share one vertical rail at 320/390.
    // Existing trigger IDs and handlers remain usable in both themes.
    const header=await page.evaluate(()=>{
      const ids=["#nx-open-alerts","#profile-btn","#theme-toggle"];
      const nodes=ids.map(id=>document.querySelector(id));
      if(nodes.some(n=>!n))return {missing:ids.filter((_,i)=>!nodes[i])};
      const rects=nodes.map(n=>n.getBoundingClientRect());
      const parent=document.querySelector(".nx-today-header-actions");
      return {inside:nodes.every(n=>parent?.contains(n)),centres:rects.map(r=>r.top+r.height/2),
        heights:rects.map(r=>r.height),overflow:document.documentElement.scrollWidth>innerWidth+1};
    });
    check(header.inside && !header.overflow && header.heights.every(h=>h>=44) &&
      Math.max(...header.centres)-Math.min(...header.centres)<=2,
      "Today header alignment failed: "+JSON.stringify(header));
    await page.locator("#theme-toggle").click();
    check(await page.evaluate(()=>document.documentElement.dataset.theme==="light") === (theme==="dark"),
      "Today theme action did not toggle");
    await page.locator("#theme-toggle").click();
    await page.locator("#profile-btn").click();
    check(await page.evaluate(()=>tab==="profile"),"Today Profile action did not navigate");
    await page.evaluate(()=>{tab="home";renderBody();});
    await page.locator("#nx-open-alerts").click();
    check(await page.locator("#nx-alert-overlay").count()===1,"Today alert action did not open inbox");
    await page.evaluate(()=>{closeModal();renderBody();});


    // Regression: activation must not require a first dose log before Today schedules it.
    // Isolate fictional test data and restore the fixture before existing UX assertions.
    const firstDose=await page.evaluate(()=>{
      const before=JSON.parse(JSON.stringify(state)),priorTab=tab;
      try {
        state.peptides={};state.customPeptides={};state.protocols=[];
        const name=Object.keys(PEPTIDES)[0],today=localDate();
        const weekday=new Date(today+"T12:00:00").getDay();
        initCompoundTracking(name);
        const data=state.peptides[name];
        data.status="active";data.doses=[];data.scheduleWeekdays=[weekday];
        data.dosesPerDay=1;data.times=["08:00"];
        const protocol={id:"qa-first-dose",name:"Fictional weekly schedule",status:"active",startDate:today,compounds:[{name}]};
        state.protocols=[protocol];tab="home";renderBody();
        const due=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        protocol.status="paused";renderBody();
        const paused=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        protocol.status="active";protocol.startDate=addDays(today,7);renderBody();
        const future=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        protocol.startDate=today;data.scheduleWeekdays=[(weekday+1)%7];renderBody();
        const otherWeekday=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        return {due,paused,future,otherWeekday};
      }finally{state=before;tab=priorTab;renderBody();}
    });
    check(/0\s*of\s*1/.test(firstDose.due),"First scheduled protocol dose missing from Today: "+JSON.stringify(firstDose));
    check([firstDose.paused,firstDose.future,firstDose.otherWeekday].every(v=>/No scheduled doses/.test(v)),
      "Paused/future/wrong-weekday protocol incorrectly scheduled: "+JSON.stringify(firstDose));


    // Additional first-dose invariants: multiple active compounds, multi-dose,
    // unrelated no-dose compound excluded, rest phase and read-only rendering.
    const extended=await page.evaluate(()=>{
      const original=JSON.parse(JSON.stringify(state)),oldTab=tab;
      try{
        state.peptides={};state.customPeptides={};state.protocols=[];
        const names=Object.keys(PEPTIDES).slice(0,3),today=localDate();
        const dow=new Date(today+"T12:00:00").getDay();
        for(const name of names){initCompoundTracking(name);const d=state.peptides[name];d.status="active";d.doses=[];d.scheduleWeekdays=[dow];d.dosesPerDay=1;d.times=["08:00"];}
        const first=state.peptides[names[0]],second=state.peptides[names[1]];
        first.dosesPerDay=2;first.times=["08:00","20:00"];
        state.protocols=[
          {id:"qa-a",name:"Fictional A",status:"active",startDate:today,compounds:[{name:names[0]}]},
          {id:"qa-b",name:"Fictional B",status:"active",startDate:today,compounds:[{name:names[1]}]}
        ];
        tab="home";
        const snapshot=JSON.stringify({doses:names.map(n=>state.peptides[n].doses),protocols:state.protocols});
        renderBody();
        const combined=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        const unchanged=JSON.stringify({doses:names.map(n=>state.peptides[n].doses),protocols:state.protocols})===snapshot;
        second.phases=[{type:"rest",isRest:true,durationWeeks:1}];second.startDate=today;
        renderBody();
        const rest=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        return {combined,rest,unchanged};
      } finally {state=original;tab=oldTab;renderBody();}
    });
    check(/0\s*of\s*3/.test(extended.combined),"Two protocols/multiple daily slots not represented once each: "+JSON.stringify(extended));
    check(/0\s*of\s*2/.test(extended.rest),"Rest-phase occurrence unexpectedly counted: "+JSON.stringify(extended));
    check(extended.unchanged,"Rendering Today mutated protocol or dosing records");

    // Issue195: use real builder controls; rejected actions must not write.
    const validation=await page.evaluate(async()=>{
      const oldState=state,oldCommit=nexusCommitCurrentState;
      try{
        state=JSON.parse(JSON.stringify(state));let writes=0;
        nexusCommitCurrentState=async()=>{writes++;return true;};
        const before=JSON.stringify(state.protocols);
        const click=sel=>document.querySelector(sel)?.click();
        const input=(sel,value)=>{const el=document.querySelector(sel);el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));};
        const at=n=>document.querySelector("#proto-builder-count")?.textContent===n;
        const error=()=>!document.querySelector("#pb-step-error")?.hidden&&!!document.querySelector("#pb-step-error")?.textContent;
        protocolBuilderModal();click("#pb-next");const goal=at("1/6")&&error();
        click('.pb-goal[data-id="custom"]');const correctedGoal=document.querySelector("#pb-step-error")?.hidden;
        click("#pb-next");click("#pb-next");const template=at("2/6")&&error();
        click('.pb-tmpl[data-id="custom"]');click("#pb-next");click("#pb-next");const stack=at("3/6")&&error();
        click(".pb-cadd");click("#pb-next");
        input("#pb-start","");click("#pb-next");const schedule=at("4/6")&&error();
        input("#pb-start",localDate());click("#pb-next");click("#pb-next");const amount=at("5/6")&&error();
        input(".pb-phdose","0");click("#pb-next");const zero=at("5/6")&&error();
        input(".pb-phdose","1");const correctedAmount=document.querySelector("#pb-step-error")?.hidden;
        click("#pb-next");click("#pb-save-draft");const draftName=at("6/6")&&error();click("#pb-activate");
        const activationName=at("6/6")&&error();
        const unwritten=writes===0&&JSON.stringify(state.protocols)===before;
        input("#pb-name","Fictional validation QA");click("#pb-save-draft");await new Promise(r=>setTimeout(r,30));
        const saved=writes===1&&state.protocols.some(p=>p.name==="Fictional validation QA"&&p.status==="draft"&&p.compounds.length===1);
        return {goal,correctedGoal,template,stack,schedule,amount,zero,correctedAmount,draftName,activationName,unwritten,saved};
      }finally{nexusCommitCurrentState=oldCommit;state=oldState;closeModal();renderBody();}
    });
    check(Object.values(validation).every(Boolean),"Issue195 required step and save barriers: "+JSON.stringify(validation));
    const timing=await page.evaluate(()=>{
      const old=state,oldTab=tab;
      try{
        state=JSON.parse(JSON.stringify(state));tab="home";renderBody();
        const name=Object.keys(PEPTIDES)[0],today=localDate();
        const data={status:"active",doses:[{date:today+"T08:00:00",dose:"1"}],scheduleDays:7,dosesPerDay:1,times:["08:00"]};
        state.peptides[name]=data;
        state.protocols=[{id:"fictional-paused",status:"paused",pausedAt:today,startDate:addDays(today,-14),compounds:[{name}]}];
        const host=document.querySelector(".nexus-screen-home");
        if(!host)return {host:false};
        const wrapper=document.createElement("div");host.appendChild(wrapper);
        const measure=()=>{const r=wrapper.querySelector(".nx-compound-timing-row"),d=wrapper.querySelector(".nx-compound-timing-details"),facts=[...wrapper.querySelectorAll(".nx-expanded-fact")];return {row:r.getBoundingClientRect().width,detail:d.getBoundingClientRect().width,facts:facts.map(f=>({w:f.getBoundingClientRect().width,h:f.getBoundingClientRect().height})),ringless:r.classList.contains("nx-compound-timing-row--ringless")};};
        wrapper.innerHTML=peptideCardHTML(name,data,{showCollapseChevron:true});
        const paused=measure();
        const noNext=wrapper.querySelectorAll(".nx-expanded-fact-value")[1]?.textContent.trim()==="—";
        const history=!!wrapper.querySelector(".nx-info-history");
        state.protocols=[];wrapper.innerHTML=peptideCardHTML(name,data,{showCollapseChevron:true});
        const active=measure();
        wrapper.remove();
        return {paused:paused.ringless&&paused.detail>=paused.row-2&&paused.facts.every(f=>f.w>=100&&f.h<100),noNext,history,active:!active.ringless&&active.detail<active.row};
      }finally{state=old;tab=oldTab;renderBody();}
    });
    check(Object.values(timing).every(Boolean),"Issue195 ringless and active timing geometry: "+JSON.stringify(timing));

    // Wizard parity and tap geometry in both themes/widths.
    await page.evaluate(()=>protocolBuilderModal());
    await page.locator('.pb-goal[data-id="custom"]').click();
    await page.locator("#pb-next").click();
    await page.locator('.pb-tmpl[data-id="custom"]').click();
    await page.locator("#pb-next").click();
    await page.locator(".pb-cadd").first().click();
    await page.locator("#pb-next").click();
    check((await page.locator("#proto-builder-count").innerText()).trim()==="4/6","Protocol Schedule step not reached");
    check(await page.locator("#pb-start").count()===1,"Protocol start date control missing");
    check((await page.locator("#pb-next").innerText()).trim()==="Continue","Protocol wizard action differs from Continue");
    const dimensions=await page.evaluate(()=>{
      const ids=["#pb-start",".pb-sched",".pb-day",".pb-dpinc",".pb-dpdec",".pb-time","#pb-next"];
      return ids.map(id=>({id,heights:[...document.querySelectorAll(id)].map(n=>n.getBoundingClientRect().height)}));
    });
    check(dimensions.every(x=>x.heights.length&&x.heights.every(h=>h>=43.5)),
      "Protocol schedule control smaller than 44px: "+JSON.stringify(dimensions));
    await page.evaluate(()=>closeModal());
    await page.evaluate(()=>goalModal());
    check(await page.locator("#nx-g-step-label").count()===1,"Goal wizard missing");
    check(await page.locator("#g-target").count()===1,"Goal target date missing");
    const target=page.locator("#g-target");
    check((await target.getAttribute("aria-label")||"").includes("calendar"),"Goal date calendar not discoverable");
    await page.locator("#g-name").fill("Fictional QA goal");
    await page.locator("#nx-g-next").click();
    await page.locator("#nx-g-next").click();
    check((await page.locator("#nx-g-step-label").innerText()).includes("Connections"),"Goal Connections step unavailable");
    const choiceCount=await page.locator("#g-evidence-symptom option").count();
    if(choiceCount===1)check(await page.locator("#g-evidence-symptom").isDisabled(),"Empty Goal connection picker is misleading");
    check((await page.locator("#nx-g-next").innerText()).trim()==="Continue","Goal step action differs from Continue");
    await page.evaluate(()=>closeModal());


    // Exercise the same schedule synchronisation called by saving/activating
    // a real Protocol; old tests assigned compound scheduling fields directly.
    const synced=await page.evaluate(()=>{
      const original=JSON.parse(JSON.stringify(state)),oldTab=tab;
      try{
        state.peptides={};state.customPeptides={};state.protocols=[];
        const today=localDate(),weekday=new Date(today+"T12:00:00").getDay();
        const name=Object.keys(PEPTIDES)[0];
        const proto={
          id:"qa-synced-protocol",name:"Fictional synced first dose",
          status:"active",startDate:today,compounds:[{name}],
          schedule:{type:"Weekly",days:[weekday],dosesPerDay:1,times:["08:00"]}
        };
        state.protocols=[proto];syncProtocolToCompoundData(proto);
        tab="home";renderBody();
        const active=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        proto.status="in_progress";renderBody();
        const inProgress=document.querySelector(".nexus-today-big")?.textContent?.trim()||"";
        const doseCount=(state.peptides[name]?.doses||[]).length;
        return {active,inProgress,doseCount};
      }finally{state=original;tab=oldTab;renderBody();}
    });
    check(/0\s*of\s*1/.test(synced.active)&&/0\s*of\s*1/.test(synced.inProgress)&&synced.doseCount===0,
      "Synced activation/first dose not reflected in Today without inventory writes: "+JSON.stringify(synced));

    // Rendering may add ephemeral top-level _UI keys to state; the scoped
    // writer must accept those while rejecting any unsaved persistent edits.
    // Do not reset the page from storage here: test the actual rendered state.
    const trackingBaseline=await page.evaluate(()=>{
      if(_demoActive)return {mode:'demo'};
      const observed=localStorage.getItem(STORE_KEY),expected=nexusWriter().expected();
      if(observed!==expected)throw Error('Protocol QA fixture storage changed externally');
      const saved=JSON.parse(observed);
      const persistent=v=>JSON.stringify(Object.fromEntries(
        Object.entries(v).filter(([key])=>!key.startsWith('_'))));
      const changed=Object.keys({...saved,...state}).filter(key=>
        JSON.stringify(state[key])!==JSON.stringify(saved[key]));
      return {mode:'live',matches:persistent(state)===persistent(saved),
        transientChanges:changed.filter(key=>key.startsWith('_')),
        persistentChanges:changed.filter(key=>!key.startsWith('_')),
        inMemoryLength:JSON.stringify(state).length,storedLength:observed.length};
    });
    console.log('PROTOCOL tracking fixture '+width+'/'+theme+'/'+kind+' '+JSON.stringify(trackingBaseline));
    check(trackingBaseline.mode==='demo'||trackingBaseline.matches,
      'Protocol/Today has unsaved persistent differences before scoped preference save: '+JSON.stringify(trackingBaseline));

    const tracking=page.locator('.nx-daily-tracking');
    check(await tracking.count()===1,'Daily tracking disclosure missing');
    check(!(await tracking.evaluate(el=>el.open)),'Daily tracking must default collapsed');
    await tracking.locator('summary').click();
    check(await tracking.evaluate(el=>el.open),'Daily tracking cannot expand');
    check(await tracking.locator('.nx-track-select').count()===4,'Tracking preferences missing');
    const weightCheckbox=tracking.locator('.nx-track-select[data-activity="weight"]');
    await weightCheckbox.check();
    // Checkbox change commits through an awaited exclusive Web Lock. The click
    // itself does not await that handler; assert the durable readback instead
    // of racing an optional preference field before the transaction finishes.
    await page.waitForFunction(()=>{
      const selected=state.settings?.todayTrackingActivities;
      if(!Array.isArray(selected)||!selected.includes('weight'))return false;
      if(_demoActive)return true;
      const saved=JSON.parse(localStorage.getItem(STORE_KEY)||'null');
      return Array.isArray(saved?.settings?.todayTrackingActivities)
        && saved.settings.todayTrackingActivities.includes('weight')
        && _nexusLastSavedSnapshot===localStorage.getItem(STORE_KEY);
    },null,{timeout:10000});
    check(await page.evaluate(()=>Array.isArray(state.settings.todayTrackingActivities)
      && state.settings.todayTrackingActivities.includes('weight')),'Selected tracking preferences not saved');
    check(await page.locator('.nx-today-activity.nx-week-pulse').count()===1,'Compact weekly pulse missing');
    check(await page.locator('.nx-today-activity .nx-activity-period').count()===0,'Retired activity periods unexpectedly reappeared');
    check(await page.locator('.nx-today-activity .nx-week-score').count()===1,'Weekly pulse score missing');
    check(await page.locator('.nx-today-coming-up').count()===1,'Coming Up section missing');
    await page.locator('#nx-open-calendar').click();
    check(await page.locator('h1.greet').first().innerText().then(s=>s.includes('Calendar')),'View Calendar failed to navigate');
    await page.evaluate(()=>{tab='home';render()});
    await page.evaluate(()=>protocolBuilderModal());
    check((await page.locator('#proto-builder-count').textContent()).trim()==='1/6','New Protocol opens at 1/6');
    await page.locator('#proto-builder-body #pb-next').count(); // Back/Next live in footer.
    await page.locator('.pb-goal[data-id="custom"]').click();
    await page.locator('#pb-next').click();
    await page.locator('.pb-tmpl[data-id="custom"]').click();
    await page.locator('#pb-next').click();
    const head=(await page.locator('#proto-builder-count').textContent()).trim();
    check(head==='3/6','Progress counter does not follow Stack: '+head);
    check((await page.locator('#proto-builder-body').innerText()).includes('STEP 3'),'Step 3 Stack content missing');
    const field=page.locator('#pb-csearch');
    check(await field.count()===1,'Search input missing');
    check((await field.getAttribute('placeholder')).includes('Search compounds'),'Search placeholder incorrect');
    check(!(await field.getAttribute('placeholder')).includes('🔍'),'Search emoji still present');
    check(await page.locator('.nx-proto-compound-search > svg:has(circle)').count()===1,'Outline magnifier missing');
    await field.fill('GHK');
    const clear=page.locator('.nx-proto-compound-search .nx-search-clear');
    check(await clear.isVisible(),'Protocol compound query clear control missing');
    check((await clear.getAttribute('aria-label'))==='Clear protocol compound search','Protocol clear action lacks accessible name');
    const clearBox=await clear.boundingBox();
    check(clearBox&&clearBox.width>=44&&clearBox.height>=44,'Protocol clear target under 44px');
    await clear.click();
    check(await field.inputValue()==='','Protocol clear did not empty query');


    check(await page.locator('#pb-browse-all').count()===1,'Protocol full-library action missing');
    await page.locator('#pb-browse-all').click();
    check(await page.locator('.nx-compound-browser').isVisible(),'Protocol browser did not open');
    check(await page.locator('.nx-browser-choice').count()>5,'Protocol full library truncated');
    await page.locator('#nx-browser-search').fill('GHK-Cu');
    check(await page.locator('.nx-browser-choice').count()===1,'Protocol library search filtering failed');
    await page.locator('.nx-browser-choice').click();
    check(await page.locator('.nx-compound-browser').count()===0,'Protocol full-library did not close');
    check(await page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).count()===1,'Protocol full-library selection did not update stack');
    await page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).locator('.pb-crem').click();
    await field.fill('GHK-Cu');
    const candidate=page.locator('.pb-cadd[data-name="GHK-Cu"]').first();
    check(await candidate.count()===1,'GHK-Cu search did not filter');
    await candidate.click();
    check(await page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).count()===1,'Stack add control failed');
    const select=page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).locator('.pb-route');
    check(await select.count()===1,'Route selection missing after add');
    await page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).locator('.pb-crem').click();
    check(await page.locator('.nx-proto-stack-selected').filter({hasText:'GHK-Cu'}).count()===0,'Remove from stack failed');
    await page.evaluate(()=>{
      const selected=[];
      const modal=openModal('<div id="nx-picker-qa"></div>');
      const root=modal.querySelector('#nx-picker-qa');
      const refresh=()=>{root.innerHTML=compoundPickerHTML(selected,'nxqa');wireCompoundPicker(root,selected,'nxqa',refresh);};
      refresh();
    });
    check(await page.locator('.cpick-browse-all[data-picker="nxqa"]').count()===1,'Plans reusable picker missing browse-all');
    await page.locator('.cpick-browse-all[data-picker="nxqa"]').click();
    check(await page.locator('.nx-compound-browser').isVisible(),'Plans full-library did not open');
    await page.locator('#nx-browser-search').fill('BPC-157');
    check(await page.locator('.nx-browser-choice').count()===1,'Plans full-library search failed');
    await page.locator('.nx-browser-choice').click();
    check(await page.locator('.cpick-remove[data-name="BPC-157"]').count()===1,'Plans multi-select lost full-library choice');

    await page.evaluate(()=>closeModal());

    await page.evaluate(()=>{
      const d={...allPeptides().Retatrutide,status:'active',route:'SubQ',scheduleDays:7,
        doses:[{id:789001,dose:2,site:'Abdomen',date:new Date(Date.now()-6*86400000).toISOString()}]};
      const mount=document.createElement('section');
      mount.id='nx-proto-design-fixture';
      mount.style.cssText='margin:12px;max-width:430px';
      mount.innerHTML=peptideCardHTML('Retatrutide',d,{showCollapseChevron:true,view:'active'});
      document.querySelector('#app').appendChild(mount);
      wireBody();
    });
    const fixture=page.locator('#nx-proto-design-fixture');
    if(width===320){
      const titleMetrics=await fixture.locator('.nx-expanded-compound-head > .nx-expanded-name').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
      check(titleMetrics.scroll<=titleMetrics.client+1,'320px compound title still truncated: '+JSON.stringify(titleMetrics));
      const timing=await fixture.locator('.nx-compound-timing-row').evaluate(el=>{
        const a=el.firstElementChild?.getBoundingClientRect(),b=el.querySelector('.nx-compound-timing-details')?.getBoundingClientRect();
        return {ringTop:a?.top||0,summaryTop:b?.top||0};
      });
      check(Math.abs(timing.ringTop-timing.summaryTop)<24,'320px ring and Last/Next wrapped: '+JSON.stringify(timing));
    }
    // Hybrid Today replaces the old timing <details> with three radio-backed panels.
    const insights=fixture.locator('.nx-compound-info-tabs');
    check(await insights.count()===1,'Hybrid compound information tabs missing');
    check(await fixture.locator('.nx-info-insights').count()===1,'Insights panel missing');
    check(await fixture.locator('.nx-info-insights').innerText().then(s=>s.includes('At a glance')),'Record-grounded insights missing');
    check(await fixture.locator('.nx-info-history').count()===1,'History panel missing');
    check(await fixture.locator('.nx-info-details').count()===1,'Details panel missing');
    check(await fixture.locator('.nx-compound-tab-radio:checked').count()===1,'Exactly one information segment must be selected');
    await fixture.locator('label[for^="nx-history-"]').first().click();
    check(await fixture.locator('input[id^="nx-history-"]').isChecked(),'History segment cannot be selected');
    await fixture.locator('label[for^="nx-details-"]').first().click();
    check(await fixture.locator('input[id^="nx-details-"]').isChecked(),'Details segment cannot be selected');
    await fixture.locator('label[for^="nx-insights-"]').first().click();
    check(await fixture.locator('input[id^="nx-insights-"]').isChecked(),'Insights segment cannot be reselected');
    const menu=fixture.locator('.moremenu');
    check(await menu.count()===1 && !!(await menu.getAttribute('aria-label')),'Accessible compound menu trigger missing');
    await menu.click();
    check((await menu.getAttribute('aria-expanded'))==='true','More menu accessibility state missing');
    const box=page.locator('body > .morebox.nx-compound-sheet-open');
    check(await box.count()===1 && await box.isVisible(),'Sheet must portal to body and be visible');
    check(await fixture.locator('.morebox').count()===0,'Sheet must not expand inside compound card');
    check(await page.locator('.nx-compound-sheet-scrim').count()===1,'Bottom sheet scrim missing');
    check(await box.getAttribute('role')==='dialog','Sheet role dialog missing');
    check(await box.getAttribute('aria-modal')==='true','Sheet aria-modal missing');
    check(await page.locator('#app').evaluate(el=>el.inert),'Underlying app not inert');
    // The drawer animates upward by 16px. Evaluate its final geometry, not a
    // transient subframe before the entrance animation settles.
    await box.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
    const sheetBounds=await box.boundingBox();
    check(sheetBounds && sheetBounds.y > 180 && sheetBounds.y+sheetBounds.height <= 843,'Sheet not bottom-docked within viewport: '+JSON.stringify(sheetBounds));
    await page.screenshot({path:'dist/proto-open-sheet-'+kind+'-'+theme+'-'+width+'.png',fullPage:false});
    check((await page.evaluate(()=>document.body.style.overflow))==='hidden','Body scroll not locked');
    const hdr=box.locator('.nx-compound-sheet-heading strong');
    check((await hdr.textContent()).trim()==='Retatrutide','Sheet title not compound-specific');
    for(const selector of ['.ics-export','.tunetoggle','.colorpick','.resetcolor','.pausepep','.archivepep']){
      check(await box.locator(selector).count()===1,'Missing contextual action '+selector);
    }
    check(await box.locator('.nx-compound-menu-icon').count()>=5,'Missing outline menu icons');
    check(await fixture.locator('.nx-compound-remove-row .archivepep').count()===0,'Remove action still cluttering main compound card');
    // Keyboard: Tab must remain in dialog and Escape restores the trigger.
    await box.locator('.nx-compound-sheet-close').focus();
    await page.keyboard.press('Shift+Tab');
    check(await box.evaluate(el=>el.contains(document.activeElement)),'Keyboard escaped sheet focus trap');
    await page.keyboard.press('Escape');
    check(await page.locator('body > .nx-compound-sheet-scrim').count()===0,'Escape did not clear backdrop');
    check(!(await page.locator('#app').evaluate(el=>el.inert)),'Escape did not restore app interaction');
    check((await page.evaluate(()=>document.body.style.overflow))!=='hidden','Escape did not unlock scroll');
    check((await menu.getAttribute('aria-expanded'))==='false','Escape did not restore ellipsis ARIA');
    await menu.click();
    await page.locator('.nx-compound-sheet-scrim').click({position:{x:8,y:8}});
    check((await page.locator('body > .morebox.nx-compound-sheet-open').count())===0,'Backdrop did not dismiss menu');
    // Hybrid History has a dedicated information segment, not a duplicate sheet action.
    check(await fixture.locator(".nx-info-history .histtoggle").count()===1,"Full history action missing from History panel");
    await menu.click();
    await page.locator('body > .morebox .tunetoggle').click();
    check(await fixture.locator('.tunebox').isVisible(),'Schedule settings action lost handler');
    check((await page.locator('body > .morebox.nx-compound-sheet-open').count())===0,'Schedule action did not close sheet');
    await menu.click();
    check((await page.locator('body > .morebox .colorpick').count())===1,'Colour picker missing on repeat open');
    await page.locator('body > .morebox .nx-compound-sheet-close').click();
    check((await menu.getAttribute('aria-expanded'))==='false','Close button did not reset ARIA');
    const metrics=await fixture.evaluate(el=>({width:el.getBoundingClientRect().width,scroll:el.scrollWidth,client:el.clientWidth}));
    check(metrics.scroll<=metrics.client+3,'Compound card overflows horizontally: '+JSON.stringify(metrics));
    await page.screenshot({path:'dist/proto-design-'+kind+'-'+theme+'-'+width+'.png'});
    check(!errors.length,'Browser exception: '+errors.join('; '));
    results.push({kind,theme,width,wizardProgress:'PASS',compoundSearch:'PASS',compoundAddRemove:'PASS',insights:'PASS',menuActions:'PASS',sheetEscape:'PASS',sheetBackdrop:'PASS',existingHistorySchedule:'PASS',bodyScrollRestore:'PASS',metrics});
    await ctx.close();
   }
  }
 }
}finally{await browser.close()}
fs.writeFileSync('dist/Nexus_'+VERSION+'_PROTOCOL_DESIGN_QA.json',JSON.stringify(results,null,2));
console.log('Protocol design candidate passed '+results.length+' LIVE/DEMO light/dark 320/390 suites');
