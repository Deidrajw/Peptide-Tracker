"""Credential-free packaging of the final, qualified fictional host bundle.

Never deploys. Cloudflare Access is the primary authentication boundary; the
assertion-presence check below is supplemental and not independent JWT validation.
"""
import argparse, base64, gzip, hashlib, json, os, pathlib, re, subprocess, zipfile
from nexus_host_preview import HEADERS, header_file, sha
from nexus_review_pack import SHA, VERSION, need

HOST = "nexus-fictional-preview.deidra-j-wilson.workers.dev"
WORKER = "nexus-fictional-preview"
ROBOTS = b"User-agent: *\nDisallow: /\n"
ADAPTER = """import { gzip64, qualifiedHeaders, robots, sourceHash } from './preview-payload.mjs';
const allowedHostname = 'nexus-fictional-preview.deidra-j-wilson.workers.dev';
// Decode once per isolate; avoid a per-request byte-map callback.
const bytes = typeof Uint8Array.fromBase64 === 'function' ? Uint8Array.fromBase64(gzip64) : (() => {
  const decoded = atob(gzip64), out = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) out[i] = decoded.charCodeAt(i);
  return out;
})();
export default { async fetch(request) {
  const url = new URL(request.url);
  const headers = new Headers(qualifiedHeaders);
  const respond = (body, status=200, extra={}) => new Response(request.method==='HEAD'?null:body,{status,headers,...extra});
  // Access must be on for all traffic. No other hosts, aliases or routes.
  // Header presence alone is NOT proof of JWT authenticity.
  if (url.protocol !== 'https:' || url.hostname !== allowedHostname || url.port || !request.headers.get('Cf-Access-Jwt-Assertion')) return respond('Forbidden',403);
  if (!['GET','HEAD'].includes(request.method)) return respond('Method not allowed',405);
  if (url.pathname === '/robots.txt') { headers.set('Content-Type','text/plain;charset=UTF-8'); return respond(robots); }
  if (!['/','/index.html'].includes(url.pathname)) return respond('Not found',404);
  headers.set('Content-Type','text/html;charset=UTF-8');
  headers.set('X-Nexus-Preview-Source-SHA256',sourceHash);
  headers.set('Vary','Accept-Encoding');
  // Return precompressed data without per-request decompression when accepted.
  const gzipAccepted = (request.headers.get('Accept-Encoding') || '').split(',').some(part => {
    const [name,...params] = part.trim().toLowerCase().split(';');
    return name.trim()==='gzip' && !params.some(p => /^q\\s*=\\s*0(?:\\.0*)?\\s*$/.test(p.trim()));
  });
  if (gzipAccepted) {
    headers.set('Content-Encoding','gzip');
    return respond(bytes,200,{encodeBody:'manual'});
  }
  if (request.method==='HEAD') return respond(null);
  return respond(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')));
}};
"""
def build(dist, head, checkout, run, attempt):
    need(SHA.fullmatch(head) and SHA.fullmatch(checkout) and re.fullmatch(r"\d+",run) and re.fullmatch(r"\d+",attempt),"Invalid exact candidate identity")
    e=json.loads((dist/"Nexus-final-host-preview-evidence.json").read_text())
    need((e["stage"],e["head"],e["checkout"],e["run"],e["attempt"])==("final",head,checkout,run,attempt),"Stale or early host evidence")
    need(e["browser"]=="PASS" and e["host_smoke"]=="PASS","Missing qualification")
    need(VERSION.fullmatch(e["version"]),"Invalid version")
    host_zip=dist/"Nexus-final-host-preview.zip"
    need(sha(host_zip.read_bytes())==e["zip_sha256"],"Host ZIP hash mismatch")
    with zipfile.ZipFile(host_zip) as z:
        need(z.namelist()==["index.html","_headers","robots.txt"] and z.testzip() is None,"Unexpected or corrupt hosted entries")
        demo=z.read("index.html")
        need(z.read("_headers")==header_file().encode() and z.read("robots.txt")==ROBOTS,"Header/robots mismatch")
    need(sha(demo)==e["demo_sha256"],"Demo digest mismatch")
    need(all(x in demo for x in (b"FICTIONAL FULL-APP DEMO",b"fictional-isolated",b"Network disabled in fictional full-app demo",b"Object.defineProperty(window, 'localStorage'",b"Object.defineProperty(window, 'sessionStorage'")),"Fictional isolation markers missing")
    canonical=dist/f"Nexus_{e['version']}_FULL_DEMO.html"
    need(canonical.read_bytes()==demo,"Canonical full demo mismatch")
    gz=gzip.compress(demo,compresslevel=9,mtime=0)
    need(len(gz)<2_500_000,"Compressed payload too large for conservative free-tier budget")
    b64=base64.b64encode(gz).decode()
    payload="export const gzip64 = [\n"+",\n".join(json.dumps(b64[i:i+1024]) for i in range(0,len(b64),1024))+"\n].join('');\n"
    payload+="export const qualifiedHeaders = "+json.dumps(HEADERS,sort_keys=True)+";\n"
    payload+="export const robots = "+json.dumps(ROBOTS.decode())+";\n"
    payload+="export const sourceHash = "+json.dumps(sha(demo))+";\n"
    # Fixed worker name, no environment overrides or production domain, no routes/bindings.
    config={"name":WORKER,"main":"worker.mjs","compatibility_date":"2026-12-23","workers_dev":True,"preview_urls":False}
    files={"worker.mjs":ADAPTER.encode(),"preview-payload.mjs":payload.encode(),"wrangler.json":(json.dumps(config,indent=2)+"\n").encode()}
    manifest={"schema":1,"head":head,"checkout":checkout,"run":run,"attempt":attempt,"version":e["version"],"target_worker":WORKER,"target_origin":"https://"+HOST,"source_host_zip_sha256":e["zip_sha256"],"demo_sha256":sha(demo),"compressed_html_bytes":len(gz),"files":{n:sha(b) for n,b in files.items()},"status":"QUALIFIED PACKAGE ONLY — NOT DEPLOYED","access":"REQUIRES VERIFIED ALL-TRAFFIC ACCESS; ALIASES DISABLED; NO PRODUCTION CREDENTIALS"}
    files["qualification.json"]=(json.dumps(manifest,indent=2)+"\n").encode()
    out=dist/"Nexus-qualified-worker-candidate.zip"
    need(not out.exists(),"Candidate already exists")
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        for n,b in files.items():
            info=zipfile.ZipInfo(n,date_time=(1980,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,b)
    with zipfile.ZipFile(out) as z:
        need(z.testzip() is None and z.namelist()==list(files) and all(z.read(n)==b for n,b in files.items()),"Worker archive verification failed")
    return manifest
def main():
    p=argparse.ArgumentParser();p.add_argument("--dist",type=pathlib.Path,default=pathlib.Path("dist"));a=p.parse_args()
    checkout=subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip()
    print(json.dumps(build(a.dist,os.environ.get("NEXUS_PR_HEAD",checkout),checkout,os.environ["GITHUB_RUN_ID"],os.environ["GITHUB_RUN_ATTEMPT"]),indent=2))
if __name__=="__main__":main()
