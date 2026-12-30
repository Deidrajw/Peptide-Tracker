"""One-time PR191 adoption gate, not a permanent freeze on later feature work.

Read-only Git/checkout validation; no network, deployment or application execution.
"""
import argparse
import hashlib
import json
import pathlib
import subprocess

BASE = "06b6a415d5992e94c5ac2f7eb30629f4b1f61214"
VERSION = "v0.9.27-beta.7.1"
MODULE = "assets/js/nexus-compound-presentation.js"
RUNTIME = {"index.html", "assets/js/02-nexus.js", "assets/js/07-nexus.js",
           "assets/js/08-nexus.js", MODULE}
RELEASE = {"release/release.json", "release/published-history.json",
           "release/generated/in-app.json", "release/generated/apple-whats-new.txt",
           "release/generated/google-play-release-notes.txt"}
ARCHIVE = "docs/continuity/archive/2026-12-23-phase1/"
ARCHIVE_BLOBS = {
    "main/DECISIONS.md": "fbffb0661bbc4fabb6fc48811afdbbecae8d6318",
    "main/PROJECT_STATE.md": "7a65195131d15ce3b0badf31b26e88bb1b8cc0fa",
    "main/REGRESSION.md": "bc432a208c943f16b1661c858d71b23cbf175870",
    "main/RELEASE_HISTORY.md": "cbe5891ca4961f42c9c89cc0d364081976a2b11c",
    "pr176/DECISIONS.md": "662c9b4d07d8765b23e04c4f5e8ee8c752ad4ad4",
    "pr176/NEXUS_DEVELOPMENT_CONTROL_CENTRE.md": "51917002897a295aa9ebc2ec21d3acc8b5d261eb",
    "pr176/PROJECT_STATE.md": "6eb8b51de78a1cc80f1eef07bbf402cd75a64026",
    "pr176/WORKSTREAMS.md": "f3b3a10b18c3c5e629590b3910f0fd93729578f3",
}
DISCLOSURE = b"// Shared visual content for compact and expanded Today disclosures."
NEXT = b"function renderCompoundCardCompact"
META_START = b"// BEGIN GENERATED RELEASE META"
META_END = b"// END GENERATED RELEASE META"


def need(ok, message):
    if not ok:
        raise ValueError(message)


def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def strip_meta(data):
    need(data.count(META_START) == data.count(META_END) == 1, "Invalid generated metadata markers")
    start, end = data.index(META_START), data.index(META_END)
    need(start < end, "Invalid generated metadata order")
    return data[:start] + data[end + len(META_END):]


def validate_runtime(before, after, changed):
    need(set(changed) == RUNTIME | RELEASE,
         "Unexpected or missing runtime/release path: " + repr(sorted(set(changed) ^ (RUNTIME | RELEASE))))
    # Extract both helpers directly from the historical source, not the candidate.
    old7, old8 = before("assets/js/07-nexus.js"), before("assets/js/08-nexus.js")
    need(old7.count(DISCLOSURE) == 1 and old7.count(NEXT) == 1, "Unexpected original JS07 boundary")
    a, b = old7.index(DISCLOSURE), old7.index(NEXT)
    end8 = old8.index(b"function nxCompoundStatusHistoryHTML")
    need(a < b and end8 > 0, "Unexpected original source boundaries")
    need(after(MODULE) == old8[:end8] + old7[a:b], "Presentation helper bytes changed")
    need(after("assets/js/07-nexus.js") == old7[:a] + old7[b:], "JS07 beyond extracted helper changed")
    need(after("assets/js/08-nexus.js") == old8[end8:], "JS08 beyond extracted helper changed")
    need(strip_meta(before("assets/js/02-nexus.js")) == strip_meta(after("assets/js/02-nexus.js")),
         "JS02 changed outside generated release metadata")
    old_index = before("index.html")
    title = b"<title>Nexus \xc2\xb7 v0.9.27-beta.7</title>"
    tag = b'<script src="assets/js/07-nexus.js"></script>'
    need(old_index.count(title) == old_index.count(tag) == 1, "Unexpected baseline index")
    expected = old_index.replace(title, title.replace(b"beta.7", b"beta.7.1")).replace(
        tag, b'<script src="assets/js/nexus-compound-presentation.js"></script>\n' + tag)
    need(after("index.html") == expected, "Index changed beyond reviewed title/script insertion")


def validate_release(before, after):
    old = json.loads(before("release/release.json"))
    new = json.loads(after("release/release.json"))
    need(new["version"] == VERSION and new["publication"]["status"] == "pending"
         and new["publication"]["commit"] is None and new["publication"]["publishedAt"] is None,
         "Candidate must remain unpublished")
    need(new["source"] == {"baselineMainCommit": BASE, "pullRequest": 191, "mergedAppCommit": None},
         "Incorrect candidate source identity")
    need(not new["privacyChanged"] and not new["permissionsChanged"], "Privacy/permissions changed")
    old_history = json.loads(before("release/published-history.json"))
    new_history = json.loads(after("release/published-history.json"))
    need(new_history["schemaVersion"] == old_history["schemaVersion"]
         and new_history["releases"][1:] == old_history["releases"], "Historical release ledger changed")
    prior = new_history["releases"][0]
    need(prior["version"] == old["version"] and prior["publishedAt"] == old["publication"]["publishedAt"]
         and prior["sourceCommit"] == old["publication"]["commit"] and prior["title"] == old["headline"]
         and prior["changes"] == old["changes"] and prior["dataImpact"] == old["dataImpact"],
         "Prior published release not preserved")


def validate_archives(after):
    for path, expected in ARCHIVE_BLOBS.items():
        need(git_blob(after(ARCHIVE + path)) == expected, "Historical archive changed: " + path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", required=True)
    parser.add_argument("--output", type=pathlib.Path, required=True)
    args = parser.parse_args()
    need(args.base == BASE, "Main changed: refresh adoption baseline rather than bypass this gate")
    def git(*parts):
        return subprocess.check_output(["git", *parts])
    checkout = git("rev-parse", "HEAD").decode().strip()
    changed = git("diff", "--name-only", "--no-renames", "-z", args.base, "HEAD",
                  "--", "index.html", "assets", "release").decode().split("\0")
    before = lambda name: git("show", args.base + ":" + name)
    after = lambda name: pathlib.Path(name).read_bytes()
    validate_runtime(before, after, [p for p in changed if p])
    validate_release(before, after)
    validate_archives(after)
    report = {"status": "PASS", "baseline": args.base, "checkout": checkout,
              "runtime_paths": sorted(RUNTIME), "release_paths": sorted(RELEASE),
              "historical_archives_verified": len(ARCHIVE_BLOBS), "publication": "pending",
              "approval": "NOT GRANTED", "scope": "PR191 adoption only; future feature work not frozen"}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print("Phase 4 adoption gate PASS: exact presentation relocation, protected runtime, metadata-only JS02, 8 historical blobs, pending publication")
if __name__ == "__main__":
    main()
