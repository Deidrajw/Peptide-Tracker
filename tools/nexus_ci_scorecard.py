"""Read-only measurement from completed GitHub Actions run/job timestamps."""
import argparse,datetime,json,os,pathlib,re
from urllib.request import Request,urlopen

BASELINES=(51469804427,51471737358,51473468661,51474453695)
def seconds(a,b):
    d=lambda t:datetime.datetime.fromisoformat(t.replace("Z","+00:00"))
    s=(d(b)-d(a)).total_seconds()
    if s<0:raise ValueError("negative interval")
    return s
def summarize(run,jobs):
    if run["status"]!="completed" or not jobs or any(j["status"]!="completed" or not j["started_at"] or not j["completed_at"] for j in jobs):raise ValueError("Run or job incomplete")
    if len({j["id"] for j in jobs})!=len(jobs):raise ValueError("Duplicate jobs")
    if run["name"]!="Nexus build and parity QA":raise ValueError("Wrong workflow")
    if any(j.get("run_id",run["id"])!=run["id"] or j.get("run_attempt",run["run_attempt"])!=run["run_attempt"] for j in jobs):raise ValueError("Job run/attempt mismatch")
    start=min(j["started_at"] for j in jobs);end=max(j["completed_at"] for j in jobs)
    return {"run":run["id"],"head":run["head_sha"],"attempt":run["run_attempt"],"conclusion":run["conclusion"],"jobs":len(jobs),
      "elapsed_job_window_seconds":seconds(start,end),"runner_job_seconds":sum(seconds(j["started_at"],j["completed_at"]) for j in jobs),
      "queue_time_excluded":True,"url":run.get("html_url")}
def collect(repo,token,ids,get=None):
    if get is None:
        if not token or not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",repo or ""):
            return {"status":"BLOCKED","runs":[],"errors":["No scoped read credentials"]}
        def get(rel):
            with urlopen(Request("https://api.github.com/repos/"+repo+rel,headers={"Authorization":"Bearer "+token,"Accept":"application/vnd.github+json","User-Agent":"nexus-scorecard"}),timeout=12) as r:return json.load(r)
    runs=[];errors=[]
    for id in dict.fromkeys(ids):
        try:
            r=get(f"/actions/runs/{id}")
            if r["id"]!=id:raise ValueError("Run ID mismatch")
            jobs=[]
            for page in range(1,31):
                p=get(f"/actions/runs/{id}/attempts/{r['run_attempt']}/jobs?per_page=100&page={page}")
                jobs+=p["jobs"]
                if len(jobs)>=p["total_count"]:break
            if len(jobs)!=p["total_count"]:raise ValueError("Incomplete job inventory")
            runs.append(summarize(r,jobs))
        except Exception as e:errors.append({"run":id,"reason":type(e).__name__})
    baseline=next((r for r in runs if r["run"]==BASELINES[0] and r["conclusion"]=="success"),None)
    if baseline:
        for r in runs:
            if r["conclusion"]=="success" and baseline["elapsed_job_window_seconds"]>0:
                r["elapsed_reduction_vs_original_percent"]=round(100*(1-r["elapsed_job_window_seconds"]/baseline["elapsed_job_window_seconds"]),1)
    return {"status":"PARTIAL" if errors else "OBSERVED","runs":runs,"errors":errors,"scope":"Explicit completed run IDs; only compare equivalent application source and QA coverage. No billing, request-to-preview, human steps, regression frequency or release lead-time inference."}
def main():
    p=argparse.ArgumentParser();p.add_argument("--run",type=int,action="append");p.add_argument("--output",type=pathlib.Path,default=pathlib.Path("dist/Nexus-ci-scorecard.json"));a=p.parse_args()
    r=collect(os.environ.get("GITHUB_REPOSITORY"),os.environ.get("NEXUS_READ_TOKEN"),a.run or BASELINES)
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(r,indent=2)+"\n");print(json.dumps(r,indent=2))
if __name__=="__main__":main()
