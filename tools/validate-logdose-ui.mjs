import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const VERSION=JSON.parse(fs.readFileSync('release/release.json','utf8')).version;
const demo=path.resolve('dist/Nexus_'+VERSION+'_FULL_DEMO.html');
const results=[];
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const ensure=(ok,why)=>{if(!ok)throw Error(why)};
async function seed(page, theme) {
  await page.evaluate(t=>{
    state=buildDemoState('weight_loss');
    // This viewport/theme UI matrix injects synthetic fixtures directly into state.
    // Keep them in isolated memory on BOTH code builds: the exclusive writer
    // correctly rejects unsaved fixture snapshots. Real localStorage/Web Lock
    // persistence and two-tab contention are tested independently in CI.
    _demoActive=true;
    state.profile.onboardingDone=true;
    document.documentElement.dataset.theme=t;
    state.peptides.Retatrutide={enabled:true,status:'active',route:'SubQ',
      scheduleDays:7,doses:[],lastDose:2};
    state.preparedDoses=[];
    state.lastSourceKit={};
    state.supplies=[];
    state._pendingDoseDraft=null;
    window.__fixtureKit=(id,remaining,sealed=0)=>{
      const vials=[{id:10000+id,status:'open',vialMg:10,remainingMg:remaining,
        sequenceNumber:1,reconDate:'2026-10-20T09:00:00'}];
      for(let i=0;i<sealed;i++)vials.push({id:20000+id+i,status:'sealed',
        vialMg:10,remainingMg:10,sequenceNumber:i+2});
      return {id,name:'Retatrutide',preparationMethod:'SubQ',activeKit:true,totalVials:1+sealed,
        openedVials:1,vialMg:10,bacMl:2,_vialsBackfilled:true,
        _vialsRepaired:true,vials,wasteLog:[]};
    };
  },theme);
}
async function stateSnapshot(page){return page.evaluate(()=>({
  entries:state.peptides.Retatrutide.doses.map(d=>JSON.parse(JSON.stringify(d))),
  kits:state.supplies.map(k=>({id:k.id,remaining:k.vials.map(v=>v.remainingMg),
    statuses:k.vials.map(v=>v.status)})),
  prepared:state.preparedDoses.map(p=>({...p})),
  draft:state._pendingDoseDraft
}));}
async function setDose(page,amount){
  const sel=(await page.locator('#nx-dose-entered').count())?'#nx-dose-entered':'#dose';
  const input=page.locator(sel);
  const onVials=await page.locator('.nx-dose-source-exception').isVisible().catch(()=>false);
  if(!(await input.isVisible())){
    await page.locator('#nx-dose-review-back').click();
    if(!(await input.isVisible()))await page.locator('#nx-dose-review-back').click();
  }
  await input.fill(String(amount));
  // Preserve the test user's chosen source stage for positive amounts only.
  // Invalid values must remain on Details and fail validation before continuing.
  if(onVials&&Number(amount)>0)await page.locator('#nx-dose-review-open').click();
}
async function openDose(page){
  await page.evaluate(()=>doseModal('Retatrutide'));
  // This legacy regression intentionally starts with the first source. The current
  // product requires a tap when multiple eligible physical vials are available.
  // Distinct-vial no-default behaviour is asserted separately in formulation QA.
  const choices=page.locator('.kit-opt');
  if(await choices.count()>1){
    // The user must enter a valid amount before advancing from Dose details.
    // Supply a hypothetical test amount; individual cases below overwrite it.
    const entry=page.locator('#nx-dose-entered');
    if(!Number(await entry.inputValue()))await entry.fill('1');
    await page.locator('#nx-dose-review-open').click();
    await page.locator('.nx-dose-source-exception').waitFor({state:'visible'});
    await choices.first().click();
  }
}
async function clickSave(page){
  const modal=page.locator('.nx2-dose-modal');
  // A newly created physical dose now has Details -> Vials -> Review.
  // Protected edit/prepared/untracked paths still enter Review directly.
  for(let step=0;step<2&&await modal.locator('#nx-dose-review-open').isVisible();step++)
    await modal.locator('#nx-dose-review-open').click();
  // Review preflight now disables confirmation for incomplete/overdrawn inventory.
  // Browser regression must assert no write instead of waiting to click disabled UI.
  if(await modal.locator('#save').isVisible()&&await modal.locator('#save').isEnabled())
    await modal.locator('#save').click();
  const prompt=page.locator('.nx-reaction-invite');
  if(await prompt.count()){
    ensure(await prompt.locator('#nx-reaction-later').isVisible(),'Post-dose invitation cannot be skipped');
    await prompt.locator('#nx-reaction-later').click();
  }
}
try {
  for(const width of [320,390])for(const theme of ['dark','light'])for(const kind of ['live','demo']){
    const visualEvidence={};
    const context=await browser.newContext({viewport:{width,height:820},isMobile:true,hasTouch:true});
    const page=await context.newPage();const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',async d=>d.accept());
    await page.goto(kind==='live'?'http://127.0.0.1:8777/':'file://'+demo,{waitUntil:'domcontentloaded'});
    // Never inject a fictional regression fixture until page boot has completed.
    await page.waitForLoadState('load');
    await page.waitForFunction(()=>typeof state==='object'&&typeof doseModal==='function');
    await seed(page,theme);let verified=[];
    // Fictional legacy-inventory scenario: one OPEN vial
    // with an actual positive balance but no vial/kit administration-method label.
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(787,6.75,2);
      delete kit.preparationMethod;delete kit.route;delete kit.administrationMethod;
      delete kit.vials[0].intendedUse;
      state.supplies=[kit];
      // Re-establish the explicit fictional case after async app boot; never infer a real user's dose history.
      state.peptides.Retatrutide ??={enabled:true,status:'active',route:'SubQ',scheduleDays:7,doses:[],lastDose:2};
      state.peptides.Retatrutide.doses=[];
      doseModal('Retatrutide');
    });
    // Regression: PR125 must not drop legacy SubQ site options from the
    // current Log Dose control. Verify native values (history compatibility)
    // and labelled visibility in LIVE and the isolated full-app DEMO.
    const requiredSites=['Left flank','Right flank','Left glute','Right glute'];
    const available=await page.locator('#site option').evaluateAll(nodes=>nodes.map(n=>n.value));
    for(const site of requiredSites)ensure(available.includes(site),
      'Missing restored SubQ administration site: '+site);
    ensure(await page.locator('#nx-dose-site-field').isVisible(),
      'SubQ site picker must remain visible');
    await page.locator('#site').selectOption('Left flank');
    ensure(await page.locator('#site').inputValue()==='Left flank',
      'Restored flank must be selectable without renaming saved site');
    await page.locator('#site').selectOption('Right glute');
    ensure(await page.locator('#site').inputValue()==='Right glute',
      'Restored glute must be selectable without renaming saved site');
    verified.push('subq-left-right-flank-and-glute-restored');
    const unlabelled=page.locator('.nx-confirm-legacy-vial');
    ensure(await unlabelled.count()===1,'Unlabelled usable open vial not offered for explicit method confirmation');
    ensure((await page.locator('.nx-dose-source-legacy').innerText()).includes('6.75'),
      'Legacy vial balance obscured or misrepresented as zero');
    ensure(!(await page.locator('#alloc-panel').innerText()).includes('Not enough in current vial'),
      'Unlabelled vial incorrectly called insufficient inventory');
    // The guided physical-dose flow presents legacy vial method confirmation
    // on Step 2 (Select vials), not on the initial Dose details screen.
    await setDose(page,1.25);
    await page.locator('#nx-dose-review-open').click();
    ensure(await unlabelled.first().isVisible(),
      'Legacy vial method confirmation must be visible on guided source step');
    await unlabelled.first().click();
    const afterConfirm=await page.evaluate(()=>({
      method:state.supplies[0].vials[0].intendedUse,
      remaining:state.supplies[0].vials[0].remainingMg,
      history:state.peptides.Retatrutide.doses.length
    }));
    ensure(afterConfirm.method==='Injectable' && afterConfirm.remaining===6.75 && afterConfirm.history===0,
      'Explicit product-form confirmation mutated dose balance/history or failed to label exact vial: '+JSON.stringify(afterConfirm));
    await setDose(page,1.25);
    await page.waitForTimeout(600); // 500 ms allocation-input debounce
    ensure(!(await page.locator('#alloc-panel').innerText()).includes('Not enough in current vial'),
      'Labelled vial with sufficient balance still shows shortfall');
    await clickSave(page);
    // Exclusive backed-dose commits complete asynchronously after the click handler.
    // Wait for the durable, visible result rather than racing the Web Lock promise.
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses.length===1 ||
      !!document.querySelector('.nx-error-banner, .error-banner'),null,{timeout:5000}).catch(()=>{});
    const saved=await page.evaluate(()=>({
      remaining:state.supplies[0].vials[0].remainingMg,
      history:state.peptides.Retatrutide.doses.length,
      allocations:state.peptides.Retatrutide.doses.at(-1)?.allocations
    }));
    ensure(Math.abs(saved.remaining-5.5)<0.001 && saved.history===1 &&
      saved.allocations?.some(a=>String(a.vialId)===String(10787)),
      'Confirmed legacy exact-source dose failed single vial deduction: '+JSON.stringify(saved));
    verified.push('legacy-unlabelled-method-confirmation-and-exact-vial-debit');
    // Edit the newly recorded backed dose using the actual dose sheet. It
    // must correct the SAME physical vial, not append a second dose entry.
    await page.evaluate(()=>doseModal('Retatrutide',state.peptides.Retatrutide.doses[0]));
    await setDose(page,1.5);
    await page.waitForTimeout(600);
    await clickSave(page);
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses[0]?.dose==='1.5',{},{timeout:5000});
    const backedEdited=await page.evaluate(()=>({
      remaining:state.supplies[0].vials[0].remainingMg,
      history:state.peptides.Retatrutide.doses.length,
      amount:state.peptides.Retatrutide.doses[0]?.allocations?.[0]?.amount,
      audit:state.nexusDoseAudit?.length||0
    }));
    ensure(Math.abs(backedEdited.remaining-5.25)<.001&&backedEdited.history===1&&
      Math.abs(backedEdited.amount-1.5)<.001&&backedEdited.audit===1,
      'Exclusive backed-dose edit did not reconcile exact source and single history: '+JSON.stringify(backedEdited));
    const undo=await page.evaluate(async()=>nexusCommitBackedDoseChange({
      name:'Retatrutide',doseId:state.peptides.Retatrutide.doses[0]?.id,
      operation:'undo',nativeUnit:'mg',builtin:true
    }));
    ensure(!!undo,'Exclusive backed dose undo rejected valid latest exact-vial source');
    const reversed=await page.evaluate(()=>({
      remaining:state.supplies[0].vials[0].remainingMg,
      history:state.peptides.Retatrutide.doses.length,
      audit:state.nexusDoseAudit?.length||0
    }));
    ensure(Math.abs(reversed.remaining-6.75)<.001&&reversed.history===0&&reversed.audit===2,
      'Exclusive backed dose undo failed to restore original source: '+JSON.stringify(reversed));
    verified.push('exclusive-single-source-backed-edit-and-exact-vial-undo');

    await page.evaluate(()=>{closeModal();});
    await seed(page,theme);
    // Stash-first explicit legacy method setup: do not change stock or history.
    await page.evaluate(()=>{closeModal();});
    await seed(page,theme);
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(788,6.25,1);
      delete kit.preparationMethod; delete kit.route;delete kit.administrationMethod;
      delete kit.vials[0].intendedUse;
      state.supplies=[kit];
      nexusStashSetLegacyVialMethod(788,10788);
    });
    ensure(await page.locator('.nx-stash-method-choices input').count()>=2,
      'Stash legacy vial method options missing');
    ensure(await page.locator('#nx-stash-method-confirm').isDisabled(),'Unselected method should not save');
    await page.locator('.nx-stash-method-choices input[value="Injectable"]').check();
    await page.locator('#nx-stash-method-confirm').click();
    const stashSetup=await page.evaluate(()=>({
      method:state.supplies[0].vials[0].intendedUse,
      remaining:state.supplies[0].vials[0].remainingMg,
      history:state.peptides.Retatrutide.doses.length
    }));
    ensure(stashSetup.method==='Injectable' && stashSetup.remaining===6.25 && stashSetup.history===0,
      'Stash form confirmation changed quantity/history or failed: '+JSON.stringify(stashSetup));
    await page.evaluate(()=>doseModal('Retatrutide'));
    ensure(await page.locator('.nx-confirm-legacy-vial').count()===0,
      'Stash-confirmed legacy vial still triggers Log Dose fallback');
    ensure(await page.locator('#nx-dose-inventory-status').count()===1,
      'Single Stash-verified vial not automatically recognized');
    await setDose(page,2);
    await page.locator('#nx-dose-review-open').click();
    const selectedReadout=page.locator('#nx-dose-selected-source');
    ensure(await selectedReadout.isVisible(),'Single verified source stage must not be blank');
    const selectedText=await selectedReadout.innerText();
    ensure(selectedText.includes('Vial 1')&&selectedText.includes('6.25 mg remaining')&&!selectedText.includes('10788'),
      'Single exact source readout must show its human-readable vial and remaining balance without raw IDs');
    const noWriteYet=await stateSnapshot(page);
    ensure(noWriteYet.entries.length===0&&noWriteYet.kits[0].remaining[0]===6.25,
      'Single-source readout must not write or debit stock');
    await page.evaluate(()=>closeModal());
    verified.push('stash-first-method-setup-preserves-stock-and-unblocks-single-source-dose');
    await seed(page,theme);
    // A source chosen from two OPEN vials with ample stock must NOT inherit a
    // provisional 2mg allocation when the requested dose is 4mg. This reproduces
    // the iPhone report: selected vial shows ample mg but Step 1 says 2mg missing.
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(998,4,0);
      kit.vials.push({id:39998,status:'open',vialMg:10,remainingMg:9,
        sequenceNumber:2,intendedUse:'SubQ'});
      state.supplies=[kit];state.peptides.Retatrutide ??={enabled:true,status:'active',route:'SubQ',scheduleDays:7,doses:[],lastDose:2};state.peptides.Retatrutide.doses=[];
      state._pendingDoseDraft={name:'Retatrutide',dose:'4',date:localDatetime(),
        method:'SubQ',rows:[{kitId:998,vialId:39998,mg:2}]};
      doseModal('Retatrutide');
    });
    ensure(await page.locator('.kit-opt').count()===2,'Expected explicit choice of two open vials');
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-source-exception').isVisible(),
      'Guided Step 2 must reveal the exact physical vial choices');
    await page.locator('.kit-opt[data-vial="39998"]').click();
    ensure(!(await page.locator('#alloc-panel').innerText()).includes('still needs a source'),
      'Stale provisional source allocation falsely reports shortage against sufficient vial');
    ensure((await page.locator('#nx-dose-inventory-status').count())===0,
      'Multiple eligible open vials must not show single-source automatic inventory ready');
    verified.push('sufficient-selected-vial-clears-stale-provisional-shortfall');
    await page.evaluate(()=>closeModal());
    await seed(page,theme);
    // Two physical open vials in ONE kit: Confirm draw must use the row's
    // exact vial ID, never a kit-level first-open guess.
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(888,0.5,0);
      kit.vials.push({id:38888,status:'open',vialMg:10,remainingMg:3,
        sequenceNumber:2,intendedUse:'SubQ',reconDate:'2026-10-25T09:00:00'});
      state.supplies=[kit];state.peptides.Retatrutide ??={enabled:true,status:'active',route:'SubQ',scheduleDays:7,doses:[],lastDose:2};state.peptides.Retatrutide.doses=[];
      doseModal('Retatrutide');
      window.__qaRealDraw=drawFromVialModal;window.__qaDrawId=null;
      drawFromVialModal=function(kit,vial){window.__qaDrawId=vial.id;};
    });
    ensure(await page.locator('.kit-opt').count()===2,
      'Multiple open vials not exposed as exact physical sources');
    await setDose(page,4);
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-source-exception').isVisible(),
      "Guided Step 2 must expose the exact vial selector for Confirm draw");
    await page.locator('.kit-opt[data-vial="38888"]').click();
    // The shipped dose editor intentionally debounces allocation rendering by
    // 500 ms while typing. Wait for that existing behaviour rather than asserting
    // against the stale first-render panel.
    await page.locator('#alloc-panel .alloc-draw').first().waitFor({state:'visible',timeout:5000});
    ensure(await page.locator('#alloc-panel .alloc-draw').count()>0,
      'Exact source allocation omitted Confirm draw');
    await page.locator('#alloc-panel .alloc-draw').first().click();
    const exactDraw=await page.evaluate(()=>window.__qaDrawId);
    ensure(exactDraw===38888,
      'Confirm draw targeted a different physical vial: '+String(exactDraw));
    await page.evaluate(()=>{drawFromVialModal=window.__qaRealDraw;closeModal();});
    verified.push('multiple-open-vials-confirm-draw-targets-exact-vial-id');
    await seed(page,theme);

    const routeIsolation=await page.evaluate(()=>{
      const subq=window.__fixtureKit(9331,8),nasal=window.__fixtureKit(9332,7);
      const unknown=window.__fixtureKit(9333,5),unlabelled=window.__fixtureKit(9334,4);
      subq.preparationMethod='SubQ';nasal.preparationMethod='Nasal';
      unknown.preparationMethod='Unknown';
      delete unlabelled.preparationMethod; // factory defaults SubQ; explicitly test absent metadata
      state.supplies=[subq,nasal,unknown,unlabelled];
      const result={
        subq:getEligibleSourceKits('Retatrutide','SubQ').map(x=>x.kit.id),
        im:getEligibleSourceKits('Retatrutide','IM').map(x=>x.kit.id),
        iv:getEligibleSourceKits('Retatrutide','IV').map(x=>x.kit.id),
        nasal:getEligibleSourceKits('Retatrutide','Nasal').map(x=>x.kit.id),
        oral:getEligibleSourceKits('Retatrutide','Oral').map(x=>x.kit.id)
      };
      subq.vials[0].intendedUse='nasal-source';
      result.reservedSubq=getEligibleSourceKits('Retatrutide','SubQ').map(x=>x.kit.id);
      state.supplies=[];
      return result;
    });
    ensure(JSON.stringify(routeIsolation)==='{"subq":[9331],"im":[9331],"iv":[],"nasal":[],"oral":[],"reservedSubq":[]}',
      'Physical-form isolation failed: injection routes must share only verified injectable stock, IV/nasal/unlabelled must remain blocked: '+JSON.stringify(routeIsolation));
    verified.push('same compound separate SubQ/nasal physical stock remains route-isolated');
    // Regression: compound View details/taken-today action must not throw ReferenceError fmtT.
    const completedAction=await page.evaluate(()=>{
      const entry={id:91827,date:'2026-10-27T15:03',dose:'2.5',site:'Abdomen'};
      return renderCompoundActionArea('Retatrutide',state.peptides.Retatrutide,
        cfg('Retatrutide'),[entry],{status:'taken_today'});
    });
    ensure(completedAction.includes('Dose completed') &&
      completedAction.includes('3:03') &&
      completedAction.includes('nx-today-record-reaction') &&
      completedAction.includes('data-id="91827"') &&
      completedAction.includes('More actions'),
      'Compound View details / completed-dose UI did not render a formatted local time');
    verified.push('compound completed-dose details render without undefined fmtT');
    // Exercise the actual compound card HTML path, not only the action helper.
    const fullCard=await page.evaluate(()=>{
      const data=state.peptides.Retatrutide;
      data.doses=[{id:91827,date:localDate()+'T15:03',dose:'2.5',site:'Abdomen'}];
      try{return peptideCardHTML('Retatrutide',data);}
      finally{data.doses=[];}
    });
    ensure(fullCard.includes('Dose completed') && fullCard.includes('nx-today-record-reaction') && fullCard.includes('data-id="91827"') && fullCard.includes('More actions'),
      'Full compound card / View Details rendered without completed-dose controls');
    verified.push('actual compound card completed-dose details render without blank screen');
    // Completed filter is a day-specific view; it must not list a historical dose
    // just because the compound is active, and it must expose the reaction action.
    const completedTab=await page.evaluate(()=>{
      const data=state.peptides.Retatrutide;
      data.doses=[{id:91827,date:localDate()+'T15:03',dose:'2.5',site:'Abdomen'}];
      const collapsed=renderCompletedFullView([['Retatrutide',data]]);
      const oldExpanded=state._todayExpandedCompounds;
      state._todayExpandedCompounds=new Set(['completed::Retatrutide']);
      const recent=renderCompletedFullView([['Retatrutide',data]]);
      state._todayExpandedCompounds=oldExpanded;
      data.doses=[{id:91828,date:'2025-01-05T15:03',dose:'2.5',site:'Abdomen'}];
      const historical=renderCompletedFullView([['Retatrutide',data]]);
      data.doses=[];
      return {collapsed,recent,historical};
    });
    ensure(completedTab.collapsed.includes('COMPLETED TODAY') &&
      completedTab.collapsed.includes('compound-compact-tap') &&
      completedTab.collapsed.includes('completed'),
      'Completed tab has no expandable today dose card');
    ensure(completedTab.recent.includes('COMPLETED TODAY') &&
      completedTab.recent.includes('nx-today-record-reaction') &&
      completedTab.recent.includes('91827'),
      'Completed tab lost today dose or Record reaction action');
    ensure(completedTab.historical.includes('No completed doses today') &&
      !completedTab.historical.includes('nx-today-record-reaction'),
      'Completed tab incorrectly includes old historical dose');
    verified.push('Completed filter is today-only with saved-dose reaction action');
    // Upcoming no longer needs a top tab. Keep the lower Coming up preview
    // and its Calendar drill-down reachable from Today.
    await page.evaluate(()=>{tab='home';state._homeView='today';render();});
    ensure(await page.locator('.nexus-today-view-nav .hv-nav[data-view="completed"]').count()===1,
      'Completed navigation tab missing from Today');
    ensure(await page.locator('.nexus-today-view-nav .hv-nav[data-view="upcoming"]').count()===0,
      'Redundant Upcoming top tab still exists');
    ensure(await page.locator('.nx-today-coming-up').count()===1 &&
      await page.locator('#nx-open-calendar').count()===1,
      'Coming up preview or Calendar action missing from Today');
    // Browser fixture starts with onboarding modal mounted before fictional state
    // replaces real initialization; dismiss only that fixture overlay before tapping.
    await page.evaluate(()=>{document.querySelectorAll('.modal-bg').forEach(bg=>{
      if(bg.querySelector('#ob-next'))bg.remove();
    });});
    await page.locator('#nx-open-calendar').click();
    ensure(await page.evaluate(()=>tab==='calendar'),'Coming up Calendar action did not navigate to Calendar');
    await page.evaluate(()=>{tab='home';state._homeView='today';render();});
    verified.push('Coming up preview remains and opens Calendar without Upcoming top tab');




    // Administration form preserves six original routes plus Other; site selection and
    // method changes must keep native storage fields synchronised.
    await page.evaluate(()=>{state.supplies=[window.__fixtureKit(9101,6,1)];state.supplies[0].preparationMethod='';});
    await openDose(page);
    // DS2 #15: Additional dose options must be one legible, keyboard-reachable
    // disclosure in every narrow viewport/theme, without horizontal overflow.
    const optional=page.locator('.nx2-dose-modal .nx-dose-more-options');
    ensure(await optional.count()===1,'Exactly one Additional dose options disclosure required');
    const optSummary=optional.locator('summary');
    const optBefore=await optSummary.evaluate(el=>({
      height:el.getBoundingClientRect().height,
      right:el.getBoundingClientRect().right,
      viewport:document.documentElement.clientWidth,
      label:el.textContent.trim()
    }));
    ensure(optBefore.label==='ADDITIONAL DOSE OPTIONS'&&optBefore.height>=44&&optBefore.right<=optBefore.viewport+2,
      'Additional dose options touch/viewport geometry: '+JSON.stringify(optBefore));
    await optSummary.click();
    ensure(await optional.getAttribute('open')!==null,'Additional dose options disclosure must expand');
    const checkboxLayout=await optional.locator('.nx-dose-option-check').evaluateAll(els=>
      els.map(el=>({height:el.getBoundingClientRect().height,
        right:el.getBoundingClientRect().right,
        viewport:document.documentElement.clientWidth})));
    ensure(checkboxLayout.length===2&&checkboxLayout.every(g=>g.height>=44&&g.right<=g.viewport+2),
      'Optional dose checkbox rows should fit and meet touch targets: '+JSON.stringify(checkboxLayout));
    ensure(await page.locator('#nx-dose-as-needed').count()===1&&await page.locator('#esc').count()===1,
      'Both independent-log and escalation options must be available');
    // #15: share the ACTUAL Administration Method/Site field-label typography.
    // The disclosure must not define its own heading style.
    const typography=await optional.evaluate(el=>{
      const modal=el.closest('.nx2-dose-modal');
      const style=selector=>{const node=modal.querySelector(selector);if(!node)return null;
        const s=getComputedStyle(node);return {
          font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,
          color:s.color,spacing:s.letterSpacing,transform:s.textTransform
        };
      };
      const token=(name)=>{
        const probe=document.createElement('span');
        probe.style.color='var('+name+')';
        el.appendChild(probe);
        const color=getComputedStyle(probe).color;probe.remove();return color;
      };
      return {method:style('.nx-method-option.is-selected'),
        form:style('.nx-dose-form'),
        input:style('#nx-dose-entered'),
        heading:style('.nx-dose-scroll>.nx-dose-section[aria-label="Administration details"]>.nx-dose-section-title'),
        fieldLabel:style('#nx-method-label'),siteLabel:style('#nx-dose-site-field .field-label'),
        summary:style('.nx-dose-more-options > summary'),
        label:style('.nx-dose-option-check > span'),
        preference:style('.nx-dose-pref-link'),
        primary:token('--t1'),helpCount:modal.querySelectorAll('.nx-dose-option-description').length};
    });
    ensure(typography.form&&typography.input&&typography.heading&&typography.summary&&
      typography.label&&typography.preference,
      'Missing actual Log Dose components for hierarchy comparison: '+JSON.stringify(typography));
    ensure(typography.fieldLabel&&typography.siteLabel&&
      ['font','size','weight','color','spacing','transform'].every(k=>
        typography.summary[k]===typography.fieldLabel[k] &&
        typography.summary[k]===typography.siteLabel[k]),
      'Additional dose options MUST match the actual Administration Method/Site label: '+JSON.stringify(typography));
    ensure(typography.label.font===typography.input.font &&
      typography.label.size==='14px' &&
      typography.label.color===typography.input.color &&
      parseFloat(typography.label.weight)===500,
      'Checkbox copy must use 14px supporting option typography: '+JSON.stringify(typography));
    ensure(typography.preference.font===typography.input.font &&
      typography.preference.size==='13px' &&
      typography.preference.color!==typography.heading.color,
      'Dose preferences must be smaller and secondary: '+JSON.stringify(typography));
    const optionSpacing=await optional.evaluate(el=>{
      const body=el.querySelector('.nx-dose-options-body');
      const preference=el.querySelector('.nx-dose-pref-link');
      const boxes=[...el.querySelectorAll('.nx-dose-option-check')];
      const prefBox=preference.getBoundingClientRect();
      const firstBox=boxes[0].getBoundingClientRect();
      const secondBox=boxes[1].getBoundingClientRect();
      return {border:parseFloat(getComputedStyle(preference).borderBottomWidth),
        gapAfterPreference:firstBox.top-prefBox.bottom,
        gapBetweenChecks:secondBox.top-firstBox.bottom,
        bodyGap:getComputedStyle(body).rowGap,
        prefHeight:prefBox.height};
    });
    ensure(optionSpacing.border===0&&optionSpacing.gapAfterPreference<=8&&
      optionSpacing.gapBetweenChecks<=8&&optionSpacing.prefHeight>=44,
      'Additional options divider must be absent, spacing compact and taps accessible: '+JSON.stringify(optionSpacing));
    ensure(typography.helpCount===0,'Unrequested explanatory helper text must not reappear');
    const optionsShot='Nexus_'+VERSION+'_LOG_DOSE_'+kind+'_'+theme+'_'+width+'_ADDITIONAL_OPTIONS.png';
    await optional.screenshot({path:path.join('dist',optionsShot)});
    visualEvidence['Additional options']={filename:optionsShot,typography,layout:checkboxLayout};

    await page.locator('#nx-dose-as-needed').check();
    await page.locator('#esc').check();
    ensure(await page.locator('#nx-dose-as-needed').isChecked()&&await page.locator('#esc').isChecked(),
      'Both independent and escalation toggles must respond independently');
    await optSummary.click();
    ensure(await optional.getAttribute('open')===null,'Optional panel should collapse without saving');
    await optSummary.click();
    ensure(await page.locator('#nx-dose-as-needed').isChecked()&&await page.locator('#esc').isChecked(),
      'Collapsing and reopening must preserve unsaved checkbox choices');
    await page.locator('#nx-dose-as-needed').uncheck();
    await page.locator('#esc').uncheck();
    await optSummary.click();
    ensure(await optional.getAttribute('open')===null,'Optional panel must collapse without save');
    ensure(await page.locator('.nx-method-option').count()===7,
      'Seven saved-route options including Other should remain available');
    ensure(await page.locator('.nx-method-option[data-admin-method="SubQ"]').getAttribute('aria-pressed')==='true',
      'SubQ not marked as selected');
    ensure(await page.locator('#site option[value="Abdomen — mid-left"]').count()===1,
      'Mid-abdomen site choice must be restored for SubQ');
    ensure(await page.locator('#site option[value="Thigh — left (SubQ)"]').textContent()==='Thigh — left',
      'Selected route must not repeat SubQ in site display');
    await page.locator('#site').selectOption('Abdomen — lower left');
    ensure(await page.locator('#site').inputValue()==='Abdomen — lower left',
      'SubQ site button did not synchronise saved site value');
    await page.locator('.nx-method-option[data-admin-method="IM"]').click();
    ensure(await page.locator('#nx-dose-method').inputValue()==='IM' &&
      await page.locator('#site option[value="Deltoid — left (IM)"]').count()===1,
      'Method switching failed to update IM regions and canonical value');
    ensure(await page.locator('#site option[value="Deltoid — left (IM)"]').textContent()==='Deltoid — left',
      'Selected route must not repeat IM in site display');
    await page.locator('.nx-method-option[data-admin-method="Nasal"]').click();
    ensure(await page.locator('#nx-nasal-method-note').isVisible(),
      'Nasal guidance did not appear within administration fields');
    // #02: Non-injectable methods must never expose an irrelevant site.
    // Exercise IV last: choosing an injectable physical source correctly narrows the available methods.
    for(const nonInjection of ['Nasal','Oral','Topical','Other','IV']){
      await page.locator('.nx-method-option[data-admin-method="'+nonInjection+'"]').click();
      ensure(await page.locator('#nx-dose-method').inputValue()===nonInjection,
        nonInjection+' selection did not update canonical method');
      ensure(await page.locator('#nx-dose-site-field').isHidden() &&
        await page.locator('#site').isDisabled() &&
        await page.locator('#site').inputValue()==='',
        nonInjection+' must hide, disable and clear irrelevant administration site');
    }
    await page.locator('.nx-method-option[data-admin-method="SubQ"]').click();
    ensure(await page.locator('#nx-nasal-method-note').isHidden(),
      'Nasal guidance persisted after switching out of nasal mode');
    await page.locator('#x').click();
    verified.push('six 3x2 method buttons, region/site selection and saved value synchronisation');
    // Log Combo Dose must not solicit symptoms; legacy symptom data must survive.
    const historicalSymptoms=await page.evaluate(()=>{
      state._comboSymptoms=[{name:'Fictional historical symptom',intensity:2}];
      const before=JSON.stringify(state._comboSymptoms);
      comboDoseModal();
      return {before,after:JSON.stringify(state._comboSymptoms)};
    });
    ensure(historicalSymptoms.before===historicalSymptoms.after,
      'Opening Combo Dose modified previously retained symptom data');
    ensure(await page.locator('#combo-sym').count()===0 &&
      await page.getByText('SYMPTOMS AFTER THIS DOSE (shared)').count()===0,
      'Combo Dose still exposes the removed symptom picker');
    await page.locator('#x').click();
    verified.push('Combo Dose has no symptom picker and historical symptom data remains unchanged');
    // A: Actual user confirmation, same recorded ID preserved after edit,
    // reapply edited amount to the original open vial only.
    await page.evaluate(()=>state.supplies=[window.__fixtureKit(9101,6,1)]);
    await openDose(page);
    // Physical Safari regression guard: title and mode must stay visible while only dose fields scroll.
    const fixedHeader=page.locator('.nx2-dose-modal > .nx-dose-form > .nx-dose-fixed-header');
    ensure(await fixedHeader.count()===1,'Dose title and mode switch are not in fixed header');
    ensure(await fixedHeader.locator('.nx-dose-head > #x').count()===1,
      'Close control escaped fixed header (invalid modal HTML nesting)');
    ensure(await page.locator('.nx2-dose-modal .nx-dose-scroll > .nx-dose-section[aria-label="Select physical vial sources"]').count()===1 &&
      await page.locator('.nx2-dose-modal .nx-dose-scroll > .nx-dose-section[aria-label="Administration details"]').count()===1,
      'Dose sections escaped scrolling body (invalid modal HTML nesting)');
    const layout=await page.locator('.nx2-dose-modal').evaluate(modal=>{
      const h=modal.querySelector('.nx-dose-fixed-header').getBoundingClientRect();
      const body=modal.querySelector('.nx-dose-scroll').getBoundingClientRect();
      const footer=modal.querySelector('.nx-dose-footer').getBoundingClientRect();
      return {headerBottom:h.bottom,bodyTop:body.top,bodyBottom:body.bottom,footerTop:footer.top,bodyHeight:body.height};
    });
    ensure(layout.bodyHeight>80 && layout.bodyTop>=layout.headerBottom-2 &&
      layout.bodyBottom<=layout.footerTop+2,
      'Scroll body overlaps sticky header/footer: '+JSON.stringify(layout));
    // Prior iPhone screenshots showed clipped Log Dose headers/actions. Assert
    // actual viewport geometry in entry AND Review, not just DOM containment.
    const doseViewport=async stage=>{
      // The 250ms slideUp entrance starts 20px below the viewport. Measure only
      // after that transform settles, while still asserting true footer clipping.
      await page.locator('.nx2-dose-modal').evaluate(modal=>
        Promise.all(modal.getAnimations({subtree:false}).map(animation=>
          animation.finished.catch(()=>{}))));
      const geometry=await page.locator('.nx2-dose-modal').evaluate(modal=>{
        const rect=selector=>{const el=modal.querySelector(selector);if(!el)return null;
          const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};};
        const scroll=modal.querySelector('.nx-dose-review-stage:not([hidden]), .nx-dose-scroll:not([hidden])');
        const sheet=modal.getBoundingClientRect();
        const visual=window.visualViewport;
        const docStyle=getComputedStyle(modal);
        const body=scroll?.getBoundingClientRect();
        const header=modal.querySelector('.nx-dose-fixed-header')?.getBoundingClientRect();
        const footer=modal.querySelector('.nx-dose-footer')?.getBoundingClientRect();
        const title=modal.querySelector('.nx-dose-fixed-header .nx-dose-title')?.getBoundingClientRect();
        const visibleBottom=visual?visual.offsetTop+visual.height:window.innerHeight;
        return {viewport:document.documentElement.clientWidth,
          vh:window.innerHeight,visibleBottom,pageScrollWidth:document.documentElement.scrollWidth,
          sheet:{left:sheet.left,right:sheet.right,top:sheet.top,bottom:sheet.bottom,width:sheet.width,height:sheet.height},
          header:rect('.nx-dose-fixed-header'),title:rect('.nx-dose-fixed-header .nx-dose-title'),
          scrollBody:scroll?(()=>{const b=scroll.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};})():null,scrollHeight:scroll?.scrollHeight,clientHeight:scroll?.clientHeight,
          scrollOverflowY:scroll?getComputedStyle(scroll).overflowY:null,
          modalOverflowY:docStyle.overflowY,
          close:rect('.nx-dose-fixed-header #x'),footer:rect('.nx-dose-footer'),
          action:(()=>{const active=Array.from(modal.querySelectorAll('.nx-dose-footer .btn-primary')).find(el=>!el.hidden&&getComputedStyle(el).display!=='none');if(!active)return null;const b=active.getBoundingClientRect();return {id:active.id,left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};})(),
          internal:{headerInside:!!header&&header.left>=sheet.left-2&&header.right<=sheet.right+2&&header.top>=sheet.top-2,
            titleInside:!!title&&!!header&&title.left>=header.left+4&&title.right<=header.right-4&&title.top>=header.top-2,
            bodyBetween:!!body&&!!header&&!!footer&&body.top>=header.bottom-2&&body.bottom<=footer.top+2,
            footerInside:!!footer&&footer.left>=sheet.left-2&&footer.right<=sheet.right+2&&footer.bottom<=sheet.bottom+2}};
      });
      ensure(geometry.sheet&&geometry.header&&geometry.close&&geometry.footer,
        stage+' missing Log Dose shell: '+JSON.stringify(geometry));
      ensure(geometry.pageScrollWidth<=geometry.viewport+2 &&
        [geometry.sheet,geometry.header,geometry.close,geometry.footer].every(box=>
          box.left>=-2&&box.right<=geometry.viewport+2),
        stage+' has horizontally clipped Log Dose UI: '+JSON.stringify(geometry));
      ensure(geometry.close.width>=44&&geometry.close.height>=44&&
        geometry.close.top>=-2&&geometry.close.bottom<=geometry.visibleBottom+2&&
        geometry.footer.top>=-2&&geometry.footer.bottom<=geometry.visibleBottom+2,
        stage+' close or sticky footer outside viewport: '+JSON.stringify(geometry));
      ensure(geometry.title&&geometry.scrollBody&&geometry.action&&
        Object.values(geometry.internal).every(Boolean)&&
        geometry.action.width>=44&&geometry.action.height>=44&&
        geometry.action.left>=-2&&geometry.action.right<=geometry.viewport+2&&
        geometry.action.top>=-2&&geometry.action.bottom<=geometry.visibleBottom+2,
        stage+' title, scroll region or action clipped inside sheet: '+JSON.stringify(geometry));
      ensure(geometry.scrollOverflowY==='auto'||geometry.scrollOverflowY==='scroll',
        stage+' dose body is not the intended scroll owner: '+JSON.stringify(geometry));
      ensure(geometry.modalOverflowY==='hidden'||geometry.modalOverflowY==='clip',
        stage+' has competing modal/body vertical scroll owners: '+JSON.stringify(geometry));
      return geometry;
    };

    // Browser-only focus proxy: this does NOT emulate a physical iOS keyboard.
    // Preserve screenshots/geometry so visual reviewers can inspect actual
    // entry, focused-field, and Review states for every width/theme/build.
    const captureDose=async(label)=>{
    // Remove synthetic demo banner from screenshot-only visual sample.
    await page.evaluate(()=>{const bar=document.querySelector('#demo-banner');if(bar)bar.style.display='none';});
      const metrics=await doseViewport(label);
      const filename='Nexus_'+VERSION+'_LOG_DOSE_'+kind+'_'+theme+'_'+width+'_'+label.toLowerCase()+'.png';
      await page.screenshot({path:path.join('dist',filename),fullPage:false});
      visualEvidence[label]={filename,metrics};
    };
    fs.mkdirSync('dist',{recursive:true});
    await captureDose('Entry');
    ensure(await fixedHeader.locator('.nx-dose-head').count()===1,'Sticky dose header missing');
    ensure(await page.locator('.nx-dose-mode-switch, .nx-dose-step-nav').count()===0,
      'Legacy Quick/Guided step navigation still visible');
    await page.locator('.nx2-dose-modal .nx-dose-scroll').evaluate(el=>{el.scrollTop=el.scrollHeight});
    ensure(await page.locator('.nx2-dose-modal #nx-dose-review-open').isVisible(),'Entry screen review action missing');
    await setDose(page,2);
    const focusedField=page.locator((await page.locator('#nx-dose-entered').count())?'#nx-dose-entered':'#dose');
    await focusedField.focus();
    const focusState=await focusedField.evaluate(el=>{
      el.scrollIntoView({block:'nearest'});
      const b=el.getBoundingClientRect();
      return {focused:document.activeElement===el,top:b.top,bottom:b.bottom,
        viewport:window.innerHeight,scrollWidth:document.documentElement.scrollWidth,
        clientWidth:document.documentElement.clientWidth};
    });
    ensure(focusState.focused&&focusState.top>=-2&&focusState.bottom<=focusState.viewport+2&&
      focusState.scrollWidth<=focusState.clientWidth+2,
      'Focused dose input hidden or horizontally clipped: '+JSON.stringify(focusState));
    await captureDose('Focused');
    visualEvidence.Focused.focusState=focusState;
    await page.waitForTimeout(650);
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-source-exception').isVisible() &&
      await page.locator('.nx-dose-review-stage').isHidden(),
      'Step 2 must show physical vial selection before Review');
    await captureDose('Vials');
    await page.locator('#nx-dose-review-open').click();
    await page.waitForFunction(()=>document.querySelector('#nx-dose-review-compound')?.textContent?.includes('Retatrutide'));
    await captureDose('Review');
    const reviewBack=await page.locator('#nx-dose-review-back').evaluate(el=>{
      const b=el.getBoundingClientRect();return {width:b.width,height:b.height,
        top:b.top,bottom:b.bottom,viewport:innerHeight};
    });
    ensure(reviewBack.height>=44&&reviewBack.width>=44&&reviewBack.top>=-2&&
      reviewBack.bottom<=reviewBack.viewport+2,
      'Review Edit details falls below 44px or clips: '+JSON.stringify(reviewBack));
    visualEvidence.Review.backTarget=reviewBack;
    const preview=await page.locator('#nx-dose-review-rows').innerText();
    ensure((await page.locator('#nx-dose-review-compound').innerText()).includes('Retatrutide') && !preview.includes('9101') && !preview.includes('19101'),
      'Raw source IDs leaked into primary review: '+preview);
    ensure(!(await page.locator('#nx-dose-review-rows').innerText()).includes('9101'),'Internal source ID shown in user review');
    await page.locator('#nx-dose-review-back').click();
    ensure((await page.locator((await page.locator('#nx-dose-entered').count())?'#nx-dose-entered':'#dose').inputValue())==='2','Back did not preserve dose draft');
    await page.locator('#nx-dose-review-open').click();
    ensure((await page.evaluate(()=>state.peptides.Retatrutide.doses.length))===0,'Review mutated dose history');
    ensure(!(await page.locator('.nx-dose-optional').isVisible()),'Old observations are expanded by default');
    await clickSave(page);
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses.length===1,null,{timeout:5000});
    let first=await stateSnapshot(page);
    ensure(first.entries.length===1,'Single vial confirmation failed to create one dose');
    ensure(Math.abs(first.kits[0].remaining[0]-4)<.01,'Confirmed 2 mg did not deduct exactly 2 mg');
    ensure(Math.abs(first.kits[0].remaining[1]-10)<.01,'Sealed backup was erroneously consumed');
    const originalId=first.entries[0].id;
    // Test invitation independently: must target existing saved dose and not deduct.
    await page.evaluate(()=>nexusPostDoseReactionPrompt('Retatrutide',state.peptides.Retatrutide.doses[0].id));
    ensure(await page.locator('.nx-reaction-invite').isVisible(),'Optional post-save invitation not displayed');
    await page.locator('#nx-reaction-open').click();
    ensure(await page.locator('.nx-reaction-editor').isVisible(),'Invitation did not open reaction editor');
    ensure((await stateSnapshot(page)).entries.length===1,'Invitation unexpectedly changed dose history');
    await page.locator('#nx-reaction-cancel').click();
    verified.push('post-dose optional invitation and link to original dose');
    await page.evaluate(()=>doseModal('Retatrutide',state.peptides.Retatrutide.doses[0]));
    await setDose(page,3);await clickSave(page);
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses[0]?.dose==='3',null,{timeout:5000});
    let edited=await stateSnapshot(page);
    ensure(edited.entries.length===1 && edited.entries[0].id===originalId,'Editing duplicated a dose record');
    ensure(Math.abs(edited.kits[0].remaining[0]-3)<.01,'Edit failed to reverse and reapply deduction');
    ensure((edited.entries[0].reactions||[]).length===0,'Dose edit unexpectedly created a reaction');
    // Reactions are a separate, timestamped event and cannot deduct vial inventory.
    await page.evaluate(()=>doseModal('Retatrutide',state.peptides.Retatrutide.doses[0]));
    await page.locator('#nx-record-reaction').click();
    ensure(await page.locator('.nx-reaction-editor').isVisible(),'Standalone reaction editor did not open');
    await page.locator('#nx-reaction-label').selectOption({label:'Flushing / warmth'});
    await page.locator('#nx-reaction-time').fill('2032-11-07T21:05');
    await page.locator('#nx-reaction-intensity').selectOption('2');
    await page.locator('#nx-reaction-notes').fill('Fictional immediate observation');
    await page.locator('#nx-reaction-save').click();
    const reactionSaved=await stateSnapshot(page);
    ensure(reactionSaved.entries.length===1&&reactionSaved.entries[0].id===originalId,'Reaction changed dose identity');
    ensure(reactionSaved.entries[0].reactions?.length===1,'Reaction failed to append to saved dose');
    ensure(reactionSaved.entries[0].reactions[0].observedAt==='2032-11-07T21:05','Reaction observation timestamp missing');
    ensure(reactionSaved.entries[0].reactions[0].recordedAt,'Reaction entry timestamp missing');
    ensure(Math.abs(reactionSaved.kits[0].remaining[0]-3)<.01,'Reaction changed inventory');
    // The Calendar saved-dose action must open reaction capture directly, not Edit Dose.
    await page.evaluate(()=>dayDetailModal(state.peptides.Retatrutide.doses[0].date));
    const calAction=page.locator('.cal-record-reaction[data-name="Retatrutide"]');
    ensure(await calAction.count()===1,'Calendar saved dose missing direct reaction action');
    await calAction.click();
    ensure(await page.locator('.nx-reaction-editor').isVisible(),
      'Calendar reaction action did not open standalone editor');
    ensure(!(await page.locator('.nx2-dose-modal').isVisible()),
      'Calendar reaction action incorrectly opened Edit Dose');
    await page.locator('#nx-reaction-label').selectOption({label:'Head rush'});
    await page.locator('#nx-reaction-time').fill('2032-11-07T22:15');
    await page.locator('#nx-reaction-notes').fill('Fictional later observation');
    await page.locator('#nx-reaction-save').click();
    const fromCalendar=await stateSnapshot(page);
    ensure(fromCalendar.entries.length===1 && fromCalendar.entries[0].id===originalId,
      'Calendar reaction changed dose history or original dose ID');
    ensure(fromCalendar.entries[0].reactions?.length===2 &&
      fromCalendar.entries[0].reactions[0].label==='Flushing / warmth' &&
      fromCalendar.entries[0].reactions[1].label==='Head rush',
      'Calendar reaction failed to append without replacing previous event');
    ensure(Math.abs(fromCalendar.kits[0].remaining[0]-3)<.01 &&
      JSON.stringify(fromCalendar.kits)===JSON.stringify(reactionSaved.kits),
      'Calendar reaction changed vial inventory');
    verified.push('Calendar saved-dose reaction opens directly, appends history with zero deduction');
    // Saved-dose retrospective offers Record reaction directly, with no dose editor.
    await page.evaluate(()=>doseRetrospectiveModal('Retatrutide',state.peptides.Retatrutide.doses[0].id));
    const retroAction=page.locator('.nx-reaction-link').filter({hasText:'Record reaction'});
    ensure(await retroAction.isVisible(),'Saved-dose retrospective has no direct Record reaction control');
    await retroAction.click();
    ensure(await page.locator('.nx-reaction-editor').isVisible() &&
      !(await page.locator('.nx2-dose-modal').isVisible()),
      'Retrospective reaction incorrectly routed through dose editor');
    await page.locator('#nx-reaction-label').selectOption({label:'Injection-site redness'});
    await page.locator('#nx-reaction-time').fill('2032-11-08T09:00');
    await page.locator('#nx-reaction-notes').fill('Fictional delayed site note');
    await page.locator('#nx-reaction-save').click();
    const fromRetro=await stateSnapshot(page);
    ensure(fromRetro.entries.length===1 && fromRetro.entries[0].id===originalId &&
      fromRetro.entries[0].reactions?.length===3,
      'Retrospective reaction replaced history or created another dose');
    ensure(JSON.stringify(fromRetro.kits)===JSON.stringify(fromCalendar.kits),
      'Retrospective reaction deducted inventory');
    verified.push('retrospective saved-dose direct action, 3 reactions, zero inventory deduction');
    // Editing one reaction preserves its event ID, originally recorded timestamp,
    // other reactions and all dose/source allocations.
    const editTarget=fromRetro.entries[0].reactions[0];
    await page.evaluate(()=>nexusDoseReactionModal('Retatrutide',state.peptides.Retatrutide.doses[0].id));
    const editButton=page.locator('.nx-reaction-edit').filter({hasText:'Edit'}).first();
    ensure(await editButton.isVisible(),'Saved reaction Edit action missing');
    await editButton.click();
    ensure(await page.locator('.nx-reaction-editor h2').innerText()==='Edit reaction','Reaction editing form not opened');
    await page.locator('#nx-reaction-notes').fill('Updated fictional immediate observation');
    await page.locator('#nx-reaction-save').click();
    const afterReactionEdit=await stateSnapshot(page);
    ensure(afterReactionEdit.entries[0].reactions.length===3 &&
      afterReactionEdit.entries[0].reactions[0].id===editTarget.id &&
      afterReactionEdit.entries[0].reactions[0].recordedAt===editTarget.recordedAt &&
      afterReactionEdit.entries[0].reactions[0].notes==='Updated fictional immediate observation' &&
      afterReactionEdit.entries[0].reactions[1].label==='Head rush',
      'Reaction edit changed identity, timestamp or another reaction');
    ensure(JSON.stringify(afterReactionEdit.kits)===JSON.stringify(fromRetro.kits) &&
      afterReactionEdit.entries[0].id===originalId,
      'Reaction edit changed inventory or dose identity');
    // Delete one event only after confirmation; dose and vial usage cannot change.
    await page.evaluate(()=>nexusDoseReactionModal('Retatrutide',state.peptides.Retatrutide.doses[0].id));
    ensure(await page.locator('.nx-reaction-delete').count()===3,'Reaction Delete actions missing');
    await page.locator('.nx-reaction-delete').last().click();
    const confirmDelete=page.getByRole('button',{name:'Delete reaction',exact:true}).last();
    ensure(await confirmDelete.isVisible(),'Reaction delete confirmation missing');
    await confirmDelete.click();
    const afterReactionDelete=await stateSnapshot(page);
    ensure(afterReactionDelete.entries.length===1 &&
      afterReactionDelete.entries[0].id===originalId &&
      afterReactionDelete.entries[0].reactions.length===2 &&
      !afterReactionDelete.entries[0].reactions.some(r=>r.label==='Injection-site redness') &&
      JSON.stringify(afterReactionDelete.kits)===JSON.stringify(fromRetro.kits),
      'Reaction deletion changed another entry, dose ID or vial inventory');
    await page.evaluate(()=>closeModal());
    verified.push('individual reaction edit/delete retains other events and zero vial deduction');


    // Legacy observations remain on old saved entries; adding new reaction must not rewrite them.
    await page.evaluate(()=>{
      const d=state.peptides.Retatrutide.doses[0];
      d.notes='Legacy historical note preserved';
    });
    await page.evaluate(()=>doseModal('Retatrutide',state.peptides.Retatrutide.doses[0]));
    ensure(await page.locator('.nx-dose-optional').isVisible(),
      'Old saved entry with notes cannot access legacy observations');
    await clickSave(page);
    const afterEdit=await stateSnapshot(page);
    ensure(afterEdit.entries[0].notes==='Legacy historical note preserved',
      'Editing dose erased legacy historical note');

    ensure(afterEdit.entries[0].reactions.length===2,'Subsequent dose edit erased reaction history');
    verified.push('post-dose reaction timestamp, history & zero inventory changes');
    verified.push('single vial confirm/edit/original-ID and exact deduction');

    // B: Impossible request across current open sources must not silently
    // log a partial allocation or touch inventory.
    await seed(page,theme);
    await page.evaluate(()=>state.supplies=[window.__fixtureKit(9102,1.5),window.__fixtureKit(9103,5)]);
    await openDose(page);
    // Invalid recorded amounts must not create inventory out of thin air.
    for(const amount of [-1,0]){
      await setDose(page,amount);await clickSave(page);
      const invalid=await stateSnapshot(page);
      ensure(invalid.entries.length===0 && invalid.kits[0].remaining[0]===1.5 &&
        invalid.kits[1].remaining[0]===5,'Invalid amount '+amount+' was saved or changed inventory');
    }
    await setDose(page,7);
    if(!(await page.locator('.nx-dose-source-exception').isVisible()))
      await page.locator('#nx-dose-review-open').click();
    await page.waitForTimeout(650);
    ensure(await page.locator('#alloc-panel').innerText().then(x=>x.includes('Not enough in current vial')),'Shortfall UI not visible');
    let before=await stateSnapshot(page);
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('#save').isDisabled(),'Shortage must disable Confirm at Review');
    ensure((await page.locator('#nx-dose-review-rows').innerText()).includes('Resolve inventory before confirming'),
      'Shortage must be explained before Confirm');
    await clickSave(page);
    let after=await stateSnapshot(page);
    ensure(after.entries.length===0,'UNDERALLOCATED_FORM_SAVED_PARTIAL_DOSE: 7 mg recorded despite only 6.5 mg open');
    ensure(JSON.stringify(after.kits)===JSON.stringify(before.kits),'Rejected entry altered source stock');
    verified.push('insufficient open stock and invalid amounts cannot log partial dose');

    // C: Multi-vial UI allocation across explicit current sources and
    // one saved dose record, with correct allocation source IDs.
    await seed(page,theme);
    await page.evaluate(()=>state.supplies=[window.__fixtureKit(9104,1.5),window.__fixtureKit(9105,5)]);
    await openDose(page);await setDose(page,4);await page.waitForTimeout(650);
    ensure(await page.locator('#alloc-add-kit').count()===1,'Use another vial action absent');
    await page.locator('#alloc-add-kit').click();
    ensure(await page.locator('.alloc-mg-input').count()===2,'Second vial allocation not rendered');
    ensure((await page.locator('.nx2-source-identifiers').nth(1).textContent()).includes('19105'),
      'Second open vial must be pinned by exact physical vial ID before saving');
    const editableSource=page.locator('#alloc-rows .nx-hybrid-source-row').first();
    ensure(await editableSource.count()===1,'Editable source row missing in multi-vial mode');
    const technical=editableSource.locator('xpath=following-sibling::details[contains(concat(" ", normalize-space(@class), " "), " nx2-source-identifiers ")][1]');
    ensure(await technical.count()===1,'Source identifiers disclosure missing from multi-vial editor');
    ensure(!(await technical.evaluate(el=>el.open)),'Technical source identifiers should start collapsed');
    await technical.locator('summary').click();
    ensure((await technical.innerText()).includes('9104'),'Kit ID must remain accessible for reconciliation');
    const sourceNames=await page.locator('#alloc-rows .nx-hybrid-source-row > span:first-child').allInnerTexts();
    ensure(sourceNames.length===2 && sourceNames.some(x=>x.includes('Kit 1')) &&
      sourceNames.some(x=>x.includes('Kit 2')) && sourceNames.every(x=>!x.includes('9104')&&!x.includes('9105')),
      'Multi-kit sources should use distinct human-readable ordinals: '+JSON.stringify(sourceNames));
    await page.locator('#nx-dose-review-open').click();
    await page.waitForFunction(()=>document.querySelector('#nx-dose-review-compound')?.textContent?.includes('Retatrutide'));
    const splitReview=await page.locator('#nx-dose-review-rows').innerText();
    ensure(splitReview.includes('Exact inventory sources')&&splitReview.includes('Total allocated'),
      'Multi-vial Review must disclose both source rows and exact total');
    ensure((splitReview.match(/Vial 1/g)||[]).length>=2,
      'Multi-vial Review must include both physical source entries');
    ensure(!splitReview.includes('Kit 9104')&&!splitReview.includes('Kit 9105'),'Primary multi-vial Review should not expose raw kit IDs');
    ensure(!splitReview.includes('9104')&&!splitReview.includes('9105'),'Raw kit identifiers must be hidden on review');
    await clickSave(page);
    // Exclusive save callbacks are async even in isolated fictional demo mode.
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses.length===1,null,{timeout:5000});
    const split=await stateSnapshot(page);
    ensure(split.entries.length===1,'Multi-vial save generated zero/duplicate records');
    ensure(split.entries[0].allocations?.length===2,'Multi-vial allocation lost vial identity');
    ensure(Math.abs(split.kits[0].remaining[0])<.01 &&
      Math.abs(split.kits[1].remaining[0]-2.5)<.01,'Two-source inventory math wrong');
    verified.push('actual UI multi-vial selection & one dose record');
    // C2: TWO open physical vials in ONE kit must be independently selectable
    // by exact vial ID. This must not require creating a duplicate kit.
    await seed(page,theme);
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(9200,1);
      const second={...JSON.parse(JSON.stringify(kit.vials[0])),
        id:19201,sequenceNumber:2,status:'open',remainingMg:5};
      kit.vials.push(second);kit.openedVials=2;
      state.supplies=[kit];
    });
    await openDose(page);await setDose(page,3);await page.waitForTimeout(550);
    await page.locator('#toggle-multi').click();
    ensure(await page.locator('#alloc-add-kit').count()===1,
      'Second open vial in SAME KIT not offered as exact additional source');
    await page.locator('#alloc-add-kit').click();
    const sameKitReviewButton=page.locator('#nx-dose-review-open');
    await sameKitReviewButton.click();
    const sameKitReview=await page.locator('#nx-dose-review-rows').innerText();
    ensure(sameKitReview.includes('Vial 1')&&sameKitReview.includes('Vial 2'),
      'Same-kit dual open vial Review omits an exact physical source');
    ensure(await page.locator('#save').isEnabled(),
      'Correct same-kit dual open vial allocation erroneously blocked');
    await clickSave(page);
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses.length===1,null,{timeout:5000});
    const sameKitSaved=await stateSnapshot(page);
    ensure(sameKitSaved.entries[0].allocations?.length===2,
      'Same-kit dual open source save lost distinct physical vial attribution');
    ensure(String(sameKitSaved.entries[0].allocations[0].vialId)!==
      String(sameKitSaved.entries[0].allocations[1].vialId),
      'Same-kit source rows incorrectly collapsed to one vial');
    ensure(Math.abs(sameKitSaved.kits[0].remaining[0])<0.01&&
      Math.abs(sameKitSaved.kits[0].remaining[1]-3)<0.01,
      'Same-kit two-vial exact allocation balances incorrect');
    // Exercise the actual user-facing Undo toast, not only the internal planner.
    await page.locator('#undo-btn').waitFor({state:'visible',timeout:5000});
    await page.locator('#undo-btn').click();
    await page.waitForFunction(()=>state.peptides.Retatrutide.doses.length===0,null,{timeout:5000});
    const sameKitUndone=await stateSnapshot(page);
    ensure(sameKitUndone.entries.length===0&&sameKitUndone.kits[0].remaining[0]===1&&sameKitUndone.kits[0].remaining[1]===5&&sameKitUndone.kits[0].statuses.every(s=>s==='open'),
      'Actual UI Undo must restore both original exact vial balances and remove one dose record');
    verified.push('same-kit dual open vial selection, exact two-source debit and actual UI Undo');


    // D: Recording a prepared syringe changes prepared remaining count,
    // never deducts the source vial again.
    await seed(page,theme);
    await page.evaluate(()=>{
      state.supplies=[window.__fixtureKit(9106,4)];
      state.preparedDoses=[{id:8109,compound:'Retatrutide',amountEach:2,
        unit:'mg',count:3,remainingCount:3,createdAt:'2026-10-23T11:00',
        allocations:[{kitId:9106,vialId:19106,amount:6}]}];
    });
    await openDose(page);
    ensure(await page.locator('.src-opt[data-src="8109"]').count()===1,'Prepared source selector missing');
    ensure(await page.locator('#dose').inputValue()==='2',
      'Auto-selected prepared syringe failed to prefill canonical measured amount');
    ensure(Number(await page.locator('#nx-dose-entered').inputValue())>0,
      'Auto-selected prepared syringe left visible dose entry blank');
    await page.locator('#nx-dose-review-open').click();
    await page.waitForFunction(()=>document.querySelector('#nx-dose-review-compound')?.textContent?.includes('Retatrutide'));
    const preparedReview=await page.locator('#nx-dose-review-rows').innerText();
    ensure(preparedReview.includes('Prepared dose')&&preparedReview.includes('8109')===false,'Prepared review source is unclear');
    await clickSave(page);
    const prepared=await stateSnapshot(page);
    ensure(prepared.entries.length===1 && prepared.entries[0].fromPreparedId===8109,
      'Prepared source not recorded');
    ensure(prepared.prepared[0].remainingCount===2,'Prepared batch decrement wrong');
    ensure(Math.abs(prepared.kits[0].remaining[0]-4)<.01,'Prepared administration double-deducted the vial');
    verified.push('prepared-source confirmation without second vial deduction');

    // E: Real modal handoff to "Open sealed vial" preserves everything
    // entered without actually opening/altering a physical vial.
    await seed(page,theme);
    await page.evaluate(()=>state.supplies=[window.__fixtureKit(9107,1,1)]);
    await openDose(page);
    await setDose(page,3);
    ensure(!(await page.locator('.nx-dose-optional').isVisible()),'New dose includes old observations');
    await page.locator('#site').selectOption({index:1});
    const selectedSite=await page.locator('#site').inputValue();
    await page.waitForTimeout(650);
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-source-exception').isVisible(),
      'Open sealed vial handoff must start from guided vial source stage');
    ensure(await page.locator('#alloc-open-new').count()===1,'Open sealed vial action missing');
    await page.locator('#alloc-open-new').click();
    const draft=await stateSnapshot(page);
    // A guided reconstitution draft is held only in the transient continuation,
    // not on the persistable state. Prove it via the actual return UI instead
    // of coupling regression coverage to the old storage implementation.
    ensure(draft.draft==null,'Guided reconstitution draft leaked onto persistable state');
    ensure(draft.entries.length===0 && Math.abs(draft.kits[0].remaining[0]-1)<.01 &&
      Math.abs(draft.kits[0].remaining[1]-10)<.01,'Draft handoff unexpectedly changed inventory/history');
    await page.locator('#rc-save').waitFor({state:'visible'});
    await page.locator('#x').click();
    ensure(await page.locator('.nx-dose-source-exception').isVisible(),
      'Cancel sealed vial did not resume guided source stage');
    ensure(await page.locator('#dose').inputValue()==='3'&&
      await page.locator('#site').inputValue()===selectedSite,
      'New-vial handoff lost typed draft values on return');
    ensure(await page.locator('#alloc-open-new').count()===1,'Source allocation disappeared after return');
    const restored=await stateSnapshot(page);
    ensure(JSON.stringify(restored.kits)===JSON.stringify(draft.kits)&&restored.entries.length===0,
      'Cancelled new-vial handoff unexpectedly changed stock/history');
    verified.push('new-vial handoff preserves unsaved draft with no deduction');
    await seed(page,theme);
    await page.evaluate(()=>{
      state.supplies=[window.__fixtureKit(902,9)];
      state.supplies[0].vials[0].intendedUse='Injectable';
      doseModal('Retatrutide');
    });
    ensure((await page.locator('.nx-method-option').allTextContents()).join('|')==='SubQ|IM|IV',
      'Normal Today Log Dose must show exactly three methods for a designated injectable');
    ensure(await page.locator('.nx-dose-use-summary #nx-dose-use-setup').count()===0,
      'Optional preferences must not interrupt the dose entry form');
    ensure(await page.locator('.nx-dose-more-options #nx-dose-use-setup').count()===1,
      'Optional dose preferences must remain accessible');
    await page.evaluate(()=>closeModal());
    verified.push('normal Today Log Dose designated injectable conditional methods');
    await seed(page,theme);
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(903,9);
      kit.vials[0].intendedUse='Injectable';kit.totalVials=2;
      kit.vials.push({id:'fictional-nasal-reserve',status:'open',intendedUse:'nasal-source',
        vialMg:10,remainingMg:3,sequenceNumber:2});
      state.supplies=[kit];
      doseModal('Retatrutide');
    });
    ensure((await page.locator('.nx-method-option').allTextContents()).join('|')==='SubQ|IM|IV',
      'A separate nasal-reserved vial must not hide the injectable path or add nasal methods');
    ensure(await page.locator('.nx-kit-confirm-nasal').count()===0,
      'Nasal reservation must never appear as an injection source');
    ensure((await page.evaluate(()=>state.supplies[0].vials.map(v=>v.remainingMg))).join('|')==='9|3',
      'Opening source-specific Log Dose mutated mixed physical stock');
    await page.evaluate(()=>closeModal());
    verified.push('mixed injectable and nasal-reserved vials retain injectable-only logging');

    // New physical injectable vial: routes are source-conditional, not all-form choices.
    await seed(page,theme);
    await page.evaluate(()=>{
      state.supplies=[window.__fixtureKit(901,9)];
      state.supplies[0].vials[0].intendedUse='Injectable';
      state.formulationStocks=[{id:'fictional-nasal',compound:'Retatrutide',sourceKitId:901,
        containerType:'nasal-bottle',method:'Nasal',recordedPreparation:true,
        remainingMg:1,remainingMl:2,mgPerSpray:.05,mlPerSpray:.1}];
      doseModal('Retatrutide',null,null,'vial');
    });
    const routes=await page.locator('.nx-method-option').allTextContents();
    ensure(routes.join('|')==='SubQ|IM|IV','Injectable route choices incorrect: '+routes.join('|'));
    await page.locator('[data-admin-method="IM"]').click();
    ensure(await page.locator('#nx-dose-method').inputValue()==='IM','IM route selection failed');
    await page.locator('[data-admin-method="IV"]').click();
    ensure(await page.locator('#nx-dose-method').inputValue()==='IV','IV route selection failed');
    ensure(await page.locator('#nx-dose-site-field').isHidden(),'IV must not show an injection site');
    ensure(await page.locator('#nx-iv-method-note').isVisible(),
      'IV must disclose its existing verified-source safety limitation');
    ensure(await page.locator('[data-admin-method="Nasal"]').count()===0,'Nasal route exposed on injectable source');
    ensure(await page.evaluate(()=>state.supplies[0].vials[0].remainingMg)===9,'Route selection mutated injectable stock');
    verified.push('source-conditional injectable routes and untouched nasal balance');
    await page.evaluate(()=>closeModal());

    // PR124 physical iPhone acceptance follow-up: raw powder/topical are
    // inventory-only until a separately prepared, usable physical form exists.
    await seed(page,theme);
    await page.evaluate(()=>{
      state.formulationStocks=[{id:'fixture-raw-only',compound:'Retatrutide',
        containerType:'raw-powder',method:'Unassigned',remainingMg:30}];
      doseModal('Retatrutide');
    });
    ensure(await page.locator('.nx-inventory-only-notice').isVisible(),
      'Raw powder alone incorrectly entered injectable Log Dose');
    ensure(await page.locator('.nx-method-option').count()===0,
      'Raw powder must not expose injection route controls');
    await page.locator('#nx-inventory-only-go').click();
    ensure(await page.evaluate(()=>tab==='stash'&&state._stashSub==='other'),
      'Raw-only notice must offer working Stash navigation');
    ensure(await page.evaluate(()=>state.formulationStocks[0].remainingMg)===30,
      'Opening raw-only notice mutated raw stock');
    verified.push('raw powder inventory-only gate, no phantom dose/debit and actionable Stash link');
    await seed(page,theme);
    await page.evaluate(()=>{
      state.formulationStocks=[{id:'fixture-topical-only',compound:'Retatrutide',
        containerType:'topical-container',method:'Topical',remainingMl:20}];
      doseModal('Retatrutide');
    });
    ensure(await page.locator('.nx-inventory-only-notice').isVisible(),
      'Topical inventory alone incorrectly entered injectable Log Dose');
    ensure(await page.locator('.nx-method-option').count()===0,
      'Topical inventory must not expose injection route controls');
    ensure(await page.evaluate(()=>state.formulationStocks[0].remainingMl)===20,
      'Topical-only notice changed stock');
    await page.evaluate(()=>closeModal());
    verified.push('topical inventory-only gate without fabricated application log');
    await seed(page,theme);
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(951,9);kit.vials[0].intendedUse='Injectable';
      state.supplies=[kit];state.formulationStocks=[{id:'fixture-raw-also',
        compound:'Retatrutide',containerType:'raw-powder',method:'Unassigned',remainingMg:30}];
      doseModal('Retatrutide');
    });
    ensure((await page.locator('.nx-method-option').allTextContents()).join('|')==='SubQ|IM|IV',
      'Raw stock must not hide a separately verified injectable vial');
    ensure(await page.evaluate(()=>state.formulationStocks[0].remainingMg)===30,
      'Injectable entry touched independent raw stock');
    await page.locator('#nx-dose-entered').fill('');
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('#nx-validation-message').isVisible(),
      'Missing positive amount should remain validated');
    await page.locator('#nx-dose-entered').fill('5');
    ensure(await page.locator('#nx-validation-message').count()===0,
      'Missing-amount warning persisted after valid input');
    const typeSystem=await page.evaluate(()=>{
      const summary=document.querySelector('.nx-dose-more-options>summary');
      const checkbox=document.querySelector('.nx-dose-option-check>span');
      const preference=document.querySelector('.nx-dose-pref-link');
      const heading=document.querySelector('.nx-dose-scroll>.nx-dose-section[aria-label="Administration details"]>.nx-dose-section-title');
      const fieldLabel=document.querySelector('#nx-method-label');
      const siteLabel=document.querySelector('#nx-dose-site-field .field-label');
      const input=document.querySelector('#nx-dose-entered');
      const sample=el=>{const x=getComputedStyle(el);return {family:x.fontFamily,size:x.fontSize,color:x.color,weight:x.fontWeight}};
      return {summary:sample(summary),fieldLabel:sample(fieldLabel),siteLabel:sample(siteLabel),checkbox:sample(checkbox),preference:sample(preference),heading:sample(heading),input:sample(input)};
    });
    ensure(['family','size','color','weight'].every(k=>
      typeSystem.summary[k]===typeSystem.fieldLabel[k]&&typeSystem.summary[k]===typeSystem.siteLabel[k]),
      'Additional options must match actual Administration Method and Site: '+JSON.stringify(typeSystem));
    ensure(typeSystem.checkbox.family===typeSystem.input.family &&
      typeSystem.checkbox.size==='14px' &&
      typeSystem.checkbox.color===typeSystem.input.color,
      'Checkbox labels must be 14px ordinary options: '+JSON.stringify(typeSystem));
    ensure(typeSystem.preference.family===typeSystem.input.family &&
      typeSystem.preference.size==='13px' &&
      typeSystem.preference.color!==typeSystem.heading.color,
      'Dose preferences hierarchy must be secondary: '+JSON.stringify(typeSystem));
    ensure(await page.locator('.nx-dose-review-stage').isHidden(),
      'STEP 2 REVIEW LEAK: Review visible inside Step 1');
    ensure(await page.locator('.nx-dose-scroll').isVisible(),
      'Step 1 entry should be visible before Review');
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-review-stage').isHidden() &&
      await page.locator('.nx-dose-source-exception').isVisible(),
      'Step 2 must show exact vial selection, not skip directly to Review');
    await page.locator('#nx-dose-review-open').click();
    ensure(await page.locator('.nx-dose-review-stage').isVisible(),
      'Review must appear only after completing the source selection stage');
    ensure(await page.locator('.nx-dose-scroll').isHidden(),
      'Dose fields leaked into final Review');
    ensure(await page.locator('#nx-dose-review-amount').innerText()==='5 mg',
      'Review did not reflect newly entered valid amount');
    ensure(await page.locator('#nx-dose-review-rows .nx-dose-confirm-row').count()>=3,
      'Second-step review detail rows missing');
    await page.locator('#nx-dose-review-back').click();
    ensure(await page.locator('.nx-dose-review-stage').isHidden() &&
      await page.locator('.nx-dose-source-exception').isVisible(),
      'Review Back must return to the exact-vial selection step');
    await page.locator('#nx-dose-review-back').click();
    ensure(await page.locator('.nx-dose-scroll').isVisible() &&
      await page.locator('.nx-dose-source-exception').isHidden(),
      'Second Back must return to dose details without losing the draft');
    await page.locator('#nx-dose-review-open').click();
    await page.locator('#nx-dose-review-open').click();
    const spacing=await page.evaluate(()=>{
      const hero=document.querySelector('.nx-dose-confirm-hero').getBoundingClientRect();
      const rows=document.querySelector('#nx-dose-review-rows').getBoundingClientRect();
      return Math.round(rows.top-hero.bottom);
    });
    ensure(spacing>=0&&spacing<=24,'Review amount/rows too far apart: '+spacing+'px');
    ensure(await page.evaluate(()=>state.supplies[0].vials[0].remainingMg)===9,
      'Review without Confirm mutated an injectable vial');
    await page.evaluate(()=>closeModal());
    verified.push('live validation, exact Log Dose font/colour/size parity, guided Steps 1/2/3 and no write before confirm');
    await seed(page,theme);
    await page.evaluate(()=>{
      const kit=window.__fixtureKit(952,9);
      delete kit.preparationMethod;
      delete kit.administrationMethod;
      delete kit.route;
      state.supplies=[kit];tab='stash';state._stashSub='kits';render();
    });
    ensure(await page.locator('.nx-stash-go-vial-method').count()>0,
      'Unlabelled vial must offer Identify vial form');
    await page.locator('.nx-stash-go-vial-method').first().click();
    ensure(await page.locator('.nx-stash-method-sheet').isVisible(),
      'Identify vial form did not open the actionable physical-form sheet directly');
    ensure(await page.locator('.nx-kit-secondary-open').count()===0,
      'Obsolete Open another vial action remains in this flow');
    ensure(await page.evaluate(()=>state.supplies[0].vials[0].remainingMg)===9,
      'Opening physical-form choice debited an unlabelled vial');
    await page.evaluate(()=>closeModal());
    verified.push('direct one-time unlabelled vial choice with no debit or unrelated CTA');
    // Today dropdown itself, NOT only the downstream dose form, excludes
    // stocked raw powder / topical without a separately usable physical form.
    await seed(page,theme);
    await page.evaluate(()=>{
      state.supplies=[];
      state.formulationStocks=[
        {id:'fixture-powder',compound:'AHK-Cu',containerType:'raw-powder',remainingMg:100},
        {id:'fixture-topical',compound:'SNAP-8',containerType:'topical-container',remainingMl:50},
        {id:'fixture-capsule',compound:'Retatrutide',containerType:'capsule-bottle',
          method:'Oral',remainingCount:30,mgPerCapsule:5}
      ];
      todayLogDosePicker();
    });
    const onlyOptions=await page.locator('#today-dose-compound option').allTextContents();
    ensure(!onlyOptions.includes('AHK-Cu'),
      'Today Log Dose picker lists powder-only AHK-Cu: '+onlyOptions.join('|'));
    ensure(!onlyOptions.includes('SNAP-8'),
      'Today Log Dose picker lists topical-only SNAP-8: '+onlyOptions.join('|'));
    ensure(onlyOptions.includes('Retatrutide'),
      'Usable capsules should remain loggable in Today');
    await page.locator('#today-dose-compound').selectOption({label:'Retatrutide'});
    await page.locator('#today-dose-single').click();
    ensure(await page.locator('.nx-capsule-entry #nx-capsule-count').isVisible(),
      'Today capsule selection fell through to generic injectable dose');
    ensure(await page.evaluate(()=>state.formulationStocks[0].remainingMg)===100,
      'Choosing a capsule touched raw powder inventory');
    await page.evaluate(()=>closeModal());
    verified.push('Today selector hides powder-only/topical-only; usable capsule routes to exact form');
    await seed(page,theme);
    await page.evaluate(()=>{
      state.supplies=[window.__fixtureKit(953,8)];
      state.supplies[0].name='AHK-Cu';
      state.supplies[0].vials[0].intendedUse='Injectable';
      state.formulationStocks=[{id:'raw-mixed',compound:'AHK-Cu',
        containerType:'raw-powder',remainingMg:100}];
      todayLogDosePicker();
    });
    const mixedOptions=await page.locator('#today-dose-compound option').allTextContents();
    ensure(mixedOptions.includes('AHK-Cu'),
      'Valid injectable vial should remain selectable despite unrelated raw stock');
    await page.evaluate(()=>closeModal());
    verified.push('mixed raw powder plus independently usable injectable remains discoverable');
    ensure(errors.length===0,'Browser JS errors: '+errors.join(' | '));
    results.push({width,theme,kind,status:'PASS',verified,visualEvidence});
    await context.close();
  }
}finally{await browser.close();}
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/Nexus_'+VERSION+'_LOG_DOSE_END_TO_END.json',
  JSON.stringify(results,null,2));
console.log('Log Dose browser end-to-end PASS',results.length,'configurations;',results.reduce((x,r)=>x+r.verified.length,0),'flows');
