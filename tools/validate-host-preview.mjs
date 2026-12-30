import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const dist=path.resolve(process.argv[2]||'dist'), output=path.resolve(process.argv[3]||'host-smoke/Nexus-host-preview-smoke.json');
const e=JSON.parse(fs.readFileSync(path.join(dist,'Nexus-early-host-preview-evidence.json')));
const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const source={checkout,head:process.env.NEXUS_PR_HEAD||checkout,runId:process.env.GITHUB_RUN_ID||'local',attempt:process.env.GITHUB_RUN_ATTEMPT||'1'};
assert.deepEqual([e.head,e.checkout,e.run,e.attempt,e.stage],[source.head,source.checkout,source.runId,source.attempt,'early']);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nexus-host-'));
const host=path.join(tmp,'host'), offline=path.join(tmp,'offline');
for(const [zip,dir,names] of [['Nexus-early-host-preview.zip',host,['index.html','_headers','robots.txt']],['Nexus-early-review-pack.zip',offline,['START_HERE.html','index.html','REVIEW_EVIDENCE.json']]]){
  execFileSync('python3',['-c','import zipfile,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.namelist()==sys.argv[3:] and z.testzip() is None; z.extractall(sys.argv[2])',path.join(dist,zip),dir,...names]);
}
const demo=fs.readFileSync(path.join(host,'index.html')), hash=createHash('sha256').update(demo).digest('hex');
assert.equal(hash,e.demo_sha256);assert.deepEqual(demo,fs.readFileSync(path.join(offline,'index.html')));
const headers=Object.fromEntries(fs.readFileSync(path.join(host,'_headers'),'utf8').split('\n').filter(l=>l.startsWith('  ')).map(l=>{const i=l.indexOf(':');return [l.slice(2,i),l.slice(i+1).trim()];}));
assert.match(headers['Content-Security-Policy'],/connect-src 'none'/);
const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://127.0.0.1').pathname;
  if(route==='/'||route==='/index.html'){res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8'});res.end(demo);}
  else if(route==='/probe'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><title>Fictional storage probe</title>');}
  else {res.writeHead(404);res.end();}
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const origin='http://127.0.0.1:'+server.address().port;
const cases=[];let browser;
try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  for(const width of [320,390]) for(const theme of ['light','dark']){
    const context=await browser.newContext({viewport:{width,height:844},colorScheme:theme});
    const page=await context.newPage(), errors=[], external=[];
    page.on('pageerror',x=>errors.push(x.message));
    page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(origin+'/'))external.push(req.url());});
    // Block unintended outbound requests independently of headers (no side effects).
    await page.route(/https?:\/\//,route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
    try{
      await page.goto(pathToFileURL(path.join(offline,'START_HERE.html')).href);
      assert.ok(await page.getByRole('heading',{name:'Nexus candidate review'}).isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.getByRole('link',{name:'Open full-app DEMO'}).click();
      await page.waitForFunction(()=>window.__NEXUS_FULL_APP_DEMO__===true);
      await page.locator('.tabbar button[data-tab="home"]').waitFor({state:'visible'});
      await page.goto(origin+'/probe');await page.evaluate(()=>{localStorage.setItem('nexus-host-qa-sentinel','original');sessionStorage.setItem('nexus-host-qa-sentinel','original');});
      const response=await page.goto(origin+'/');
      assert.equal(response.headers()['content-security-policy'],headers['Content-Security-Policy']);
      await page.locator('.tabbar button[data-tab="home"]').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>window.__NEXUS_FULL_APP_DEMO__),true);
      assert.equal(await page.evaluate(()=>document.querySelector('meta[name="nexus-data-mode"]').content),'fictional-isolated');
      assert.ok(await page.evaluate(()=>localStorage.getItem('nexus-host-qa-sentinel')===null&&sessionStorage.getItem('nexus-host-qa-sentinel')===null));
      if(theme==='light')await page.locator('#theme-toggle').click();
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme==='light'?'light':'dark'),theme);
      await page.locator('.tabbar button[data-tab="stash"]').click();await page.locator('#body.nexus-screen-stash').waitFor({state:'visible'});
      await page.locator('.tabbar button[data-tab="home"]').click();await page.locator('#body.nexus-screen-home').waitFor({state:'visible'});
      assert.ok(await page.evaluate(()=>{localStorage.setItem('nexus-host-qa-sentinel','demo');sessionStorage.setItem('nexus-host-qa-sentinel','demo');return localStorage.getItem('nexus-host-qa-sentinel')==='demo';}));
      await page.goto(origin+'/probe');
      assert.ok(await page.evaluate(()=>localStorage.getItem('nexus-host-qa-sentinel')==='original'&&sessionStorage.getItem('nexus-host-qa-sentinel')==='original'));
      assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
      cases.push({width,theme,pass:true});
    }catch(e){cases.push({width,theme,pass:false,error:String(e.message),pageErrors:errors,externalRequests:external.length});}
    finally{await context.close();}
  }
}finally{
  if(browser)await browser.close();
  await new Promise(r=>server.close(r));fs.rmSync(tmp,{recursive:true,force:true});
}
const report={schema:1,source,demo_sha256:hash,pass:cases.length===4&&cases.every(x=>x.pass),cases};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
if(!report.pass)process.exitCode=1;
