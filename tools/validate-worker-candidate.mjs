import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const dir = resolve(process.argv[2]);
const manifest = JSON.parse(await readFile(resolve(dir,'qualification.json'),'utf8'));
const hash = b => createHash('sha256').update(b).digest('hex');
for (const [name,digest] of Object.entries(manifest.files)) assert.equal(hash(await readFile(resolve(dir,name))),digest);
const { default: worker } = await import(pathToFileURL(resolve(dir,'worker.mjs')));
const { qualifiedHeaders } = await import(pathToFileURL(resolve(dir,'preview-payload.mjs')));
const origin = 'https://nexus-fictional-preview.deidra-j-wilson.workers.dev';
assert.equal(manifest.target_origin,origin);
assert.deepEqual(JSON.parse(await readFile(resolve(dir,'wrangler.json'),'utf8')), {
  name:'nexus-fictional-preview',main:'worker.mjs',compatibility_date:'2026-12-23',workers_dev:true,preview_urls:false
});
const auth = {'Cf-Access-Jwt-Assertion':'synthetic-test-only'};
const req = (p='',o={}) => worker.fetch(new Request(origin+p,o));
let cases=0;
for(const path of ['/','/index.html','/robots.txt','/private']) {
  assert.equal((await req(path)).status,403);cases++;
}
for (const url of ['https://nexuspeplog.pages.dev/','https://abc-nexus-fictional-preview.deidra-j-wilson.workers.dev/','http://nexus-fictional-preview.deidra-j-wilson.workers.dev/']) {
  assert.equal((await worker.fetch(new Request(url,{headers:auth}))).status,403);cases++;
}
for (const method of ['POST','PUT','DELETE']) {assert.equal((await req('/',{method,headers:auth})).status,405);cases++;}
assert.equal((await req('/private',{headers:auth})).status,404);cases++;
for (const path of ['/','/index.html']) {
  for (const encoding of ['gzip, deflate, br','gzip;q=0','br','']) {
    const r=await req(path,{headers:{...auth,'Accept-Encoding':encoding}});
    assert.equal(r.status,200);
    const body=Buffer.from(await r.arrayBuffer());
    const gzip=r.headers.get('Content-Encoding')==='gzip';
    assert.equal(gzip,encoding==='gzip, deflate, br');
    assert.equal(hash(gzip?gunzipSync(body):body),manifest.demo_sha256);
    assert.equal(r.headers.get('X-Nexus-Preview-Source-SHA256'),manifest.demo_sha256);
    for(const [key,value] of Object.entries(qualifiedHeaders)) assert.equal(r.headers.get(key),value);
    cases++;
  }
}
assert.equal(await (await req('/robots.txt',{headers:auth})).text(),'User-agent: *\nDisallow: /\n');cases++;
for(const encoding of ['gzip','']){let r=await req('/',{method:'HEAD',headers:{...auth,'Accept-Encoding':encoding}});assert.equal(r.status,200);assert.equal(await r.text(),'');cases++;}
console.log(`PASS: ${cases} Worker route, method, encoding, exact-byte and header cases. Synthetic assertion does not test Cloudflare Access.`);
