import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const uiPath=p=>p==='index.html'||p.startsWith('assets/');
const meaningful=s=>typeof s==='string'&&s.trim().length>=12&&!/^(tbd|n\/a|none|placeholder|not applicable)\b/i.test(s.trim());
const strings=v=>Array.isArray(v)&&v.length>0&&v.every(meaningful);
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const approval=s=>typeof s==='string'&&/^https:\/\/github\.com\/Deidrajw\/Peptide-Tracker\/(issues|pull)\/\d+(#[\w-]+)?$/i.test(s);
function check({paths,digest,pr,draft,proof,proofChanged}){
 if(!paths.length)return [];
 const errors=[];
 if(!proof||typeof proof!=='object'||Array.isArray(proof))return ['Missing design evidence JSON for this PR'];
 if(!proofChanged)errors.push('Evidence must be added or updated in this PR');
 if(proof.pr!==pr)errors.push('Evidence PR number mismatch');
 if(!hex(proof.uiDiffSha256)||proof.uiDiffSha256!==digest)errors.push('Evidence UI diff digest is missing or stale');
 if(!Array.isArray(proof.paths))return [...errors,'Missing changed-path classifications'];
 const byPath=new Map();let visual=false;
 for(const p of proof.paths){
  if(!p||typeof p.path!=='string'){errors.push('Invalid path entry');continue;}
  if(byPath.has(p.path))errors.push('Duplicate path '+p.path);
  byPath.set(p.path,p);
  if(!meaningful(p.reason))errors.push('Specific classification reason required: '+p.path);
  if(p.classification==='visual'){
   visual=true;
   if(!strings(p.screens)||!strings(p.reuse))errors.push('Affected screens and existing component references required: '+p.path);
   if(!['reuse','new'].includes(p.pattern))errors.push('Choose reuse or new visual pattern: '+p.path);
   if(p.pattern==='new'&&!approval(p.approval))errors.push('New visual pattern requires linked owner approval: '+p.path);
  }else if(p.classification!=='nonvisual')errors.push('Invalid classification: '+p.path);
 }
 for(const p of paths)if(!byPath.has(p))errors.push('Unclassified changed path '+p);
 for(const p of byPath.keys())if(!paths.includes(p))errors.push('Stale/extra path '+p);
 const r=proof.review;
 if(!r||!['pending','complete'].includes(r.status))errors.push('Explicit review status required');
 else if(r.status==='pending'&&!draft)errors.push('Design review must be complete before ready for review');
 else if(r.status==='complete'){
  if(!meaningful(r.comparison))errors.push('Actual reference comparison or nonvisual impact review required');
  if(visual){
   if(!meaningful(r.accessibility))errors.push('Accessibility and layout findings required');
   const expected=new Set(['320/light','320/dark','390/light','390/dark']);
   if(!Array.isArray(r.matrix))errors.push('Four visual matrix evidence entries required');
   else for(const row of r.matrix){
    const k=row?.width+'/'+row?.theme;
    if(!expected.delete(k)||!meaningful(row?.evidence))errors.push('Invalid, duplicate or missing capture evidence '+k);
   }
   if(expected.size)errors.push('Missing visual matrix cases '+[...expected].join(', '));
  }
 }
 return errors;
}
function git(...args){return execFileSync('git',args,{maxBuffer:64*1024*1024});}
function run(){
 const argv=process.argv.slice(2),arg=(k)=>argv[argv.indexOf(k)+1];
 const base=argv.includes('--base')?arg('--base'):process.env.NEXUS_DS2_BASE;
 if(!base||!/^[a-f0-9]{40}$/.test(base))throw Error('Exact PR base SHA required');
 git('cat-file','-e',base+'^{commit}');
 const changed=git('diff','--no-renames','--name-only','-z',base,'HEAD').toString().split('\0').filter(Boolean);
 const paths=changed.filter(uiPath).sort();
 const digest=createHash('sha256').update(paths.length?git('diff','--no-ext-diff','--no-renames','--no-color','--binary',base,'HEAD','--',...paths):Buffer.alloc(0)).digest('hex');
 if(argv.includes('--print-digest')){console.log(JSON.stringify({paths,uiDiffSha256:digest},null,2));return;}
 const pr=Number(process.env.NEXUS_DS2_PR);
 const draft=process.env.NEXUS_DS2_DRAFT==='true';
 if(!Number.isSafeInteger(pr)||pr<1||!['true','false'].includes(process.env.NEXUS_DS2_DRAFT))throw Error('Exact PR number and draft state required');
 if(!paths.length){console.log('DS2 evidence not applicable: no UI-capable changes');return;}
 const proofPath='docs/design/reviews/pr-'+pr+'.json';
 const proof=fs.existsSync(proofPath)?JSON.parse(fs.readFileSync(proofPath,'utf8')):null;
 const errors=check({paths,digest,pr,draft,proof,proofChanged:changed.includes(proofPath)});
 if(errors.length){for(const e of errors)console.error('DS2 FAIL: '+e);process.exitCode=1;}
 else console.log('DS2 evidence structure and freshness PASS; actual design review remains required; status='+proof.review.status);
}
function test(){
 const paths=['assets/js/11-nexus.js'];const digest='a'.repeat(64);
 const entry={path:paths[0],classification:'visual',reason:'New draft wizard alignment',screens:['Protocol draft wizard'],reuse:['Shared sheet and builder controls'],pattern:'reuse'};
 const proof={pr:42,uiDiffSha256:digest,paths:[entry],review:{status:'pending'}};
 const opts={paths,digest,pr:42,draft:true,proof,proofChanged:true};
 const complete={status:'complete',comparison:'Compared actual reference layout',accessibility:'Reviewed labels and tap targets',matrix:[320,390].flatMap(width=>['light','dark'].map(theme=>({width,theme,evidence:'Example capture ref '+width+' '+theme})))};
 const cases=[
 ['docs-only exempt',{...opts,paths:[],proof:null},true],
 ['draft mapped pending',opts,true],
 ['missing proof',{...opts,proof:null},false],
 ['wrong PR',{...opts,proof:{...proof,pr:43}},false],
 ['stale digest',{...opts,digest:'b'.repeat(64)},false],
 ['evidence not changed',{...opts,proofChanged:false},false],
 ['unclassified paths',{...opts,paths:[...paths,'assets/css/nexus.css']},false],
 ['stale extra path',{...opts,proof:{...proof,paths:[entry,{...entry,path:'assets/css/old.css'}]}},false],
 ['duplicate path',{...opts,proof:{...proof,paths:[entry,entry]}},false],
 ['no component mapping',{...opts,proof:{...proof,paths:[{...entry,reuse:[]}]}},false],
 ['new pattern without approval',{...opts,proof:{...proof,paths:[{...entry,pattern:'new'}]}},false],
 ['new pattern linked approval',{...opts,proof:{...proof,paths:[{...entry,pattern:'new',approval:'https://github.com/Deidrajw/Peptide-Tracker/issues/179#issuecomment-1'}]}},true],
 ['pending ready blocked',{...opts,draft:false},false],
 ['complete ready',{...opts,draft:false,proof:{...proof,review:complete}},true],
 ['missing visual case',{...opts,draft:false,proof:{...proof,review:{...complete,matrix:complete.matrix.slice(1)}}},false],
 ['duplicate visual case',{...opts,draft:false,proof:{...proof,review:{...complete,matrix:[...complete.matrix,complete.matrix[0]]}}},false],
 ['nonvisual review',{...opts,draft:false,proof:{...proof,paths:[{path:paths[0],classification:'nonvisual',reason:'Pure persistence writer changes'}],review:{status:'complete',comparison:'Reviewed no presentation changes'}}},true],
 ['missing nonvisual reason',{...opts,proof:{...proof,paths:[{path:paths[0],classification:'nonvisual',reason:''}]}},false]
 ];
 for(const [name,o,pass] of cases){assert.equal(check(o).length===0,pass,name);console.log('PASS '+name);}
 console.log('DS2 gate tests '+cases.length+'/'+cases.length+' PASS');
}
if(process.argv.includes('--self-test'))test();else run();
