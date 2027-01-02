const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const evidence=path.resolve('dist','quick-protocol-design-evidence');fs.mkdirSync(evidence,{recursive:true});
const version=require('../release/release.json').version;
const url=pathToFileURL(path.resolve('dist','Nexus_'+version+'_FULL_DEMO.html')).href;
const today=page=>page.locator('nav[aria-label="Primary navigation"] button[data-tab="home"]').click();
const protocols=page=>page.locator('nav[aria-label="Primary navigation"] button[data-tab="protocols"]').click();
const shortcut=page=>page.getByRole('button',{name:'Open Quick Protocol',exact:true});
const engines=process.env.NEXUS_LOCAL_CHROMIUM?[['Chromium-system',chromium]]:[['Chromium',chromium],['WebKit',webkit]];
const launchOptions=process.env.NEXUS_LOCAL_CHROMIUM?{headless:true,executablePath:process.env.NEXUS_LOCAL_CHROMIUM,args:['--no-sandbox']}:{headless:true};
async function configureShortcut(page){
 await today(page);
 const before=await page.evaluate(()=>nxQuickIds());
 assert.deepEqual(before,['calc','changes','stash','history']);
 assert.equal(await shortcut(page).count(),0);
 await page.locator('#nx-qa-customize').click();
 const choice=page.locator('.nx-qa-picker input[value="quick-protocol"]');
 assert.equal(await choice.isChecked(),false);
 await choice.click();
 assert.equal(await choice.isChecked(),false);
 assert.match(await page.locator('#nx-qa-error').textContent(),/up to four/);
 await page.locator('.nx-qa-picker input[value="history"]').uncheck();
 await choice.check();
 await page.locator('#nx-qa-save').click();
 await shortcut(page).waitFor();
 assert.deepEqual(await page.evaluate(()=>nxQuickIds()),['calc','changes','stash','quick-protocol']);
 assert.ok((await shortcut(page).boundingBox()).height>=44);
 assert.ok(await page.evaluate(()=>{const e=document.querySelector('.nx-qa-grid');return e.scrollWidth<=e.clientWidth+1;}));
 const snapshot=await page.evaluate(()=>JSON.stringify(state.quickPlans||[]));
 await shortcut(page).click();
 assert.ok(await page.locator('#nx-quick-wizard').isVisible());
 assert.equal(await page.locator('#nx-protocol-create-menu').count(),0);
 await page.locator('#nx-quick-wizard #x').click();
 assert.ok(await shortcut(page).isVisible());
 assert.equal(await page.evaluate(()=>JSON.stringify(state.quickPlans||[])),snapshot);
}
async function removeShortcut(page){
 await today(page);
 await shortcut(page).waitFor();
 await page.locator('#nx-qa-customize').click();
 await page.locator('.nx-qa-picker input[value="quick-protocol"]').uncheck();
 await page.locator('.nx-qa-picker input[value="history"]').check();
 await page.locator('#nx-qa-save').click();
 await page.waitForFunction(()=>!document.querySelector('[data-nx-quick="quick-protocol"]'));
 assert.deepEqual(await page.evaluate(()=>nxQuickIds()),['calc','changes','stash','history']);
}
async function recordOnlyViaPreferences(page,name){
 assert.equal(await page.locator("[data-quick-choice]").count(),0,"No separate record-only chooser");
 await page.locator(".nx-dose-more-options summary").click();
 await page.locator("#nx-dose-use-setup").click();
 await page.locator("#nx-use-family").selectOption("Oral");
 const unit=await page.evaluate(n=>cfg(n).unit,name);
 if(["mg","mcg","IU"].includes(unit))await page.locator("#nx-use-unit").selectOption(unit);
 await page.locator('input[name="nx-use-mode"][value="untracked"]').check();
 await page.locator("#nx-use-save").click();
 await page.locator(".nx-dose-untracked-note").waitFor();
 await page.locator('[data-admin-method="Oral"]').click();
 if(await page.locator("#nx-dose-entered").count()){
   await page.locator("#nx-dose-unit").selectOption(unit);
   await page.locator("#nx-dose-entered").fill("1");
 }else await page.locator("#dose").fill("1");
 await page.locator("#nx-dose-review-open").click();
 await page.locator("#save").click();
 await page.locator("#save").waitFor({state:"detached"});
}
(async()=>{
 for(const [name,engine] of engines){
  const browser=await engine.launch(launchOptions);
  try{for(const width of [320,390])for(const theme of ['light','dark']){
   const page=await browser.newPage({viewport:{width,height:844}});
   try{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true&&typeof nexusQuickPlanWizard==='function');
    const applyTheme=()=>page.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
    await applyTheme();
    await configureShortcut(page);
    await protocols(page);
    // Capture the settled product state, never an intermediate entrance frame.
    const capture=async stage=>{
     await page.evaluate(()=>document.fonts.ready.then(()=>true));
     await page.waitForFunction(expectSheet=>{
      const sheet=document.querySelector('.modal-bg > .modal');
      if(!expectSheet)return !sheet;
      if(!sheet)return false;
      return [sheet,sheet.parentElement].every(e=>{
       const style=getComputedStyle(e);
       return Number(style.opacity) >= .999 && !e.getAnimations().some(a=>a.pending || a.playState==='running');
      });
     },!['draft-card','active-card','today-compound'].includes(stage));
     assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme,"Screenshot theme must match filename");
     await page.screenshot({animations:'disabled',path:path.join(evidence,name+"-"+width+"-"+theme+"-"+stage+".png")});
    };
    const original=await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies]));
    assert.ok(await page.locator('#new-protocol').isVisible());
    assert.equal(await page.locator('#nx-quick-new').count(),0,'no hidden duplicate quick create button');
    assert.equal(await page.locator('.nx-quick-plans').count(),0,'no empty secondary creation section');
    const create=page.locator('#new-protocol');
    await create.click();
    assert.ok(await page.getByRole('dialog',{name:'Create a protocol'}).isVisible());
    assert.ok(await page.getByRole('button',{name:/Quick Protocol/}).isVisible());
    assert.ok(await page.getByRole('button',{name:/Full Protocol/}).isVisible());
    assert.ok(await page.evaluate(()=>{const e=document.querySelector('#nx-protocol-create-menu');return e.scrollWidth<=e.clientWidth+1;}));
    for(const id of ['#nx-quick-new','#nx-full-protocol-new'])assert.ok((await page.locator(id).boundingBox()).height>=44);
    assert.ok(await page.locator('.modal.nx-shared-form-sheet .nx-shared-sheet-header').isVisible());
    await capture('choice');
    await page.locator('#nx-protocol-create-menu #x').click();
    assert.equal(await page.locator('#nx-protocol-create-menu').count(),0);
    assert.equal(await page.evaluate(()=>state.quickPlans?.length||0),0);
    await create.click();
    await page.locator('#nx-full-protocol-new').click();
    assert.equal(await page.locator('#proto-builder-count').textContent(),'1/6');
    assert.equal(await page.locator('#nx-protocol-create-menu').count(),0);
    await capture('reference-full-builder');
    await page.locator('#proto-builder-x').click();
    assert.equal(await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies])),original);
    await today(page);
    await shortcut(page).click();
    assert.match(await page.locator('#nx-quick-wizard').textContent(),/New Quick Protocol/);
    assert.equal(await page.locator('#nx-protocol-create-menu').count(),0);
    assert.equal(await page.locator('#nx-quick-compound').inputValue(),'');
    assert.ok(await page.getByRole('dialog',{name:'New Quick Protocol'}).isVisible());
    assert.ok(await page.locator('#nx-quick-fields .field-label').first().isVisible());
    assert.ok(await page.locator('.nx-unified-footer #nx-quick-next').isVisible());
    assert.ok((await page.locator('#nx-quick-wizard #x').boundingBox()).height>=44);
    assert.equal(await page.locator('#nx-quick-fields .inp').count(),1);
    await capture('schedule');
    await page.locator('#nx-quick-next').click();
    assert.ok(await page.locator('#nx-quick-error').isVisible());
    assert.equal(await page.locator('#nx-quick-error').textContent(),'Choose a compound.');
    await capture('validation');
    const c=await page.evaluate(()=>nexusQuickPlanCatalogue()[0]);
    await page.locator('#nx-quick-compound').selectOption(c);
    assert.ok(await page.locator('#nx-quick-error').isHidden());
    await page.locator('#nx-quick-next').click();
    assert.equal(await page.locator('#nx-quick-error').textContent(),'Choose a schedule type.');
    await page.locator('input[name="nx-quick-type"][value="fixed"]').check();
    await page.locator('input[data-day="1"]').check();
    await page.locator('input[name="nx-quick-type"][value="as_needed"]').check();
    assert.equal(await page.locator('input[data-day]').count(),0);
    await page.locator('input[name="nx-quick-type"][value="flexible"]').check();
    assert.equal(await page.locator('#nx-quick-target').inputValue(),'');
    await page.locator('#nx-quick-next').click();
    assert.match(await page.locator('#nx-quick-error').textContent(),/whole-number weekly tracking target/);
    await page.locator('#nx-quick-target').fill('2');
    assert.ok(await page.locator('#nx-quick-error').isHidden());
    await capture('schedule-flexible');
    await page.locator('#nx-quick-next').click();
    assert.ok(await page.locator('#nx-quick-fields .nx-shared-review-grid').isVisible());
    await capture('review');
    await page.locator('#nx-quick-name').fill('Fictional QA draft');
    await page.locator('#nx-quick-notes').fill('isolated test');
    await page.locator('#nx-quick-back').click();assert.equal(await page.locator('#nx-quick-target').inputValue(),'2');
    await page.locator('#nx-quick-next').click();assert.equal(await page.locator('#nx-quick-name').inputValue(),'Fictional QA draft');
    assert.ok((await page.locator('#nx-quick-next').boundingBox()).height>=44);
    assert.ok(await page.evaluate(()=>{const e=document.querySelector('#nx-quick-wizard');return e.scrollWidth<=e.clientWidth+1;}));
    await page.locator('#nx-quick-next').click();
    await page.locator('.nx-quick-edit').waitFor();
    assert.equal(await page.locator('.nx-quick-plans').count(),0);
    assert.ok(await page.locator('.nx-quick-lifecycle .nx-card-status').isVisible());
    assert.ok(await page.evaluate(()=>document.querySelector('.nx-protocol-filter-row').compareDocumentPosition(document.querySelector('.nx-quick-lifecycle'))&Node.DOCUMENT_POSITION_FOLLOWING));
    await page.locator('.nx-protocol-filter[data-status="paused"]').click();
    assert.equal(await page.locator('.nx-quick-lifecycle').count(),0);
    await page.locator('.nx-protocol-filter[data-status="not_started"]').click();
    assert.equal(await page.locator('.nx-quick-lifecycle').count(),1);
    await page.locator('.nx-protocol-filter[data-status="all"]').click();
    await page.locator('.nx-quick-start-now').scrollIntoViewIfNeeded();
    const startStyle=await page.locator(".nx-quick-start-now").evaluate(e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.color,s.fontWeight,s.borderRadius,e.getBoundingClientRect().height];});
    assert.deepEqual(startStyle.slice(0,4),["rgb(198, 166, 242)","rgb(33, 23, 46)","700","12px"],"Quick Start now must use the established Full Protocol CTA styling");
    assert.ok(startStyle[4]>=48);
    await capture('draft-card');
    const record=await page.evaluate(()=>state.quickPlans[0]);
    assert.equal(record.status,'draft');assert.equal(record.weeklyTarget,2);assert.equal(record.revision,1);
    assert.equal(await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies])),original);
    await page.locator('.nx-quick-edit').first().click();assert.ok(await page.locator('#nx-quick-compound').isDisabled());
    assert.match(await page.locator('#nx-quick-wizard').textContent(),/Edit Quick Protocol/);
    await page.locator('#nx-quick-next').click();await page.locator('#nx-quick-name').fill('Do not save');await page.locator('#x').click();
    assert.equal(await page.evaluate(()=>state.quickPlans[0].name),'Fictional QA draft');
    await page.locator('.nx-quick-edit').first().click();await page.locator('#nx-quick-next').click();await page.locator('#nx-quick-name').fill('Edited draft');await page.locator('#nx-quick-next').click();
    await page.waitForFunction(()=>state.quickPlans[0].revision===2);
    assert.equal(await page.evaluate(()=>state.quickPlans[0].name),'Edited draft');
    assert.equal(await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies])),original);
    await removeShortcut(page);
    await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);await applyTheme();assert.equal(await page.evaluate(()=>state.quickPlans?.length||0),0);
    // Real user-facing reviewed lifecycle and record/correction controls.
    const lifecycle=await page.evaluate(()=>{
      const compound=nexusQuickPlanCatalogue().find(n=>["mg","mcg"].includes(cfg(n).unit)&&!state.peptides[n]&&!state.customPeptides[n]&&!state.protocols.some(p=>p.compounds?.some(c=>c.name===n)));
      const draft={id:"qp-ui-review",compoundKey:compound,type:"as_needed",status:"draft",startDate:nexusQuickLogicalDay(),endDate:null,name:"Fictional lifecycle",notes:""};
      nexusDemoQuickRemember(NexusQuickPlans.persistence.planDraftChange(state,{kind:"create-draft",draft},nexusQuickPlanCatalogue()).next);
      return {compound,stock:JSON.stringify(state.supplies)};
    });
    await protocols(page);
    const life=kind=>page.locator('.nx-quick-life-action[data-id="qp-ui-review"][data-kind="'+kind+'"]');
    const openLife=async kind=>{await page.locator('.nx-quick-manage[data-id="qp-ui-review"]').click();await life(kind).click();};
    const act=async(kind,status)=>{await openLife(kind);await page.locator("#nx-quick-life-confirm").click();await page.waitForFunction(status=>state.quickPlans.find(p=>p.id==="qp-ui-review").status===status,status);};
    await openLife("activate-draft");await page.locator("#nx-quick-life-review #x").click();
    assert.equal(await page.evaluate(()=>state.quickPlans[0].status),"draft");
    await page.locator('.nx-quick-start-now[data-id="qp-ui-review"]').click();await page.locator("#ca-cancel").click();
    assert.equal(await page.evaluate(()=>state.quickPlans[0].status),"draft");
    await page.locator('.nx-quick-start-now[data-id="qp-ui-review"]').click();await page.locator("#ca-ok").click();
    await page.locator("#ca-cancel").click();await page.waitForFunction(()=>state.quickPlans[0].status==="active");
    assert.equal(await page.locator('.nx-quick-lifecycle .logdose').count(),0);
    await page.locator(".nx-quick-lifecycle").scrollIntoViewIfNeeded();await capture("active-card");
    await today(page);await page.locator('.hv-nav[data-view="today"]').click();
    assert.equal(await page.locator('.nx-compound-card[data-quick-plan="qp-ui-review"]').count(),0);
    await page.locator('.hv-nav[data-view="active"]').click();
    assert.equal(await page.locator('.nx-compound-card[data-quick-plan="qp-ui-review"] .nx-today-compound-name').innerText(),lifecycle.compound);
    await page.locator('.nx-compound-card[data-quick-plan="qp-ui-review"]').scrollIntoViewIfNeeded();await capture("today-compound");
    await page.locator('.nx-compound-card[data-quick-plan="qp-ui-review"] .logdose').click();
    await recordOnlyViaPreferences(page,lifecycle.compound);
    await page.waitForFunction(n=>(state[PEPTIDES[n]?"peptides":"customPeptides"][n]?.doses||[]).length===1,lifecycle.compound);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.supplies)),lifecycle.stock);
    for(const view of ["today","active","completed","all"]){
      await today(page);await page.locator('.hv-nav[data-view="'+view+'"]').click();
      assert.equal(await page.evaluate(n=>[...document.querySelectorAll(".nx-compound-card .nx-today-compound-name")].filter(e=>e.textContent.trim()===n).length,lifecycle.compound),1,"One compound card per view after logging");
      assert.equal(await page.locator(".nx-quick-schedule-row").count(),0);
    }
    await protocols(page);
    const lifecycleCard=page.locator(".nx-quick-lifecycle").filter({hasText:"Fictional lifecycle"});
    await lifecycleCard.locator("summary").click();
    await lifecycleCard.locator('.nx-quick-correction[data-mode="edit"]').click();
    await page.locator("#nx-qedit-amount").fill("2");await page.locator("#nx-qedit-confirm").click();
    await page.waitForFunction(n=>state[PEPTIDES[n]?"peptides":"customPeptides"][n].doses[0].dose==="2",lifecycle.compound);
    await lifecycleCard.locator("summary").click();
    await lifecycleCard.locator('.nx-quick-correction[data-mode="undo"]').click();
    await page.locator("#nx-qedit-confirm").click();
    await page.waitForFunction(n=>state[PEPTIDES[n]?"peptides":"customPeptides"][n].doses.length===0,lifecycle.compound);
    await act("pause","paused");assert.equal(await lifecycleCard.locator(".logdose").count(),0);
    await act("resume","active");await act("end","ended");
    await page.locator(".nexus-protocol-archive > summary").click();
    await act("archive","archived");
    assert.equal(await page.evaluate(()=>JSON.stringify(state.supplies)),lifecycle.stock);
    console.log("PASS actual lifecycle, untracked record, edit and Undo",name,width,theme);
    await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);await applyTheme();
    // Ordinary guided Log Dose: a sealed same-kit backup must resume the same
    // source step on both cancellation and confirmation, with no early debit.
    if(width===390){
      const name=await page.evaluate(async()=>{
        const n=nexusQuickPlanCatalogue().find(n=>cfg(n).unit==="mg"&&!state.peptides[n]&&!state.customPeptides[n]&&!state.protocols.some(p=>p.compounds?.some(c=>c.name===n))&&!state.supplies.some(k=>k.name===n));
        const day=localDate();
        const kit={id:62001,name:n,activeKit:true,vialMg:5,bacMl:2,totalVials:2,openedVials:1,reconDate:day,vials:[{id:62002,status:"open",intendedUse:"Injectable",remainingMg:1,vialMg:5,expectedMg:5,sequenceNumber:1,reconDate:day},{id:62003,status:"sealed",vialMg:5,remainingMg:5}],_vialsBackfilled:true,_vialsSeqOrderRepaired:true,_vialsRepaired:true};
        nexusDemoQuickRemember({...state,supplies:[...state.supplies,kit]});
        const draft={id:"qp-real-linked",compoundKey:n,name:"Different protocol title",type:"as_needed",status:"draft",startDate:nexusQuickLogicalDay(),endDate:null,notes:""};
        nexusDemoQuickRemember(NexusQuickPlans.persistence.planDraftChange(state,{kind:"create-draft",draft},nexusQuickPlanCatalogue()).next);
        await nexusCommitQuickLifecycleChange({kind:"activate-draft",planId:draft.id,expectedRevision:1});
        doseModal(n,null,null,"vial");return n;
      });
      assert.equal(await page.locator("[data-quick-choice]").count(),0,"Single source opens standard logger directly");
      assert.equal(await page.locator(".nx-dose-source-exception .nx-dose-section-title").textContent(),"Vial source");
      await page.locator("#nx-dose-entered").fill("3");
      await page.locator("#nx-dose-unit").selectOption("mg");
      await page.locator("#nx-dose-entered").fill("3");
      // Legacy observations are intentionally hidden for new records; preserve
      // actual editable data rather than circumventing that approved design.
      assert.equal(await page.locator(".nx-dose-optional").isVisible(),false);
      await page.locator("#site").selectOption({index:1});
      const draftSite=await page.locator("#site").inputValue();
      const draftDate=await page.locator("#date").inputValue();
      assert.equal(await page.locator("#nx-dose-as-needed").isChecked(),false);
      await page.locator("#nx-dose-review-open").click();
      assert.match(await page.locator(".nx-dose-title").innerText(),/Select vials/);
      const stock=()=>page.evaluate(()=>state.supplies.find(k=>k.id===62001).vials.map(v=>[v.status,v.remainingMg??null]));
      await page.locator("#alloc-open-new").click();await page.locator("#x").click();
      assert.match(await page.locator(".nx-dose-title").innerText(),/Select vials/);
      assert.deepEqual(await stock(),[["open",1],["sealed",5]]);
      await page.locator(".alloc-draw").first().click();await capture("linked-confirm-draw");await page.locator("#draw-confirm").click();
      assert.match(await page.locator(".nx-dose-title").innerText(),/Select vials/);
      assert.deepEqual(await stock(),[["open",1],["sealed",5]]);
      await page.locator("#alloc-open-new").click();await capture("linked-reconstitution");await page.locator("#rc-confirm-form").check();await page.locator("#rc-save").click();
      await page.locator(".nx-dose-title").filter({hasText:"Select vials"}).waitFor();
      assert.equal(await page.locator("#alloc-rows .alloc-mg-input").count(),2);
      assert.deepEqual(await stock(),[["open",1],["open",5]]);
      await capture("linked-select-vials");
      await page.locator("#nx-dose-review-back").click();
      assert.match(await page.locator(".nx-dose-title").innerText(),/Dose details/);
      assert.equal(await page.locator("#nx-dose-entered").inputValue(),"3");
      assert.equal(await page.locator("#nx-dose-unit").inputValue(),"mg");
      assert.equal(await page.locator("#site").inputValue(),draftSite);
      assert.equal(await page.locator("#date").inputValue(),draftDate);
      assert.equal(await page.locator("#nx-dose-as-needed").isChecked(),false);
      assert.equal(await page.locator(".nx-dose-optional").isVisible(),false);
      await page.locator("#nx-dose-review-open").click();
      assert.equal(await page.locator("#alloc-rows .alloc-mg-input").count(),2);
      await page.locator(".alloc-draw").last().click();await page.locator("#draw-confirm").click();
      assert.match(await page.locator(".nx-dose-title").innerText(),/Select vials/);
      assert.deepEqual(await stock(),[["open",1],["open",5]]);
      await page.locator("#nx-dose-review-open").click();
      await capture("linked-final-review");
      await page.locator("#save").click();
      await page.waitForFunction(n=>(state[PEPTIDES[n]?"peptides":"customPeptides"][n]?.doses||[]).length===1,name);
      assert.equal((await stock())[0][1],0);assert.equal((await stock())[1][1],3);
      assert.equal(await page.evaluate(n=>(state[PEPTIDES[n]?"peptides":"customPeptides"][n].doses[0].quickPlanId),name),"qp-real-linked");
      if(await page.locator(".nx-reaction-invite").count())await page.locator("#nx-reaction-later").click();
      await page.locator("#undo-btn").click();
      await page.waitForFunction(n=>(state[PEPTIDES[n]?"peptides":"customPeptides"][n]?.doses||[]).length===0,name);
      assert.deepEqual(await stock(),[["open",1],["open",5]]);
      await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);await applyTheme();
    }
    // Dedicated exact-source UI acceptance fixture: no production data.
    if(width===390&&theme==="light"){
      const source=await page.evaluate(async()=>{
        const names=nexusQuickPlanCatalogue().filter(n=>cfg(n).unit==="mg"&&!state.peptides[n]&&!state.customPeptides[n]&&!state.protocols.some(p=>p.compounds?.some(c=>c.name===n)));
        const [a,b]=names,day=nexusQuickLogicalDay();
        if(!a||!b)throw Error("Two independent fictional mass-unit compounds required");
        for(const [id,name] of [["qp-src-a",a],["qp-src-b",b]]){
          const draft={id,compoundKey:name,type:"as_needed",status:"draft",startDate:day,endDate:null,name:id,notes:""};
          nexusDemoQuickRemember(NexusQuickPlans.persistence.planDraftChange(state,{kind:"create-draft",draft},nexusQuickPlanCatalogue()).next);
          await nexusCommitQuickLifecycleChange({kind:"activate-draft",planId:id,expectedRevision:1});
        }
        const physical={id:61001,name:a,activeKit:true,preparationMethod:"Injectable",vials:[{id:61002,status:"open",remainingMg:4,vialMg:4},{id:61003,status:"open",remainingMg:4,vialMg:4}]};
        const blend={id:61004,name:b,activeKit:true,preparationMethod:"Injectable",vials:[{id:61005,status:"open",remainingMg:4,vialMg:4,reconDate:day,sequenceNumber:1,legacyUsedMg:0}],isBlend:true,composition:[{compound:"Fictional ingredient 1",mg:2},{compound:"Fictional ingredient 2",mg:2}],vialMg:4,totalVials:1,emptyVials:0,reconDate:day,doseLog:[],_vialsBackfilled:true,_vialsSeqOrderRepaired:true,_vialsRepaired:true};
        const capsule={id:"qa-capsule",compound:a,containerType:"capsule-bottle",method:"Oral",remainingCount:5,mgPerCapsule:1,transactions:[]};
        const nasal={id:"qa-nasal",compound:a,containerType:"nasal-bottle",method:"Nasal",remainingMg:4,remainingMl:2,mgPerSpray:.1,mlPerSpray:.05,transactions:[]};
        nexusDemoQuickRemember({...state,supplies:[...state.supplies,physical,blend],formulationStocks:[...(state.formulationStocks||[]),capsule,nasal]});renderBody();
        return {a,b};
      });
      await protocols(page);
      const card=id=>page.locator(".nx-quick-lifecycle").filter({hasText:id});
      const choose=async(id,choice)=>{await today(page);await page.locator('.hv-nav[data-view="active"]').click();await page.locator('.nx-compound-card[data-quick-plan="'+id+'"] .logdose').click();if(choice!=="blend-physical")await page.locator('[data-quick-choice="'+choice+'"]').click();};
      const route=async()=>{await page.locator("#nx-quick-record-method").selectOption("SubQ");await page.locator("#nx-quick-record-site").selectOption("Abdomen — mid-left");};
      const save=async()=>{await page.locator("#nx-quick-record-review").click();await page.locator("#nx-quick-record-summary").waitFor();await page.locator("#nx-quick-record-confirm").click();await page.locator("#nx-quick-record").waitFor({state:"detached"});};
      const correct=async(id,mode,change)=>{await protocols(page);await card(id).locator("summary").click();await card(id).locator('.nx-quick-correction[data-mode="'+mode+'"]').click();if(change)await change();await page.locator("#nx-qedit-confirm").click();await page.locator("#nx-quick-correction").waitFor({state:"detached"});};
      const physical=()=>page.evaluate(()=>state.supplies.find(k=>k.id===61001).vials.map(v=>v.remainingMg));
      const blendLog=()=>page.evaluate(()=>state.supplies.find(k=>k.id===61004).doseLog.length);
      await choose("qp-src-a","physical");
      assert.equal(await page.locator(".nx-dose-source-exception .nx-dose-section-title").textContent(),"Which vial did you use?");
      await page.locator("#nx-dose-unit").selectOption("mg");await page.locator("#nx-dose-entered").fill("2");await page.locator("#site").selectOption({index:1});
      await page.locator("#nx-dose-review-open").click();await page.locator(".kit-opt").first().click();
      await page.locator("#toggle-multi").click();await page.locator(".alloc-mg-input").first().fill("1");
      await page.locator("#alloc-add-kit").click();await page.locator("#nx-dose-review-open").click();await page.locator("#save").click();
      await page.waitForFunction(()=>state.supplies.find(k=>k.id===61001).vials.every(v=>v.remainingMg===3));assert.deepEqual(await physical(),[3,3]);
      await correct("qp-src-a","undo");assert.deepEqual(await physical(),[4,4]);
      await choose("qp-src-a","combo");await page.locator("#nx-quick-combo-select input").check();await page.locator("#nx-quick-combo-next").click();await route();await page.locator("#nx-quick-group").selectOption("separate_injection");
      await page.locator("#nx-qsrc-0-0").fill("1");await page.locator("#nx-qsrc-1-0").fill("1");await save();assert.deepEqual(await physical(),[3,4]);assert.equal(await blendLog(),1);
      await correct("qp-src-a","edit",async()=>{await page.locator("#nx-qedit-0-0").fill("2");await page.locator("#nx-qedit-1-0").fill("2");});
      assert.deepEqual(await physical(),[2,4]);assert.equal(await blendLog(),1);
      await correct("qp-src-b","undo");assert.deepEqual(await physical(),[4,4]);assert.equal(await blendLog(),0);
      await choose("qp-src-b","blend-physical");await route();await page.locator("#nx-qsrc-0-0").fill("1");await save();assert.equal(await blendLog(),1);
      await correct("qp-src-b","edit",async()=>{await page.locator("#nx-qedit-0-0").fill("2");});
      assert.equal(await blendLog(),1);await correct("qp-src-b","undo");assert.equal(await blendLog(),0);
      for(const form of ["capsule","nasal"]){
        const prefix=form==="capsule"?"capsule":"spray";
        await choose("qp-src-a",form);
        await page.locator("#nx-"+prefix+"-count").fill("1");await page.locator("#nx-"+prefix+"-review").click();await page.locator("#nx-"+prefix+"-save").click();await page.locator("#nx-"+prefix+"-save").waitFor({state:"detached"});
        const stock=()=>page.evaluate(form=>{const x=state.formulationStocks.find(c=>c.id==="qa-"+form);return form==="capsule"?x.remainingCount:x.remainingMg;},form);
        assert.equal(await stock(),form==="capsule"?4:3.9);
        await correct("qp-src-a","edit",async()=>{await page.locator("#nx-qedit-amount").fill("2");});
        assert.equal(await stock(),form==="capsule"?3:3.8);
        await correct("qp-src-a","undo");assert.equal(await stock(),form==="capsule"?5:4);
        assert.deepEqual(await physical(),[4,4]);
      }
      assert.equal(await page.evaluate(({a,b})=>[a,b].every(n=>(state[PEPTIDES[n]?"peptides":"customPeptides"][n]?.doses||[]).length===0),source),true);
      console.log("PASS actual split vial, mixed source combination, whole blend and formulation capture/correction UI",name,width,theme);
      await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);await applyTheme();
    }
    // Full-app fictional fixture; no live user data. Exercise
    // the actual bundled intent contract and actual writer functions.
    if(width===390&&theme==='light'){
      const result=await page.evaluate(async()=>{
        const name=Object.keys(PEPTIDES).find(n=>cfg(n).unit==="mg"),day=nexusQuickLogicalDay();
        state.peptides={};state.customPeptides={};state.protocols=[];
        state.quickPlans=[{id:'qp-browser-fictional',revision:1,status:'active',compoundKey:name,type:'flexible',weeklyTarget:2,startDate:day,endDate:null}];
        state.supplies=[{id:101,name,activeKit:true,preparationMethod:'Injectable',vials:[{id:102,status:'open',remainingMg:4,vialMg:4}]}];
        const intent={planId:'qp-browser-fictional',expectedRevision:1};
        const log={id:501,date:localDatetime(),dose:'1',trackingMode:'untracked'};
        const before=JSON.stringify(state);
        const rejected=await nexusCommitUntrackedDose(name,log,false);
        const unchanged=JSON.stringify(state)===before;
        const untracked=await nexusCommitUntrackedDose(name,log,false,intent);
        const backed=await nexusCommitBackedPhysicalDose({name,builtin:true,dose:{...log,id:502,trackingMode:'backed',method:'SubQ'},method:'SubQ',steps:[{kitId:101,vialId:102,mg:1}],nativeUnit:'mg',expectedMassMg:1},intent);
        const data=state.peptides[name];
        const projection=NexusQuickPlans.tracking.projectDay(state,{day,asOf:day},nexusQuickPlanCatalogue());
        const result={rejected,unchanged,untracked,backed:backed?.dose?.quickPlanId,remaining:state.supplies[0].vials[0].remainingMg,status:data?.status,progress:projection.tracking[0].progress.count,nextDue:nextDueDate(data),demo:_demoActive};
        const correction=(id,operation,patch={})=>({name,builtin:true,doseId:id,operation,nativeUnit:'mg',patch});
        const original=id=>({...intent,expectedDose:state.peptides[name].doses.find(d=>d.id===id)});
        const edited=await nexusCommitBackedDoseChange(correction(502,'edit',{dose:'2'}),original(502));
        result.edited=edited?.dose?.quickPlanId;result.editedStock=state.supplies[0].vials[0].remainingMg;
        result.backedUndo=!!await nexusCommitBackedDoseChange(correction(502,'undo'),original(502));
        result.untrackedEdit=!!await nexusCommitQuickUntrackedDoseChange(correction(501,'edit',{dose:'2'}),original(501));
        result.untrackedUndo=!!await nexusCommitQuickUntrackedDoseChange(correction(501,'undo'),original(501));
        result.finalStock=state.supplies[0].vials[0].remainingMg;
        result.finalProgress=NexusQuickPlans.tracking.projectDay(state,{day,asOf:day},nexusQuickPlanCatalogue()).tracking[0].progress.count;
        return result;
      });
      assert.deepEqual(result,{rejected:false,unchanged:true,untracked:true,backed:'qp-browser-fictional',remaining:3,status:'log_only',progress:2,nextDue:null,demo:true,edited:'qp-browser-fictional',editedStock:2,backedUndo:true,untrackedEdit:true,untrackedUndo:true,finalStock:4,finalProgress:0});
      console.log('PASS full-app DEMO explicit Quick Protocol writer fixture',name);
    }
    await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);await applyTheme();
    const sample=await page.evaluate(async()=>{
      const names=nexusQuickPlanCatalogue().filter(n=>["mg","mcg"].includes(cfg(n).unit)&&!state.peptides[n]&&!state.customPeptides[n]&&!state.protocols.some(p=>p.compounds?.some(c=>c.name===n)));
      const day=localDate(),compound=names[0],fixed=names[1],prn=names[2];
      const snapshot=JSON.stringify([state.protocols,state.supplies,state.dailyLogs]);
      for(const [id,name,type,details] of [["qp-reader-flex",compound,"flexible",{weeklyTarget:2}],["qp-reader-fixed",fixed,"fixed",{weekdays:[new Date(day+"T12:00").getDay()]}],["qp-reader-prn",prn,"as_needed",{}]]){
        const draft={id,compoundKey:name,type,status:"draft",startDate:day,endDate:null,name:id,notes:"",...details};
        nexusDemoQuickRemember(NexusQuickPlans.persistence.planDraftChange(state,{kind:"create-draft",draft},nexusQuickPlanCatalogue()).next);
        await nexusCommitQuickLifecycleChange({kind:"activate-draft",planId:id,expectedRevision:1});
      }
      const recorded=await nexusCommitUntrackedDose(compound,{id:"reader-dose",date:localDatetime(),dose:"1",trackingMode:"untracked"},false,{planId:"qp-reader-flex",expectedRevision:2});
      if(!recorded)throw Error("Fictional record rejected");
      return {day,compound,fixed,prn,snapshot,actual:JSON.stringify([state.protocols,state.supplies,state.dailyLogs])};
    });
    assert.equal(sample.snapshot,sample.actual);
    await protocols(page);
    await page.locator('.nx-quick-lifecycle').first().waitFor();
    assert.equal(await page.locator('.nx-quick-lifecycle').count(),3);
    await page.locator('.nx-quick-lifecycle').filter({hasText:'qp-reader-flex'}).locator('summary').click();
    assert.match(await page.locator('.nx-quick-lifecycle').filter({hasText:'qp-reader-flex'}).innerText(),/1 recorded/);
    await today(page);
    await page.locator('.hv-nav[data-view="today"]').click();
    assert.equal(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-prn"]').count(),0);
    assert.match(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-fixed"]').innerText(),/Planned day · no time assigned/);
    await page.locator('.hv-nav[data-view="active"]').click();
    assert.match(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-flex"]').innerText(),/1 \/ 2 recorded this week/);
    assert.match(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-prn"]').innerText(),/As needed · no schedule/);
    await page.locator('.hv-nav[data-view="completed"]').click();
    assert.equal(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-prn"]').count(),0);
    assert.equal(await page.locator('.nx-compound-card[data-quick-plan="qp-reader-flex"]').count(),1);
    await page.locator('nav[aria-label="Primary navigation"] button[data-tab="calendar"]').click();
    const dayCell=page.locator('.cal-day[data-date="'+sample.day+'"]');await dayCell.click();
    const panel=page.locator('#cal-day-detail');
    assert.match(await panel.innerText(),/Quick Protocol · qp-reader-flex/);
    assert.equal(await panel.locator('.nx-cal-history-row').filter({hasText:'qp-reader-flex'}).count(),1);
    await panel.locator('[data-category="scheduled"]').click();
    assert.match(await panel.innerText(),/Quick Protocol · qp-reader-fixed · Planned day/);
    assert.doesNotMatch(await panel.innerText(),/qp-reader-prn/);
    await page.evaluate(async()=>{await nexusCommitQuickLifecycleChange({kind:"pause",planId:"qp-reader-fixed",expectedRevision:2});renderBody();});
    await panel.locator('[data-category="scheduled"]').click();
    assert.doesNotMatch(await panel.innerText(),/qp-reader-fixed/);
    await panel.locator('#nx-open-day-logs').click();
    assert.match(await page.locator('.nx-journal').innerText(),/Quick Protocol · qp-reader-flex/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    await protocols(page);
    await page.evaluate(async()=>{await nexusCommitQuickLifecycleChange({kind:"end",planId:"qp-reader-flex",expectedRevision:2});await nexusCommitQuickLifecycleChange({kind:"archive",planId:"qp-reader-flex",expectedRevision:3});renderBody();});
    const archive=page.locator('.nexus-protocol-archive');await archive.locator('summary').first().click();
    assert.match(await archive.innerText(),/qp-reader-flex/);

    // Fictional exact prepared record with an active Quick plan; real review,
    // confirm and grouped Undo controls (not automatic attribution).
    const prepared=await page.evaluate(()=>{
      const p=state.quickPlans.find(p=>p.id==="qp-reader-prn"),unit=cfg(p.compoundKey).unit;
      if(!["mg","mcg"].includes(unit))throw Error("Fixture needs a mass unit");
      const amount=unit==="mcg"?1000:1,kit={id:987654321,name:p.compoundKey,activeKit:true,preparationMethod:"Injectable",vials:[{id:987654322,status:"open",remainingMg:3,vialMg:4}]};
      const pd={id:987654323,count:1,remainingCount:1,status:"prepared",createdAt:localDatetime(),components:[{compoundName:p.compoundKey,amount,unit,allocations:[{kitId:kit.id,vialId:kit.vials[0].id,amount}]}]};
      nexusDemoQuickRemember({...state,supplies:[...state.supplies,kit],preparedDoses:[...(state.preparedDoses||[]),pd]});
      const stock=JSON.stringify(state.supplies);administerSyringeModal(pd);return {id:pd.id,stock};
    });
    const review=page.locator("#nx-quick-prepared-review"),confirm=review.locator("#nx-quick-prepared-confirm");
    await review.waitFor();assert.ok(await confirm.isDisabled());
    await review.locator(".nx-quick-prepared-member").check();
    await review.locator("#nx-quick-prepared-method").selectOption("SubQ");
    await review.locator("#nx-quick-prepared-site").selectOption("Abdomen — mid-right");
    assert.ok(await confirm.isEnabled());assert.ok((await confirm.boundingBox()).height>=44);
    assert.ok(await review.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await capture("prepared-review");
    await confirm.click();
    await page.waitForFunction(id=>state.preparedDoses.find(p=>p.id===id).remainingCount===0,prepared.id);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.supplies)),prepared.stock);
    await protocols(page);
    const preparedCard=page.locator(".nx-quick-lifecycle").filter({hasText:"qp-reader-prn"});
    await preparedCard.locator("summary").click();
    await preparedCard.locator(".nx-quick-prepared-undo").click();
    await page.locator("#ca-cancel").click();
    assert.equal(await page.evaluate(id=>state.preparedDoses.find(p=>p.id===id).remainingCount,prepared.id),0);
    await preparedCard.locator(".nx-quick-prepared-undo").click();
    await page.locator("#ca-ok").click();
    await page.waitForFunction(id=>state.preparedDoses.find(p=>p.id===id).remainingCount===1,prepared.id);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.supplies)),prepared.stock);
    assert.equal(await page.evaluate(()=>state.nexusQuickPreparedSessions.at(-1).kind),"undo");
    console.log("PASS actual prepared syringe review and grouped Undo",name,width,theme);
    assert.deepEqual(errors,[]);console.log('PASS actual Quick Protocol read projection',name,width,theme);
    assert.deepEqual(errors,[]);console.log('PASS',name,width,theme);
   }finally{await page.close();}
  }}finally{await browser.close();}
 }
 for(const [name,engine] of engines)await runLive(engine,name);
})().catch(e=>{console.error(e);process.exitCode=1});

// Real application writer, never the public host. Full candidate source served on an
// ephemeral loopback server; each browser context uses only a fictional fresh state.
async function runLive(engine,name){
 const http=require('node:http'),fs=require('node:fs'),vm=require('node:vm');
 const root=process.cwd(),js=fs.readFileSync(path.join(root,'assets/js/03-nexus.js'),'utf8');
 const a=js.indexOf('function defaultState()'),b=js.indexOf('// Keeps every dose',a);
 assert.ok(a>=0&&b>a);
 const sandbox={};vm.createContext(sandbox);vm.runInContext(js.slice(a,b),sandbox);
 const seed=JSON.parse(JSON.stringify(sandbox.defaultState()));seed.profile.onboardingDone=true;
 seed.profile.name='Fictional QA';seed.settings.remindersEnabled=false;
 const key='peptide-tracker-html-v1';
 const server=http.createServer((req,res)=>{
  const relative=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
  const file=path.resolve(root,relative);
  if(file!==path.join(root,'index.html')&&!file.startsWith(path.join(root,'assets')+path.sep)){res.writeHead(404);return res.end();}
  try{const data=fs.readFileSync(file);const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'})[ext]||'application/octet-stream');res.end(data);}
  catch{res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port+'/';
 const browser=await engine.launch(launchOptions);
 const protectedState=s=>{const copy={...s};delete copy.quickPlans;return copy;};
 try{for(const width of [320,390])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:844}});
  try{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
   await page.addInitScript(({key,seed,origin})=>{
    if(location.href.startsWith(origin)&&!sessionStorage.getItem('qp-test-seeded')){
     localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('qp-test-seeded','yes');
    }
   },{key,seed,origin});
   const ready=async()=>{
    await page.waitForFunction(()=>typeof nexusQuickPlanWizard==='function'&&typeof state==='object'&&state.profile.onboardingDone&&document.querySelector('#app')&&!document.querySelector('#app').textContent.includes('LOADING…')&&!nexusWriter().status().inFlight&&nexusWriter().expected()===localStorage.getItem(STORE_KEY));
    await page.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
    await page.locator('nav[aria-label="Primary navigation"] button[data-tab="protocols"]').click();
   };
   const durable=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(STORE_KEY)));
   await page.goto(origin);await ready();
   assert.equal(await page.evaluate(()=>_demoActive),false);
   const beforePrefs=await durable();
   await configureShortcut(page);
   const afterPrefs=await durable();
   const stripPrefs=s=>{const copy=structuredClone(s);for(const k of Object.keys(copy))if(k.startsWith("_"))delete copy[k];delete copy.settings.nxQuickAccess;return copy;};
   assert.deepEqual(stripPrefs(afterPrefs),stripPrefs(beforePrefs));
   assert.deepEqual(afterPrefs.settings.nxQuickAccess,["calc","changes","stash","quick-protocol"]);
   await page.reload();await ready();
   await today(page);await shortcut(page).waitFor();
   await protocols(page);
   for(const type of ['fixed','flexible','as_needed']){
    const before=await durable();
    if(type==="fixed"){await today(page);await shortcut(page).click();}
    else {await page.locator('#new-protocol').click();await page.locator('#nx-quick-new').click();}
    const compound=await page.evaluate(()=>nexusQuickPlanCatalogue()[0]);
    await page.locator('#nx-quick-compound').selectOption(compound);
    await page.locator('input[name="nx-quick-type"][value="'+type+'"]').check();
    if(type==='fixed')await page.locator('input[data-day="1"]').check();
    if(type==='flexible')await page.locator('#nx-quick-target').fill('2');
    await page.locator('#nx-quick-next').click();
    await page.locator('#nx-quick-name').fill('Fictional '+type);
    await page.locator('#nx-quick-next').click();
    await page.waitForFunction(n=>state.quickPlans?.length===n,(before.quickPlans||[]).length+1);
    const after=await durable(),record=after.quickPlans.at(-1);
    assert.equal(record.status,'draft');assert.equal(record.type,type);assert.equal(record.revision,1);
    assert.deepEqual(protectedState(after),protectedState(before));
   }
   await page.reload();await ready();
   assert.equal((await durable()).quickPlans.length,3);
   await page.locator('.nx-quick-edit').first().click();await page.locator('#nx-quick-next').click();
   await page.locator('#nx-quick-name').fill('Edited verified draft');
   const before=await durable();
   await page.locator('#nx-quick-next').click();await page.waitForFunction(()=>state.quickPlans[0].revision===2);
   const after=await durable();assert.equal(after.quickPlans[0].name,'Edited verified draft');
   assert.deepEqual(protectedState(after),protectedState(before));
   await removeShortcut(page);
   await page.reload();await ready();
   assert.deepEqual((await durable()).settings.nxQuickAccess,["calc","changes","stash","history"]);
   // Actual manual restore review UI, only fictional loopback state. Reject
   // old backups that would remove verified drafts; then restore exact drafts.
   const restoreBefore=await page.evaluate(()=>localStorage.getItem(STORE_KEY));
   const recoveryCount=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith(STORE_KEY+"-before-manual-restore-")).length);
   const recoveryBefore=await recoveryCount();
   const selectBackup=async removeDrafts=>{
     await page.evaluate(remove=>{
       const incoming=JSON.parse(localStorage.getItem(STORE_KEY));
       if(remove)delete incoming.quickPlans;else incoming.profile.protocolNotes="Fictional restored note";
       importData({target:{files:[new File([JSON.stringify(incoming)],"fictional-backup.json",{type:"application/json"})],value:""}});
     },removeDrafts);
     await page.locator("#nx-restore-word").waitFor();
     await page.locator("#nx-restore-word").fill("RESTORE");
   };
   await selectBackup(true);
   let dialog=page.waitForEvent("dialog");const blocked=page.locator("#nx-import-confirm").click();
   let notice=await dialog;assert.match(notice.message(),/remove or change/);await notice.accept();await blocked;
   assert.equal(await page.evaluate(()=>localStorage.getItem(STORE_KEY)),restoreBefore);
   assert.equal(await recoveryCount(),recoveryBefore);
   await page.locator("#nx-import-cancel").click();
   await selectBackup(false);
   dialog=page.waitForEvent("dialog");const accepted=page.locator("#nx-import-confirm").click();
   notice=await dialog;assert.match(notice.message(),/Backup restored/);await notice.accept();await accepted;
   assert.equal(await recoveryCount(),recoveryBefore+1);
   const restored=await durable();assert.deepEqual(restored.quickPlans,JSON.parse(restoreBefore).quickPlans);
   assert.equal(restored.profile.protocolNotes,"Fictional restored note");
   await ready();
   // Simulate another same-origin tab updating a shared key while the draft form is open.
   await page.locator('.nx-quick-edit').first().click();await page.locator('#nx-quick-next').click();
   await page.locator('#nx-quick-name').fill('Stale form must not overwrite');
   const external=await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem(STORE_KEY));s.profile.protocolNotes='Fictional external update';const raw=JSON.stringify(s);localStorage.setItem(STORE_KEY,raw);return raw;});
   await page.locator('#nx-quick-next').click();await page.locator('#nx-quick-error').waitFor();
   assert.match(await page.locator('#nx-quick-error').textContent(),/changed|reload|blocked/i);
   assert.equal(await page.evaluate(()=>localStorage.getItem(STORE_KEY)),external);
   assert.equal(await page.evaluate(()=>state.quickPlans[0].revision),2);
   await page.reload();await ready();
   const first=(await durable()).quickPlans[0],inventory=JSON.stringify((await durable()).supplies);
   await page.locator('.nx-quick-manage[data-id="'+first.id+'"]').click();
   await page.locator('.nx-quick-life-action[data-kind="activate-draft"][data-id="'+first.id+'"]').click();
   await page.locator("#nx-quick-life-confirm").click();
   await page.waitForFunction(id=>state.quickPlans.find(p=>p.id===id).status==="active",first.id);
   await page.reload();await ready();
   assert.equal((await durable()).quickPlans.find(p=>p.id===first.id).status,"active");
   await today(page);await page.locator('.hv-nav[data-view="active"]').click();await page.locator('.nx-compound-card[data-quick-plan="'+first.id+'"] .logdose').click();
   await recordOnlyViaPreferences(page,first.compoundKey);
   await page.reload();await ready();
   const actual=(await durable()),history=(actual.peptides[first.compoundKey]||actual.customPeptides[first.compoundKey]).doses;
   assert.equal(history.length,1);assert.equal(history[0].quickPlanId,first.id);
   assert.equal(JSON.stringify(actual.supplies),inventory);
   await protocols(page);const card=page.locator(".nx-quick-lifecycle").filter({hasText:first.name});await card.locator("summary").click();await card.locator('.nx-quick-correction[data-mode="undo"]').click();
   await page.locator("#nx-qedit-confirm").click();await page.locator("#nx-quick-correction").waitFor({state:"detached"});await page.reload();await ready();
   const afterUndo=await durable();assert.equal((afterUndo.peptides[first.compoundKey]||afterUndo.customPeptides[first.compoundKey]).doses.length,0);
   assert.equal(JSON.stringify(afterUndo.supplies),inventory);
   console.log("PASS LIVE actual lifecycle and history reload/Undo",name,width,theme);
   assert.deepEqual(errors,[]);
   console.log('PASS LIVE',name,width,theme,'all three draft types, durable reload/edit, stale rejection, all other state unchanged');
  }finally{await page.close();}
 }}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
}

