"""Read-only candidate review packaging. Never deploys, approves or edits application files."""
import argparse, hashlib, html, json, os, pathlib, re, zipfile
from urllib.request import Request, urlopen

SHA = re.compile(r"^[0-9a-f]{40}$")
VERSION = re.compile(r"^v\d+\.\d+\.\d+(?:-[a-z][a-z0-9.-]*)?$")
# Current Development OS workstream epoch. Older open drafts are historical
# unless explicitly reactivated; include the current PR regardless of number.
ACTIVE_EPOCH_START = 175
DISCOVERY_PAGE_CAP = 10
def digest(b): return hashlib.sha256(b).hexdigest()
def need(ok, message):
    if not ok: raise ValueError(message)
def safe_path(p):
    return isinstance(p,str) and bool(re.fullmatch(r"[A-Za-z0-9_./-]+",p)) and not p.startswith("/") and all(x not in ("", ".", "..") for x in p.split("/"))
def module_contract(live):
    names=live.namelist()
    need(len(names)==len(set(names)) and all(safe_path(n) for n in names), "Unsafe or duplicate LIVE paths")
    need(live.testzip() is None, "LIVE CRC failure")
    index=live.read("index.html").decode()
    scripts=re.findall(r'<script src="(assets/js/[^"]+)"\s*></script>',index)
    styles=re.findall(r'<link rel="stylesheet" href="(assets/css/[^"]+)"\s*>',index)
    numbered=[f"assets/js/{i:02}-nexus.js" for i in range(1,13)]
    bridges=["assets/js/"+n+".js" for n in ("nexus-preparation-ledger","nexus-preparation-bridge","nexus-formulation-stock","nexus-prepared-dose-transaction","nexus-write-coordinator","nexus-historical-reconciliation")]
    expected=numbered[:3]+bridges+numbered[3:6]+["assets/js/nexus-compound-presentation.js"]+numbered[6:]
    need(scripts==expected, "Application script order changed; review the module contract explicitly")
    need(styles==["assets/css/"+n+".css" for n in ("nexus","nexus-disclosures","nexus-contrast","nexus-hybrid-preview")], "Application stylesheet order changed")
    icons=["assets/icons/nexus-icon-"+size+".png" for size in ("180","192","512","1024")]
    need(names==["index.html"]+styles+scripts+icons,"LIVE inventory differs from exact approved source contract")
    return {"script_order":scripts,"stylesheet_order":styles,
            "files":[{"path":n,"bytes":len(live.read(n)),"sha256":digest(live.read(n))} for n in names],
            "note":"Static load-order and file contract only; not proof of semantic isolation or clinical safety."}
def overlaps(items):
    result=[]
    for i,a in enumerate(items):
        for b in items[i+1:]:
            paths=sorted(set(a["paths"])&set(b["paths"]))
            if paths: result.append({"prs":[a["number"],b["number"]],"paths":paths})
    return result
def discover_open_workstreams(get, current):
    """Bounded read-only open-PR discovery; never silently truncate the list."""
    found={}
    seen=set()
    for page in range(1,DISCOVERY_PAGE_CAP+1):
        batch=get(f"/pulls?state=open&sort=created&direction=desc&per_page=100&page={page}")
        need(isinstance(batch,list) and len(batch)<=100,"Invalid open-PR page")
        for p in batch:
            n=p["number"]
            need(type(n) is int and n>0 and n not in seen and p["state"]=="open","Invalid or duplicated open PR")
            seen.add(n)
            if n>=ACTIVE_EPOCH_START or n==current:
                h,b=p["head"]["sha"],p["base"]["sha"]
                need(SHA.fullmatch(h) and SHA.fullmatch(b),"Invalid discovery source identity")
                found[n]=(h,b)
        if len(batch)<100:
            return found
    raise ValueError("Open PR discovery page cap exceeded")
def inspect_workstreams(get,current):
    rows=[]; errors=[]
    try:
        snapshot=discover_open_workstreams(get,current)
        if current: need(current in snapshot,"Current PR missing from open list")
    except Exception as e:
        return {"status":"PARTIAL","errors":[f"Discovery: {type(e).__name__}"],"prs":[],"overlaps":[]}
    for number,identity in sorted(snapshot.items()):
        try:
            p=get(f"/pulls/{number}")
            need(p["state"]=="open" and (p["head"]["sha"],p["base"]["sha"])==identity,"PR changed after discovery")
            need(p["changed_files"]<=3000,"GitHub file list cap exceeded")
            files=[]
            for page in range(1,32):
                batch=get(f"/pulls/{number}/files?per_page=100&page={page}")
                files+=batch
                if len(batch)<100: break
            q=get(f"/pulls/{number}")
            need(q["state"]=="open" and (q["head"]["sha"],q["base"]["sha"])==identity and len(files)==p["changed_files"]==q["changed_files"],"PR changed during inspection or file list incomplete")
            need(len({f["filename"] for f in files})==len(files),"Duplicate file list")
            paths=sorted({v for f in files for v in (f["filename"],f.get("previous_filename")) if v})
            rows.append({"number":number,"head":identity[0],"base":identity[1],"paths":paths,"draft":p["draft"]})
        except Exception as e:
            errors.append(f"PR {number}: {type(e).__name__}")
    try:
        need(discover_open_workstreams(get,current)==snapshot,"Active PR set or source changed during review")
    except Exception as e:
        errors.append(f"Recheck: {type(e).__name__}")
    return {"status":"PARTIAL" if errors else "OBSERVED","errors":errors,"prs":rows,"overlaps":overlaps(rows),"scope":"All open PRs #175 onward plus current; older drafts historical unless reactivated. File overlap is a coordination signal, not proof of a merge conflict. No branches edited."}
def workstreams(repo, token, current):
    if not token or not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",repo or ""):
        return {"status":"BLOCKED","reason":"No scoped GitHub read token/repository","prs":[],"overlaps":[]}
    def get(rel):
        with urlopen(Request("https://api.github.com/repos/"+repo+rel,headers={"Authorization":"Bearer "+token,"Accept":"application/vnd.github+json","User-Agent":"nexus-review-pack"}),timeout=12) as r:
            return json.load(r)
    return inspect_workstreams(get,current)
def pack(dist, head, checkout, run, attempt, stage, coordination):
    need(SHA.fullmatch(head) and SHA.fullmatch(checkout),"Invalid source identity")
    manifests=list(dist.glob("Nexus_*_BUILD_MANIFEST.json"))
    need(len(manifests)==1,"Need exactly one canonical build manifest")
    m=json.loads(manifests[0].read_text()); version=m["version"]
    need(VERSION.fullmatch(version) and m["source_commit"]==head,"Manifest source mismatch")
    names={"standalone_demo":f"Nexus_{version}_FULL_DEMO.html","offline_demo_zip":f"Nexus_{version}_OFFLINE_FULL_DEMO_OPEN_ME.zip","live_zip":f"Nexus_{version}_LIVE_GitHub.zip"}
    need(all(m[k]==v for k,v in names.items()),"Unexpected canonical artifact path")
    demo=(dist/names["standalone_demo"]).read_bytes()
    need(b"FICTIONAL FULL-APP DEMO" in demo and b"fictional-isolated" in demo and b"Network disabled in fictional full-app demo" in demo,"Demo isolation markers missing")
    with zipfile.ZipFile(dist/names["offline_demo_zip"]) as z:
        need(z.testzip() is None and z.namelist()==["index.html","README_OPEN_FIRST.txt"] and z.read("index.html")==demo,"Offline demo mismatch")
    with zipfile.ZipFile(dist/names["live_zip"]) as z:
        architecture=module_contract(z)
        need(z.namelist()==m["live_files"],"LIVE manifest path mismatch")
    browser="NOT TESTED"; count=0; durations={}
    if stage=="final":
        r=json.loads((dist/"Nexus-browser-qualification.json").read_text())
        need(r["source"]=={"checkout":checkout,"head":head,"runId":run,"attempt":attempt},"Browser evidence provenance mismatch")
        count=r["reportedTests"]
        durations={g["shard"]:sum(x["durationMs"] for x in g["results"]) for g in r["reports"]}
        scripts=[x for g in r["reports"] for x in g["results"]]
        browser="PASS" if r["pass"] is True and r["expectedTests"]==count==len(scripts)==24 and len({x["script"] for x in scripts})==24 and all(x["status"]=="PASS" for x in scripts) and not r["errors"] else "FAIL"
    packet={"schema":1,"stage":stage,"version":version,"head":head,"checkout":checkout,"run":run,"attempt":attempt,
            "source_package_structure":"PASS","comprehensive_browser":browser,"reported_browser_scripts":count,
            "scorecard":{"browser_script_ms_by_group":durations,"wall_clock":"MEASURE FROM ACTIONS JOB TIMESTAMPS","manual_steps":"NOT MEASURED","regression_frequency":"NOT MEASURED"},"other_workflows":"CHECK EXACT-HEAD GITHUB CI SEPARATELY","physical_iphone":"NOT TESTED","approval":"NOT GRANTED","deployed":"NO CLAIM",
            "canonical_files":{n:{"sha256":digest((dist/n).read_bytes()),"bytes":(dist/n).stat().st_size} for n in names.values()},
            "architecture":architecture,"coordination":coordination,
            "release_action":"Manual explicit approval, verify current main, all checks, device acceptance when required, then independently verify primary-host bytes. This tool cannot merge or deploy."}
    status=html.escape(browser); h=html.escape(head)
    overlap_rows="".join("<li>PR "+html.escape(str(x["prs"]))+" — "+html.escape(", ".join(x["paths"]))+"</li>" for x in coordination.get("overlaps",[]))
    review=f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nexus candidate review</title><style>body{{font:16px system-ui;margin:0 auto;padding:24px;max-width:700px;color:#172033;background:#f6f7fa}}a{{display:block;padding:14px;background:#155e75;color:white;border-radius:10px;text-decoration:none;min-height:24px}}code{{overflow-wrap:anywhere}}section{{background:white;padding:18px;border-radius:12px;margin:16px 0}}li{{overflow-wrap:anywhere;margin:8px 0}}</style><h1>Nexus candidate review</h1><p>{html.escape(version)} · {html.escape(stage)} · fictional data only</p><section><a href="index.html">Open full-app DEMO</a><p>Extract the package first and open in Safari or Chrome, not a file preview. No production data or sync. This is not the LIVE app.</p></section><section><h2>Evidence</h2><p>Candidate <code>{h}</code></p><p>Comprehensive browser: {status} ({count}/24). Source package structure: PASS.</p><p>Physical iPhone: NOT TESTED. Other workflows: check GitHub. Approval: NOT GRANTED. No deployment claimed.</p></section><section><h2>Coordination</h2><p>{html.escape(coordination["status"])} · file overlap only, not merge conflict proof.</p><ul>{overlap_rows}</ul></section><p>Use REVIEW_EVIDENCE.json for hashes, module order and source identity. Report device results against this exact candidate.</p></html>"""
    out=dist/f"Nexus-{stage}-review-pack.zip"; need(not out.exists(),"Review pack already exists")
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("START_HERE.html",review);z.writestr("index.html",demo);z.writestr("REVIEW_EVIDENCE.json",json.dumps(packet,indent=2)+"\n")
    with zipfile.ZipFile(out) as z: need(z.testzip() is None and z.read("index.html")==demo,"Review pack verification failed")
    (dist/f"Nexus-{stage}-review-evidence.json").write_text(json.dumps(packet,indent=2)+"\n")
    return packet

def main():
    p=argparse.ArgumentParser();p.add_argument("stage",choices=["early","final"]);p.add_argument("--dist",type=pathlib.Path,default=pathlib.Path("dist"));a=p.parse_args()
    import subprocess
    checkout=subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip()
    head=os.environ.get("NEXUS_PR_HEAD",checkout); run=os.environ.get("GITHUB_RUN_ID","local");attempt=os.environ.get("GITHUB_RUN_ATTEMPT","1")
    if a.stage=="early":
        coord=workstreams(os.environ.get("GITHUB_REPOSITORY"),os.environ.get("NEXUS_READ_TOKEN"),int(os.environ.get("NEXUS_PR_NUMBER") or 0))
    else:
        early=json.loads((a.dist/"Nexus-early-review-evidence.json").read_text())
        need((early["head"],early["checkout"],early["run"],early["attempt"],early["stage"])==(head,checkout,run,attempt,"early"),"Early review evidence provenance mismatch")
        coord=early["coordination"]
    r=pack(a.dist,head,checkout,run,attempt,a.stage,coord)
    summary=f"## Candidate review ({a.stage})\n- Source: `{head}`\n- Browser: {r['comprehensive_browser']} ({r['reported_browser_scripts']}/24)\n- Coordination: {coord['status']}\n- Open **Nexus-{a.stage}-review-pack.zip** in the run artifact, extract, then open START_HERE.html.\n- No merge/deployment or device approval granted.\n"
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:f.write(summary)
if __name__=="__main__":main()
