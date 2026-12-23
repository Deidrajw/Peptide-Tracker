const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const version=require('../release/release.json').version;
const url=pathToFileURL(path.resolve('dist','Nexus_'+version+'_FULL_DEMO.html')).href;
(async()=>{
 for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{for(const width of [320,390])for(const theme of ['light','dark']){
   const page=await browser.newPage({viewport:{width,height:844}});
   try{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true&&typeof nexusQuickPlanWizard==='function');
    await page.evaluate(t=>{document.documentElement.dataset.theme=t;tab='protocols';renderBody();},theme);
    const original=await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies]));
    assert.ok(await page.locator('#new-protocol').isVisible());
    await page.locator('#nx-quick-new').click();
    assert.equal(await page.locator('#nx-quick-compound').inputValue(),'');
    await page.locator('#nx-quick-next').click();
    assert.ok(await page.locator('#nx-quick-error').isVisible());
    const c=await page.evaluate(()=>nexusQuickPlanCatalogue()[0]);
    await page.locator('#nx-quick-compound').selectOption(c);
    await page.locator('input[name="nx-quick-type"][value="fixed"]').check();
    await page.locator('input[data-day="1"]').check();
    await page.locator('input[name="nx-quick-type"][value="as_needed"]').check();
    assert.equal(await page.locator('input[data-day]').count(),0);
    await page.locator('input[name="nx-quick-type"][value="flexible"]').check();
    assert.equal(await page.locator('#nx-quick-target').inputValue(),'');
    await page.locator('#nx-quick-target').fill('2');
    await page.locator('#nx-quick-next').click();
    await page.locator('#nx-quick-name').fill('Fictional QA draft');
    await page.locator('#nx-quick-notes').fill('isolated test');
    await page.locator('#nx-quick-back').click();assert.equal(await page.locator('#nx-quick-target').inputValue(),'2');
    await page.locator('#nx-quick-next').click();assert.equal(await page.locator('#nx-quick-name').inputValue(),'Fictional QA draft');
    assert.ok((await page.locator('#nx-quick-next').boundingBox()).height>=44);
    assert.ok(await page.evaluate(()=>{const e=document.querySelector('#nx-quick-wizard');return e.scrollWidth<=e.clientWidth+1;}));
    await page.locator('#nx-quick-next').click();
    await page.locator('.nx-quick-edit').waitFor();
    const record=await page.evaluate(()=>state.quickPlans[0]);
    assert.equal(record.status,'draft');assert.equal(record.weeklyTarget,2);assert.equal(record.revision,1);
    assert.equal(await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies])),original);
    await page.locator('.nx-quick-edit').first().click();assert.ok(await page.locator('#nx-quick-compound').isDisabled());
    await page.locator('#nx-quick-next').click();await page.locator('#nx-quick-name').fill('Do not save');await page.locator('#x').click();
    assert.equal(await page.evaluate(()=>state.quickPlans[0].name),'Fictional QA draft');
    await page.locator('.nx-quick-edit').first().click();await page.locator('#nx-quick-next').click();await page.locator('#nx-quick-name').fill('Edited draft');await page.locator('#nx-quick-next').click();
    await page.waitForFunction(()=>state.quickPlans[0].revision===2);
    assert.equal(await page.evaluate(()=>state.quickPlans[0].name),'Edited draft');
    assert.equal(await page.evaluate(()=>JSON.stringify([state.protocols,state.peptides,state.customPeptides,state.supplies])),original);
    await page.reload();await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);assert.equal(await page.evaluate(()=>state.quickPlans?.length||0),0);
    assert.deepEqual(errors,[]);console.log('PASS',name,width,theme);
   }finally{await page.close();}
  }}finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
