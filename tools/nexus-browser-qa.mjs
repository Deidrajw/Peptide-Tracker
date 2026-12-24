import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Explicit allowlist. Every original comprehensive browser QA command is retained.
// Groups are workload buckets, not feature categories. Balanced using runtime
// evidence from Actions run 51471737358; retain stable artifact/job IDs.
export const SHARDS = Object.freeze({
  writer: Object.freeze(['validate-plans-hierarchy','validate-combo-picker','validate-checkin','validate-search-clear-ui','validate-trust-ui','validate-cross-tab-lock','validate-vial-safety','validate-nasal-readonly-ui','validate-nasal-live-preflight-ui']),
  inventory: Object.freeze(['validate-formulation-stock','validate-calculator-recovery-ui']),
  experience: Object.freeze(['validate-logdose-ui','validate-nasal-app-handler-browser']),
  visual: Object.freeze(['validate-protocol-design','validate-chevron-unification','validate-stash-cards','validate-release','validate-stash-actions','validate-retrospective-nasal','validate-blend-picker','validate-save-ack-ui','validate-stash-panels','audit-measurement-math','validate-nasal-exclusive-writer'])
});
export const commands = shard => {
  if (!Object.hasOwn(SHARDS, shard)) throw Error('Unknown shard: '+shard);
  return SHARDS[shard].map(x=>`tools/${x}.mjs`);
};
const sha256 = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
export function inventory(root){
  if (!fs.existsSync(root) || !fs.lstatSync(root).isDirectory()) throw Error('Missing directory: '+root);
  const ret = {};
  function walk(dir){
    for (const entry of fs.readdirSync(dir,{withFileTypes:true})){
      const full=path.join(dir,entry.name), rel=path.relative(root,full).split(path.sep).join('/');
      if (entry.isSymbolicLink()) throw Error('Unexpected symlink: '+rel);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) Object.defineProperty(ret,rel,{value:sha256(full), enumerable:true});
      else throw Error('Unexpected non-file: '+rel);
    }
  }
  walk(root); return ret;
}
function assertIdentical(a,b,label){
  for(const [name,hash] of Object.entries(a)) if(!Object.hasOwn(b,name)||b[name]!==hash) throw Error(`${label}: ${name}`);
}
function copyFile(src,dest){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);}
export function captureEvidence(before,dist,output){
  const after=inventory(dist);assertIdentical(before,after,'Source-validated artifact modified or removed');
  for(const name of Object.keys(after)) if(!Object.hasOwn(before,name)) copyFile(path.join(dist,name),path.join(output,'evidence',name));
  return Object.keys(after).filter(name=>!Object.hasOwn(before,name)).length;
}
export function executeShard(shard,dist,output,source,runner=(script)=>spawnSync(process.execPath,[script],{stdio:'inherit'})){
  const tests=commands(shard), before=inventory(dist);
  if(!Object.keys(before).some(n=>n.endsWith('_FULL_DEMO.html'))) throw Error('Missing source-validated full-app DEMO');
  fs.mkdirSync(output,{recursive:true}); if(fs.readdirSync(output).length) throw Error('Shard output must be empty');
  const results=[];
  for(const script of tests){
    const start=Date.now();let status='FAIL',detail=null;
    try { const p=runner(script); if(p.status===0&&!p.error&&!p.signal) status='PASS'; else detail=p.error?.message||p.signal||`exit ${p.status}`; } catch(e){detail=String(e.message||e);}
    results.push({script,status,durationMs:Date.now()-start,detail});
  }
  let evidenceError=null,evidenceCount=0;
  try {evidenceCount=captureEvidence(before,dist,output);} catch(e){evidenceError=String(e.message||e);}
  const report={schema:1,shard,source,results,evidenceCount,evidenceError};
  fs.writeFileSync(path.join(output,'shard-report.json'),JSON.stringify(report,null,2)+'\n');
  return {report,pass:!evidenceError&&results.every(x=>x.status==='PASS')};
}
export function collect(dist,shardsRoot,source){
  const sourceFiles=inventory(dist), merged=new Map(Object.entries(sourceFiles)), reports=[], errors=[];
  for(const shard of Object.keys(SHARDS)){
    const dir=path.join(shardsRoot,'Nexus-browser-'+shard);
    try {
      const report=JSON.parse(fs.readFileSync(path.join(dir,'shard-report.json'),'utf8'));
      if(report.schema!==1||report.shard!==shard||JSON.stringify(report.source)!==JSON.stringify(source)) throw Error('Wrong shard or source provenance');
      const expected=commands(shard);
      if(!Array.isArray(report.results)||report.results.length!==expected.length||report.results.some((x,i)=>x.script!==expected[i]||!['PASS','FAIL'].includes(x.status))) throw Error('Missing, duplicate, unexpected or malformed test result');
      reports.push(report);
      if(report.evidenceError) errors.push(shard+': '+report.evidenceError);
      if(report.results.some(x=>x.status!=='PASS')) errors.push(shard+': one or more failed tests');
      const root=path.join(dir,'evidence'), items=fs.existsSync(root)?inventory(root):{};
      if(Object.keys(items).length!==report.evidenceCount) throw Error('Evidence count mismatch');
      for(const [name,hash] of Object.entries(items)){
        if(merged.has(name)) throw Error('Evidence path collision: '+name);
        copyFile(path.join(root,name),path.join(dist,name));merged.set(name,hash);
      }
    } catch(e) {errors.push(shard+': '+String(e.message||e));}
  }
  assertIdentical(sourceFiles,inventory(dist),'Canonical source artifact changed');
  const result={schema:1,source,expectedTests:Object.values(SHARDS).flat().length,reportedTests:reports.reduce((n,x)=>n+x.results.length,0),pass:errors.length===0,reports,errors};
  fs.writeFileSync(path.join(dist,'Nexus-browser-qualification.json'),JSON.stringify(result,null,2)+'\n');
  return result;
}
function identity(){
  const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const head=process.env.NEXUS_PR_HEAD||checkout;
  if(!/^[0-9a-f]{40}$/.test(checkout)||!/^[0-9a-f]{40}$/.test(head)) throw Error('Invalid source identity');
  return {checkout,head,runId:process.env.GITHUB_RUN_ID||'local',attempt:process.env.GITHUB_RUN_ATTEMPT||'1'};
}
function main(){
  const [mode,shard]=process.argv.slice(2);
  if(mode==='plan'){console.log(JSON.stringify(SHARDS,null,2));return;}
  if(mode==='run'){const r=executeShard(shard,'dist','shard-output',identity());if(!r.pass)process.exitCode=1;return;}
  if(mode==='collect'){
    const r=collect('dist','browser-artifacts',identity());
    const summary=['## Comprehensive browser QA',`Candidate head: ${r.source.head}`,`Checked out: ${r.source.checkout}`,`Reported scripts: ${r.reportedTests}/${r.expectedTests}`,`Result: ${r.pass?'PASS':'FAIL / INCOMPLETE'}`,`Artifacts: Nexus-source-validated-candidate (early preview) and Nexus-release-artifacts (final diagnostics, not release approval).`,'','| Shard | Script count | Script runtime | Result |','|---|---:|---:|---|',...r.reports.map(x=>`| ${x.shard} | ${x.results.length} | ${(x.results.reduce((n,t)=>n+t.durationMs,0)/1000).toFixed(1)} s | ${x.evidenceError||x.results.some(t=>t.status!=='PASS')?'FAIL':'PASS'} |`),'',...r.errors.map(e=>'- '+e)].join('\n')+'\n';
    console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);if(!r.pass)process.exitCode=1;return;
  }
  throw Error('Expected plan, run <shard>, or collect');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main();
