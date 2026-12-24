"""Trusted branch only. Never execute downloaded artifact code or config."""
import hashlib, io, json, os, re, sys, urllib.request, urllib.error, urllib.parse, zipfile
from pathlib import Path
REPO = "Deidrajw/Peptide-Tracker"
BRANCH = "refs/heads/ops/nexus-preview-promotion"
WORKER = "nexus-fictional-preview"
ORIGIN = "https://nexus-fictional-preview.deidra-j-wilson.workers.dev"
ACCOUNT = "c221d7a178c04573242e39755ad8d6d1"
GH = f"https://api.github.com/repos/{REPO}"
CF = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/workers/scripts/{WORKER}"
def require(value, message):
    if not value: raise RuntimeError(message)
def digest(data): return hashlib.sha256(data).hexdigest()
def request(url, token=None, data=None, content_type=None):
    headers = {"User-Agent":"Nexus-preview-promotion","Accept":"application/json"}
    if token: headers["Authorization"] = "Bearer "+token
    if content_type: headers["Content-Type"] = content_type
    # urllib strips neither auth nor arbitrary headers on all redirects; block them.
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs): return None
    opener = urllib.request.build_opener(NoRedirect)
    return opener.open(urllib.request.Request(url, data=data, headers=headers), timeout=60)
def api(url, token, data=None, content_type="application/json"):
    with request(url,token,data,content_type if data is not None else None) as r:
        return json.load(r)
def ghzip(artifact, token):
    try:
        with request(f"{GH}/actions/artifacts/{artifact}/zip",token) as r:
            return r.read(12_000_001)
    except urllib.error.HTTPError as e:
        require(e.code in (301,302,303,307,308),"Artifact download redirect failed")
        target=e.headers.get("Location","")
        require(target.startswith("https://"),"Artifact URL not HTTPS")
        # Deliberately omit GitHub authorization to the signed storage URL.
        with request(target) as r: return r.read(12_000_001)
def unpack(data, names, maximum):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        infos=z.infolist()
        require(len(infos)==len(names) and {i.filename for i in infos}==set(names),"Unexpected ZIP entries")
        require(all(not i.is_dir() and i.file_size<=maximum and not i.flag_bits&1 for i in infos),"ZIP entry boundary")
        require(z.testzip() is None,"CRC mismatch")
        return {n:z.read(n) for n in names}
def candidate(m, outer):
    require(digest(outer)==m["outer_sha256"],"Outer artifact digest mismatch")
    inner=unpack(outer,["Nexus-qualified-worker-candidate.zip"],4_000_000)["Nexus-qualified-worker-candidate.zip"]
    require(digest(inner)==m["package_sha256"],"Candidate digest mismatch")
    parts=unpack(inner,["worker.mjs","preview-payload.mjs","wrangler.json","qualification.json"],3_000_000)
    q=json.loads(parts["qualification.json"])
    require(q["head"]==m["head"] and str(q["run"])==str(m["run"]) and str(q["attempt"])==str(m["attempt"]),"Qualification provenance mismatch")
    require(q["target_worker"]==WORKER and q["target_origin"]==ORIGIN,"Unexpected deployment target")
    require(q["demo_sha256"]==m["demo_sha256"],"Unexpected fictional payload")
    require(q["status"]=="QUALIFIED PACKAGE ONLY — NOT DEPLOYED","Unqualified package")
    require(q["files"]=={n:digest(parts[n]) for n in parts if n!="qualification.json"},"Module hash mismatch")
    config=json.loads(parts["wrangler.json"])
    require(config=={"name":WORKER,"main":"worker.mjs","compatibility_date":"2026-12-23","workers_dev":True,"preview_urls":False},"Unexpected config, routes or bindings")
    return parts
def qualify(m):
    token=os.environ["GH_TOKEN"]
    require(re.fullmatch("[a-f0-9]{40}",m["head"]) and all(isinstance(m[k],int) and m[k]>0 for k in ("run","artifact","attempt")),"Bad provenance")
    run=api(f'{GH}/actions/runs/{m["run"]}',token)
    require(run["head_sha"]==m["head"] and run["event"]=="pull_request" and run["conclusion"]=="success" and run["run_attempt"]==m["attempt"] and run["path"].split("@")[0]==".github/workflows/nexus-release-validation.yml","Run not exact successful qualification")
    require(run["head_repository"]["full_name"]==REPO,"Foreign head repository")
    art=api(f'{GH}/actions/artifacts/{m["artifact"]}',token)
    require(art["name"]=="Nexus-qualified-worker-candidate" and not art["expired"] and art["workflow_run"]["id"]==m["run"] and art["digest"]=="sha256:"+m["outer_sha256"],"Artifact provenance mismatch")
    return candidate(m,ghzip(m["artifact"],token))
def access_gate():
    # No secret is sent to preview. Existing Cloudflare Access must intercept each URL.
    for path in ("/","/index.html","/robots.txt"):
        try:
            with request(ORIGIN+path) as r: raise RuntimeError("Unauthenticated preview returned content")
        except urllib.error.HTTPError as e:
            loc=e.headers.get("Location","")
            target=urllib.parse.urlsplit(loc)
            require(e.code in (301,302,303,307,308) and target.scheme=="https" and (target.hostname or "").endswith(".cloudflareaccess.com") and not target.username and not target.password,"Access redirect absent")
    print("Unauthenticated Access redirects verified for three paths")
def cf_call(suffix, token, obj=None, multipart=None):
    data= multipart[0] if multipart else (json.dumps(obj).encode() if obj is not None else None)
    res=api(CF+suffix,token,data,multipart[1] if multipart else "application/json")
    require(res.get("success") is True,"Cloudflare rejected request")
    return res["result"]
def promote(parts, m):
    # No routes, DNS, Pages, Access, account settings, bindings, or secrets API calls.
    token=os.environ["CF_PREVIEW_TOKEN"]
    # Negative capability test: read-only account-wide Pages endpoint must reject this credential.
    try:
        with request(f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/pages/projects",token) as r:
            raise RuntimeError("Credential unexpectedly accepted account-wide Pages access")
    except urllib.error.HTTPError as e:
        require(e.code in (401,403),"Could not prove account-wide credential denial")
    print("Account-wide Pages credential denied")
    access_gate()
    settings=cf_call("/subdomain",token)
    require(settings.get("enabled") is True and settings.get("previews_enabled") is False,"Worker hostname/alias settings not isolated")
    prior=cf_call("/deployments",token)["deployments"][0]
    require(len(prior["versions"])==1 and prior["versions"][0]["percentage"]==100,"Unexpected prior deployment state")
    previous=prior["versions"][0]["version_id"]
    boundary="nexus"+os.urandom(16).hex()
    metadata={"main_module":"worker.mjs","compatibility_date":"2026-12-23","bindings":[],"annotations":{"workers/message":"Nexus qualified fictional preview "+m["head"]}}
    blocks=[]
    for name, data, mime in (("metadata",json.dumps(metadata).encode(),"application/json"),("worker.mjs",parts["worker.mjs"],"application/javascript+module"),("preview-payload.mjs",parts["preview-payload.mjs"],"application/javascript+module")):
        filename="" if name=="metadata" else f'; filename="{name}"'
        blocks.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"{filename}\r\nContent-Type: {mime}\r\n\r\n'.encode()+data+b"\r\n")
    body=b"".join(blocks)+f"--{boundary}--\r\n".encode()
    version=cf_call("/versions",token,multipart=(body,"multipart/form-data; boundary="+boundary))["id"]
    require(re.fullmatch("[a-f0-9-]{36}",version),"Invalid version ID")
    access_gate()
    latest=cf_call("/deployments",token)["deployments"][0]["versions"]
    require(latest==prior["versions"],"Preview changed concurrently; stop before deployment")
    try:
        cf_call("/deployments",token,{"strategy":"percentage","versions":[{"version_id":version,"percentage":100}]})
        active=cf_call("/deployments",token)["deployments"][0]["versions"]
        require(len(active)==1 and active[0]["version_id"]==version and active[0]["percentage"]==100,"Deployment verification failed")
        access_gate()
        settings=cf_call("/subdomain",token)
        require(settings.get("enabled") is True and settings.get("previews_enabled") is False,"Alias state changed")
    except Exception:
        # Never overwrite an independently changed deployment. Roll back only our own version.
        active=cf_call("/deployments",token)["deployments"][0]["versions"]
        if len(active)==1 and active[0]["version_id"]==version:
            cf_call("/deployments",token,{"strategy":"percentage","versions":[{"version_id":previous,"percentage":100}]})
            restored=cf_call("/deployments",token)["deployments"][0]["versions"]
            require(len(restored)==1 and restored[0]["version_id"]==previous,"Rollback not verified")
            raise RuntimeError("Post-deployment verification failed; previous preview version restored")
        raise RuntimeError("Deployment failed or changed concurrently; inspect preview before retry")
    print("Preview candidate version:",version,"prior:",previous)
if __name__=="__main__":
    require(os.environ.get("GITHUB_REPOSITORY")==REPO and os.environ.get("GITHUB_REF")==BRANCH and os.environ.get("GITHUB_EVENT_NAME")=="push","Wrong workflow context")
    m=json.loads(Path("docs/engineering/nexus-preview-promotion.json").read_text())
    parts=qualify(m)
    if m["mode"]=="qualify": print("Exact candidate verified; no Cloudflare write")
    elif m["mode"]=="deploy": promote(parts,m)
    else: raise RuntimeError("Unknown mode")
