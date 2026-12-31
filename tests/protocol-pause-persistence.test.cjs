// #177: execute the actual app handler with fictional records and a shared writer.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {create}=require("../assets/js/nexus-write-coordinator.js");
const src=n=>fs.readFileSync(path.join(__dirname,"../assets/js",n),"utf8");
const js11=src("11-nexus.js"),js01=src("01-nexus.js"),js12=src("12-nexus.js");
const handler=js11.slice(js11.indexOf("async function nexusBulkProtocolAction("),js11.indexOf("\nfunction protocolsView()"));
const classifier=js01.slice(js01.indexOf("function nexusBackedDoseStorageError("),js01.indexOf("\nfunction nexusBackedDoseFailureMessage"));
const fixture=()=>({protocols:[{id:"A",status:"active"},{id:"B",status:"in_progress"},{id:"C",status:"paused",pausedAt:"2026-12-14T07:00"},{id:"D",status:"completed"},{id:"E",status:"planned"}],peptides:{Sample:{doses:[{id:7}]}},supplies:[{id:9}],checkIns:[{date:"2026-12-15"}]});
function harness(mode="normal",shared=null){
 const base=fixture(),initial=JSON.stringify(base);
 const store=shared||{raw:initial,writes:0};
 let warnings=0,clears=0,banners=[],renders=0,release,entered;
 const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
 const lock=shared?.lock|| (async(_n,fn)=>{if(mode==="pending"){entered();await gate;}return fn()});
 const writer=create({initialSnapshot:store.raw,read:()=>store.raw,write:v=>{store.writes++;if(mode==="quota"){const e=Error("quota");e.name="QuotaExceededError";throw e;}if(mode!=="readback")store.raw=v;},lock});
 const ctx={state:JSON.parse(store.raw),_demoActive:mode==="demo",_nexusLastSavedSnapshot:store.raw,nexusWriter:()=>writer,localDatetime:()=>"2026-12-16T07:00",showSaveWarning:()=>warnings++,clearSaveWarningAfterVerifiedWrite:()=>clears++,showErrorBanner:m=>banners.push(m),renderBody:()=>renders++,console:{error:()=>{}}};
 vm.createContext(ctx);vm.runInContext(js01.slice(js01.indexOf("function nexusPlanOrdinaryTransition("),js01.indexOf("/* Transitional exclusive CAS"))+classifier+"\n"+handler,ctx);
 return {ctx,store,writer,release,started,run:(d,id=null)=>ctx.nexusBulkProtocolAction(d,id),stats:()=>({warnings,clears,banners,renders})};
}
const saved=h=>JSON.parse(h.store.raw);
const status=(h,id)=>saved(h).protocols.find(p=>p.id===id);
const unchanged=h=>{for(const k of ["peptides","supplies","checkIns"])assert.deepEqual(saved(h)[k],fixture()[k]);};
(async()=>{
 let h=harness();h.ctx.state._protocolStatusFilter="in_progress";assert.equal(await h.run("pause"),true);assert.equal(status(h,"A").status,"paused");assert.equal(status(h,"B").status,"paused");assert.equal(h.ctx.state._protocolStatusFilter,"in_progress");assert.equal(saved(h)._protocolStatusFilter,undefined);assert.equal(h.stats().clears,1);assert.equal(await h.run("resume"),true);assert.equal(status(h,"A").status,"active");assert.equal(status(h,"B").status,"in_progress");assert.equal(status(h,"C").status,"paused");assert.equal(status(h,"D").status,"completed");assert.equal(status(h,"E").status,"planned");unchanged(h);
 h=harness();h.ctx.state.protocols[0].status="in_progress";assert.equal(await h.run("pause","A"),true);assert.equal(status(h,"A").nexusBulkPausedFrom,undefined);assert.equal(status(h,"B").status,"in_progress");assert.equal(await h.run("resume","A"),true);assert.equal(status(h,"A").status,"in_progress");assert.equal(status(h,"A").pauseHistory.length,1);assert.equal(await h.run("resume","A"),false);assert.equal(h.store.writes,2);unchanged(h);
 h=harness();assert.equal(await h.run("pause"),true);assert.equal(await h.run("resume","A"),true);assert.equal(status(h,"A").nexusBulkPausedFrom,undefined);assert.equal(await h.run("pause","A"),true);assert.equal(await h.run("resume"),true);assert.equal(status(h,"A").status,"paused");assert.equal(status(h,"B").status,"in_progress");unchanged(h);
 for(const mode of ["quota","readback"]){h=harness(mode);const old=h.store.raw;assert.equal(await h.run("pause","B"),false);assert.equal(h.store.raw,old);assert.equal(h.ctx.state.protocols[1].status,"in_progress");assert.equal(h.stats().warnings,1);assert.equal(h.writer.status().blocked,true);assert.equal(h.stats().clears,0);}
 h=harness();h.store.raw=JSON.stringify({...fixture(),external:true});assert.equal(await h.run("pause"),false);assert.equal(h.store.writes,0);assert.equal(h.stats().warnings,0);assert.equal(h.writer.status().blocked,true);
 h=harness();h.ctx.state.supplies.push({id:10});assert.equal(await h.run("pause","B"),false);assert.equal(h.store.writes,0);assert.equal(h.ctx.state.supplies.length,2);
 h=harness();h.ctx.state.protocols.push({...h.ctx.state.protocols[1]});assert.equal(await h.run("pause","B"),false);assert.equal(h.store.writes,0);
 h=harness("demo");assert.equal(await h.run("pause","B"),true);assert.equal(h.ctx.state.protocols[1].status,"paused");assert.equal(h.store.writes,0);assert.equal(h.stats().clears,0);
 h=harness("pending");const first=h.run("pause","B");await h.started;assert.equal(await h.run("pause","B"),false);assert.equal(h.ctx.state.protocols[1].status,"in_progress");assert.equal(h.stats().warnings,0);h.release();assert.equal(await first,true);assert.equal(h.store.writes,1);
 let tail=Promise.resolve();const shared={raw:JSON.stringify(fixture()),writes:0,lock:(_n,fn)=>{const job=tail.then(fn);tail=job.catch(()=>{});return job;}};
 const a=harness("normal",shared),b=harness("normal",shared);assert.deepEqual(await Promise.all([a.run("pause","A"),b.run("pause","B")]),[true,false]);assert.equal(shared.writes,1);assert.equal(status(a,"B").status,"in_progress");unchanged(a);
 for(const direction of ["pause","resume"]){assert.ok(js11.includes('nexusBulkProtocolAction("'+direction+'",p.id)'));assert.ok(js12.includes('nexusBulkProtocolAction("'+direction+'",p.id)'));}
 console.log("PASS #177: bulk/filter, individual pause/resume, bulk-marker isolation, quota/readback, stale, unrelated edits, duplicate IDs, demo, pending lock, two coordinators, both UI routes");
})().catch(e=>{console.error(e);process.exitCode=1});
