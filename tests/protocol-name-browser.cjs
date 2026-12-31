const assert=require("node:assert/strict");
const {chromium,webkit}=require("playwright");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const version=require("../release/release.json").version;
const url=pathToFileURL(path.resolve("dist", "Nexus_"+version+"_FULL_DEMO.html")).href;
(async()=>{
 for(const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   for(const width of [320,390])for(const theme of ["light","dark"]){
    const page=await browser.newPage({viewport:{width,height:844}});
    try{
     const errors=[];page.on("pageerror",e=>errors.push(e.message));
     await page.goto(url);await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true&&typeof protocolBuilderModal==="function");
     await page.evaluate(t=>{document.documentElement.dataset.theme=t;},theme);
     const original=await page.evaluate(()=>JSON.stringify(state.protocols));
     // Real existing builder, with entirely fictional draft inputs and no persistent writes.
     await page.evaluate(()=>protocolBuilderModal({id:"qa-naming",name:"Original name",goal:"Research focus",status:"draft",startDate:localDate(),compounds:[{name:Object.keys(PEPTIDES)[0],route:"SubQ",unit:"mg",phases:[{type:"dose",durationWeeks:4,dose:"1"}]}],schedule:{type:"Weekly",days:[1],dosesPerDay:1,times:["08:00"]},notes:""}));
     await page.locator("#pb-next").click();
     const input=page.locator("#pb-name");assert.equal(await input.inputValue(),"Original name");
     await page.locator("#pb-name-suggest").click();
     assert.equal(await input.inputValue(),"Original name");
     await page.locator('[data-name-style="creative"]').click();
     const chosen=page.locator("#pb-name-options button").first();
     assert.equal(await chosen.textContent(),"Project Aurora");await chosen.click();
     assert.equal(await input.inputValue(),"Project Aurora");
     await input.fill("My edited name");await page.locator('[data-name-style="research"]').click();
     assert.equal(await input.inputValue(),"My edited name");
     const min=await page.locator("#pb-name-options button").first().boundingBox();assert.ok(min.height>=44);
     assert.ok(await page.evaluate(()=>{const e=document.querySelector("#pb-name-panel");return e.scrollWidth<=e.clientWidth+1;}));
     await page.locator("#pb-name-suggest").click();assert.equal(await page.locator("#pb-name-panel").isVisible(),false);
     await page.locator("#pb-prev").click();await page.locator("#pb-next").click();
     assert.equal(await input.inputValue(),"My edited name");
     await page.locator("#proto-builder-x").click();
     assert.equal(await page.evaluate(()=>JSON.stringify(state.protocols)),original);
     assert.deepEqual(errors,[]);
     console.log("PASS",name,width,theme);
    }finally{await page.close();}
   }
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
