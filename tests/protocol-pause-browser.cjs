const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.env.NEXUS_QA_URL||'http://127.0.0.1:8777/';
const demo=process.env.NEXUS_QA_DEMO;
if(new URL(url).hostname!=='127.0.0.1')throw Error('Fictional QA must use a loopback LIVE server');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.NEXUS_CHROMIUM||undefined,args:['--no-sandbox']});
const results=[];
try {
for(const width of [320,390])for(const theme of ['light','dark'])for(const kind of demo?['live','demo']:['live']){
 const ctx=await browser.newContext({viewport:{width,height:840},isMobile:true,hasTouch:true});
 const page=await ctx.newPage();page.setDefaultTimeout(8000);
 await page.goto(kind==='live'?url:'file://'+demo,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof state!=='undefined'&&document.querySelector('#app')&&!document.querySelector('#app').textContent.includes('LOADING…'));
 await page.evaluate(async theme=>{
   state=buildDemoState('weight_loss');state.profile.onboardingDone=true;
   migrateToInventoryV2();(state.supplies||[]).forEach(k=>{if(!k.isBlend){migrateKitToV2(k);ensureKitVials(k);}});
   const base={startDate:addDays(localDate(),-2),schedule:{type:'Weekly',days:[1],dosesPerDay:1,times:['08:00']},compounds:[{name:'Retatrutide',route:'SubQ',unit:'mg',phases:[{type:'dose',durationWeeks:4,dose:'1'}]}]};
   state.protocols=[{...base,id:'qa-a',name:'Fictional A',status:'in_progress'},{...base,id:'qa-b',name:'Fictional B',status:'in_progress'},{...base,id:'qa-c',name:'Fictional C',status:'paused',pausedAt:addDays(localDate(),-1)+'T08:00:00'},{...base,id:'qa-d',name:'Fictional D',status:'completed'},{...base,id:'qa-e',name:'Fictional E',status:'planned',startDate:addDays(localDate(),5)}];
   const normalized=JSON.parse(JSON.stringify(state));
   if(_demoActive)state=normalized;
   else {const w=nexusWriter(),r=w.expected();state=(await w.transaction(r===null?null:JSON.parse(r),()=>({next:normalized}))).next;_nexusLastSavedSnapshot=w.expected();}
   // The first-run welcome was already open before the synthetic fixture was installed.
   // Close it through the existing modal lifecycle; onboarding is out of scope here.
   closeModal();document.documentElement.dataset.theme=theme;tab='protocols';state._protocolStatusFilter='all';renderBody();
 },theme);
 const snapshot=()=>page.evaluate(()=>({records:JSON.parse(JSON.stringify(state)),raw:localStorage.getItem(STORE_KEY)}));
 const initial=await snapshot();
 const menu=async(id,action)=>{await page.locator('.manage-proto-btn[data-id="'+id+'"]').click();await page.locator('#mp-'+action).click();};
 const waitStatus=async(id,status)=>page.waitForFunction(([id,status])=>state.protocols.find(p=>p.id===id)?.status===status&&(_demoActive||JSON.parse(localStorage.getItem(STORE_KEY)).protocols.find(p=>p.id===id)?.status===status),[id,status]);
 const bulk=async(action,confirm=true)=>{await page.locator('#nx-'+action+'-all-protocols').click();await page.locator(confirm?'#ca-ok':'#ca-cancel').click();};
 await menu('qa-a','pause');await waitStatus('qa-a','paused');await page.locator('#mp-pause').waitFor({state:'detached'});
 await menu('qa-a','resume');await waitStatus('qa-a','in_progress');await page.locator('#mp-resume').waitFor({state:'detached'});
 await bulk('pause',false);assert.equal((await snapshot()).records.protocols[0].status,'in_progress');
 await bulk('pause');await waitStatus('qa-a','paused');await waitStatus('qa-b','paused');
 await menu('qa-a','resume');await waitStatus('qa-a','in_progress');await page.locator('#mp-resume').waitFor({state:'detached'});
 await menu('qa-a','pause');await waitStatus('qa-a','paused');await page.locator('#mp-pause').waitFor({state:'detached'});
 await bulk('resume');await waitStatus('qa-b','in_progress');
 const end=await snapshot();
 assert.equal(end.records.protocols[0].status,'paused');assert.equal(end.records.protocols[2].status,'paused');assert.equal(end.records.protocols[3].status,'completed');assert.equal(end.records.protocols[4].status,'planned');
 assert.equal(end.records.protocols[0].nexusBulkPausedFrom,undefined);assert.equal(end.records.protocols[0].pauseHistory.length,2);
 for(const k of ['peptides','customPeptides','supplies','checkIns'])assert.deepEqual(end.records[k],initial.records[k],k);
 if(kind==='demo'){assert.equal(end.raw,initial.raw);}
 else {
  assert.equal(JSON.parse(end.raw)._protocolStatusFilter,undefined);
  // Real storage write failure; no state acknowledgement; durable state unchanged.
  await page.evaluate(()=>{window.qaOriginalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===STORE_KEY)throw new DOMException('QA quota','QuotaExceededError');return window.qaOriginalSetItem.call(this,key,value);};});
  await menu('qa-b','pause');await page.locator('#nexus-storage-warning').waitFor();
  const failed=await snapshot();assert.equal(failed.raw,end.raw);assert.equal(failed.records.protocols[1].status,'in_progress');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof state!=='undefined'&&state.protocols?.some(p=>p.id==='qa-b')&&!document.querySelector('#app').textContent.includes('LOADING…'));
  await page.evaluate(()=>{closeModal();tab='protocols';state._protocolStatusFilter='all';renderBody();});
  await page.locator('.manage-proto-btn[data-id=qa-b]').click();await page.evaluate(()=>showSaveWarning());await page.locator('#mp-pause').click();await waitStatus('qa-b','paused');assert.equal(await page.locator('#nexus-storage-warning').count(),0);
 }
 results.push({width,kind,theme,result:'PASS',cases:'individual menu, bulk cancel/pause/resume, marker isolation, history, protected state'+(kind==='live'?', quota, reload and retry, warning clear':', no storage write')});console.log(JSON.stringify(results.at(-1)));
 await ctx.close();
}
}finally{await browser.close();if(process.env.NEXUS_QA_RESULTS)fs.writeFileSync(process.env.NEXUS_QA_RESULTS,JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1});
