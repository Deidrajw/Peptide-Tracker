"""Prepare a fictional-only static preview artifact; never deploys or uses credentials."""
import argparse, hashlib, json, pathlib, re, zipfile
from nexus_review_pack import SHA, VERSION, need

# Intended for a separate authenticated preview origin, NEVER the live origin.
# Local QA serves these exact headers; platform enforcement requires post-deploy verification.
HEADERS = {
    "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; frame-ancestors 'none'; worker-src 'none'; media-src 'none'",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Cache-Control": "no-store",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
}
def header_file():
    return "/*\n" + "".join("  "+k+": "+v+"\n" for k,v in HEADERS.items())
def sha(b): return hashlib.sha256(b).hexdigest()
def build(dist, stage, head, checkout, run, attempt):
    need(stage in ("early","final") and SHA.fullmatch(head) and SHA.fullmatch(checkout),"Invalid candidate identity")
    e=json.loads((dist/f"Nexus-{stage}-review-evidence.json").read_text())
    need((e["stage"],e["head"],e["checkout"],e["run"],e["attempt"])==(stage,head,checkout,run,attempt),"Mismatched review provenance")
    v=e["version"];need(VERSION.fullmatch(v),"Invalid version")
    name=f"Nexus_{v}_FULL_DEMO.html"
    demo=(dist/name).read_bytes()
    record=e["canonical_files"][name]
    need(record["sha256"]==sha(demo) and record["bytes"]==len(demo),"Canonical demo hash mismatch")
    need(all(x in demo for x in (b"FICTIONAL FULL-APP DEMO",b"fictional-isolated",b"Network disabled in fictional full-app demo",b"Object.defineProperty(window, 'localStorage'",b"Object.defineProperty(window, 'sessionStorage'")),"Isolation markers missing")
    # Reject externally loaded script or stylesheet elements, not inert strings in code.
    text=demo.decode("utf-8")
    need(not re.search(r"<script\b[^>]*\bsrc\s*=",text,re.I) and not re.search(r"<link\b[^>]*\bhref\s*=\s*['\"]https?://",text,re.I),"External active asset in demo")
    if stage=="final":
        need(e["comprehensive_browser"]=="PASS" and e["reported_browser_scripts"]==24,"Final comprehensive browser qualification required")
        r=json.loads((dist/"Nexus-browser-qualification.json").read_text())
        need(r["source"]=={"head":head,"checkout":checkout,"runId":run,"attempt":attempt} and r["pass"] is True and r["reportedTests"]==r["expectedTests"]==24 and not r["errors"],"Final browser evidence mismatch")
        smoke=json.loads((dist/"Nexus-host-preview-smoke.json").read_text())
        need(smoke["source"]==r["source"] and smoke["demo_sha256"]==sha(demo) and smoke["pass"] is True and len(smoke["cases"])==4 and {(x["width"],x["theme"]) for x in smoke["cases"]}=={(320,"light"),(320,"dark"),(390,"light"),(390,"dark")} and all(x["pass"] is True for x in smoke["cases"]),"Preview smoke evidence missing or stale")
    out=dist/f"Nexus-{stage}-host-preview.zip"
    need(not out.exists(),"Preview ZIP already exists")
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("index.html",demo);z.writestr("_headers",header_file());z.writestr("robots.txt","User-agent: *\nDisallow: /\n")
    with zipfile.ZipFile(out) as z:
        need(z.testzip() is None and z.namelist()==["index.html","_headers","robots.txt"] and z.read("index.html")==demo,"Preview ZIP verification failed")
    report={"schema":1,"stage":stage,"head":head,"checkout":checkout,"run":run,"attempt":attempt,"version":v,
      "demo_sha256":sha(demo),"zip_sha256":sha(out.read_bytes()),"host_files":["index.html","_headers","robots.txt"],
      "browser":e["comprehensive_browser"],"host_smoke":"PASS" if stage=="final" else "NOT TESTED",
      "deployment":"NOT AUTHORIZED","access":"REQUIRES SEPARATE AUTHENTICATED PREVIEW ORIGIN","physical_iphone":"NOT TESTED",
      "note":"No LIVE files, credentials, private workstream evidence or production deployment. Headers must be verified on the separately approved host."}
    (dist/f"Nexus-{stage}-host-preview-evidence.json").write_text(json.dumps(report,indent=2)+"\n")
    return report
def main():
    import os, subprocess
    p=argparse.ArgumentParser();p.add_argument("stage",choices=["early","final"]);p.add_argument("--dist",type=pathlib.Path,default=pathlib.Path("dist"));a=p.parse_args()
    checkout=subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip()
    r=build(a.dist,a.stage,os.environ.get("NEXUS_PR_HEAD",checkout),checkout,os.environ.get("GITHUB_RUN_ID","local"),os.environ.get("GITHUB_RUN_ATTEMPT","1"))
    print(json.dumps(r,indent=2))
if __name__=="__main__":main()
