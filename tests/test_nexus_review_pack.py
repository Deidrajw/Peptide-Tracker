import io,json,pathlib,sys,tempfile,unittest,zipfile
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/"tools"))
from nexus_review_pack import *
class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup);self.d=pathlib.Path(self.temp.name)
        self.head="a"*40;self.checkout="b"*40; self.v="v1.0.0"
        self.names={"standalone_demo":f"Nexus_{self.v}_FULL_DEMO.html","offline_demo_zip":f"Nexus_{self.v}_OFFLINE_FULL_DEMO_OPEN_ME.zip","live_zip":f"Nexus_{self.v}_LIVE_GitHub.zip"}
        self.demo=b"FICTIONAL FULL-APP DEMO fictional-isolated Network disabled in fictional full-app demo"
        (self.d/self.names["standalone_demo"]).write_bytes(self.demo)
        with zipfile.ZipFile(self.d/self.names["offline_demo_zip"],"w") as z:z.writestr("index.html",self.demo);z.writestr("README_OPEN_FIRST.txt","open")
        numbered=[f"assets/js/{i:02}-nexus.js" for i in range(1,13)]
        bridges=["assets/js/"+n+".js" for n in ("nexus-preparation-ledger","nexus-preparation-bridge","nexus-formulation-stock","nexus-prepared-dose-transaction","nexus-write-coordinator","nexus-historical-reconciliation")]
        self.scripts=numbered[:3]+bridges+numbered[3:6]+["assets/js/nexus-compound-presentation.js"]+numbered[6:]
        self.styles=["assets/css/"+n+".css" for n in ("nexus","nexus-disclosures","nexus-contrast","nexus-hybrid-preview")]
        self.icons=["assets/icons/nexus-icon-"+n+".png" for n in ("180","192","512","1024")]
        self.live()
        self.manifest={"version":self.v,"source_commit":self.head,"live_files":["index.html"]+self.styles+self.scripts+self.icons,**self.names}
        self.mp=self.d/f"Nexus_{self.v}_BUILD_MANIFEST.json"; self.mp.write_text(json.dumps(self.manifest))
        self.qa={"source":{"head":self.head,"checkout":self.checkout,"runId":"1","attempt":"1"},"pass":True,"expectedTests":24,"reportedTests":24,"errors":[],"reports":[{"shard":"writer","results":[{"script":str(i),"status":"PASS","durationMs":10} for i in range(24)]}]}
        self.qp=self.d/"Nexus-browser-qualification.json";self.qp.write_text(json.dumps(self.qa))
    def live(self,order=None,extra=None,missing=None):
        with zipfile.ZipFile(self.d/self.names["live_zip"],"w") as z:
            z.writestr("index.html","".join(f'<script src="{n}"></script>' for n in (order or self.scripts))+"".join(f'<link rel="stylesheet" href="{n}">' for n in self.styles))
            for n in self.styles+self.scripts+self.icons:
                if n!=missing:z.writestr(n,"test")
            if extra:z.writestr(extra,"bad")
    def runpack(self,stage="early"):return pack(self.d,self.head,self.checkout,"1","1",stage,{"status":"BLOCKED","overlaps":[]})
    def test_early_is_not_qualified(self):
        r=self.runpack();self.assertEqual(r["comprehensive_browser"],"NOT TESTED");self.assertEqual(r["approval"],"NOT GRANTED")
    def test_final_pass(self):
        r=self.runpack("final");self.assertEqual(r["comprehensive_browser"],"PASS")
        with zipfile.ZipFile(self.d/"Nexus-final-review-pack.zip") as z:self.assertEqual(z.read("index.html"),self.demo);self.assertNotIn(self.names["live_zip"],z.namelist())
    def test_wrong_head(self):
        self.manifest["source_commit"]="c"*40;self.mp.write_text(json.dumps(self.manifest))
        with self.assertRaises(ValueError):self.runpack()
    def test_wrong_attempt(self):
        self.qa["source"]["attempt"]="2";self.qp.write_text(json.dumps(self.qa))
        with self.assertRaises(ValueError):self.runpack("final")
    def test_duplicate_test_fails(self):
        self.qa["reports"][0]["results"][1]["script"]="0";self.qp.write_text(json.dumps(self.qa));self.assertEqual(self.runpack("final")["comprehensive_browser"],"FAIL")
    def test_failed_test_fails(self):
        self.qa["reports"][0]["results"][0]["status"]="FAIL";self.qp.write_text(json.dumps(self.qa));self.assertEqual(self.runpack("final")["comprehensive_browser"],"FAIL")
    def test_module_order(self):
        self.live(list(reversed(self.scripts)))
        with self.assertRaises(ValueError):self.runpack()
    def test_traversal(self):
        self.live(extra="../bad")
        with self.assertRaises(ValueError):self.runpack()
    def test_extra_safe_path_rejected_even_if_manifest_matches(self):
        self.live(extra="private.txt")
        self.manifest["live_files"].append("private.txt");self.mp.write_text(json.dumps(self.manifest))
        with self.assertRaises(ValueError):self.runpack()
    def test_missing_icon_rejected_even_if_manifest_matches(self):
        self.live(missing=self.icons[0])
        self.manifest["live_files"].remove(self.icons[0]);self.mp.write_text(json.dumps(self.manifest))
        with self.assertRaises(ValueError):self.runpack()
    def test_demo_mismatch(self):
        (self.d/self.names["standalone_demo"]).write_bytes(self.demo+b"other")
        with self.assertRaises(ValueError):self.runpack()
    def test_overlap(self):
        self.assertEqual(overlaps([{"number":1,"paths":["a","b"]},{"number":2,"paths":["b","c"]}]),[{"prs":[1,2],"paths":["b"]}])
    def test_no_token(self):
        self.assertEqual(workstreams("owner/repo",None,0)["status"],"BLOCKED")
class CoordinationTests(unittest.TestCase):
    def row(self,n,h="a"*40):
        return {"number":n,"state":"open","head":{"sha":h},"base":{"sha":"b"*40},"changed_files":1,"draft":True}
    def fake(self,rows,change=False,missing=False):
        by={r["number"]:r for r in rows};lists=[0]
        def get(path):
            if path.startswith("/pulls?"):
                lists[0]+=1
                return rows+[self.row(250)] if change and lists[0]>1 else rows
            n=int(path.split("/")[2])
            if "/files?" in path:
                return [] if missing else [{"filename":"index.html"}]
            return by[n]
        return get
    def test_discovers_new_prs_and_excludes_historical(self):
        rows=[self.row(n) for n in (169,175,190,191,200)]
        report=inspect_workstreams(self.fake(rows),191)
        self.assertEqual(report["status"],"OBSERVED")
        self.assertEqual([p["number"] for p in report["prs"]],[175,190,191,200])
        self.assertEqual(len(report["overlaps"]),6)
    def test_older_current_can_be_reactivated(self):
        report=inspect_workstreams(self.fake([self.row(169),self.row(175)]),169)
        self.assertEqual([p["number"] for p in report["prs"]],[169,175])
    def test_list_changes_report_partial(self):
        self.assertEqual(inspect_workstreams(self.fake([self.row(191)],change=True),191)["status"],"PARTIAL")
    def test_missing_files_report_partial(self):
        self.assertEqual(inspect_workstreams(self.fake([self.row(191)],missing=True),191)["status"],"PARTIAL")
    def test_discovery_error_report_partial(self):
        def broken(_):raise OSError("offline")
        self.assertEqual(inspect_workstreams(broken,191)["status"],"PARTIAL")
    def test_current_missing_report_partial(self):
        self.assertEqual(inspect_workstreams(self.fake([self.row(175)]),191)["status"],"PARTIAL")
    def test_pagination_and_truncation(self):
        rows=[self.row(n) for n in range(300,200,-1)]
        def paged(p):return rows if p.endswith("page=1") else [self.row(200)]
        self.assertEqual(len(discover_open_workstreams(paged,200)),101)
        def never_ends(p):
            page=int(p.split("page=")[-1]);return [self.row(n) for n in range(page*1000,page*1000+100)]
        with self.assertRaises(ValueError):discover_open_workstreams(never_ends,191)
if __name__=="__main__":unittest.main()
