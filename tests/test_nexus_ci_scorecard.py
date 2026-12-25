import pathlib,sys,unittest
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/"tools"))
from nexus_ci_scorecard import *
class ScorecardTests(unittest.TestCase):
    def setUp(self):
        self.r={"id":BASELINES[0],"head_sha":"a"*40,"run_attempt":1,"status":"completed","name":"Nexus build and parity QA","conclusion":"success"}
        self.j=[{"id":1,"status":"completed","started_at":"2026-12-23T00:00:00Z","completed_at":"2026-12-23T00:01:00Z"},{"id":2,"status":"completed","started_at":"2026-12-23T00:00:30Z","completed_at":"2026-12-23T00:01:30Z"}]
    def test_window_and_compute(self):
        r=summarize(self.r,self.j);self.assertEqual(r["elapsed_job_window_seconds"],90);self.assertEqual(r["runner_job_seconds"],120)
    def test_incomplete(self):
        self.j[0]["status"]="in_progress"
        with self.assertRaises(ValueError):summarize(self.r,self.j)
    def test_wrong_attempt(self):
        self.j[0]["run_attempt"]=2
        with self.assertRaises(ValueError):summarize(self.r,self.j)
    def test_duplicate(self):
        with self.assertRaises(ValueError):summarize(self.r,self.j+self.j)
    def test_pagination_incomplete(self):
        def get(p):return self.r if "/jobs?" not in p else {"jobs":[],"total_count":1}
        self.assertEqual(collect(None,None,[BASELINES[0]],get)["status"],"PARTIAL")
    def test_success(self):
        def get(p):return self.r if "/jobs?" not in p else {"jobs":self.j,"total_count":2}
        r=collect(None,None,[BASELINES[0]],get);self.assertEqual(r["status"],"OBSERVED");self.assertEqual(r["runs"][0]["elapsed_reduction_vs_original_percent"],0)
    def test_no_credentials(self):self.assertEqual(collect(None,None,BASELINES)["status"],"BLOCKED")
if __name__=="__main__":unittest.main()
