#!/usr/bin/env python3
"""Verify the complete Cloudflare Pages app files equal the release's checked-out source.

No GitHub API secrets and no production writes. Unlike reading the <title>, byte parity
checks the root HTML, every ordered local script and stylesheet, and all packaged
app icons from the SAME commit. Unknown local additions are included, not skipped.
"""
import argparse
import functools
import hashlib
from html.parser import HTMLParser
import http.server
import json
import os
import re
import subprocess
import sys
from pathlib import Path
import threading
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
BASE_STYLES = ["assets/css/" + name + ".css" for name in (
    "nexus", "nexus-disclosures", "nexus-contrast", "nexus-hybrid-preview")]
_NUMBERED = [f"assets/js/{n:02d}-nexus.js" for n in range(1, 13)]
_BASE_BRIDGES = ["assets/js/" + name + ".js" for name in (
    "nexus-preparation-ledger", "nexus-preparation-bridge", "nexus-formulation-stock",
    "nexus-prepared-dose-transaction", "nexus-write-coordinator", "nexus-historical-reconciliation")]
BASE_SCRIPTS = _NUMBERED[:3] + _BASE_BRIDGES + _NUMBERED[3:]
PACKAGED_ICONS = [f"assets/icons/nexus-icon-{n}.png" for n in (180, 192, 512, 1024)]


class EntryPointInventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts, self.styles, self.icons = [], [], []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and "src" in attrs:
            self.scripts.append(attrs["src"])
        if tag == "link":
            rel = (attrs.get("rel") or "").lower().split()
            if "stylesheet" in rel:
                self.styles.append(attrs.get("href"))
            if "icon" in rel or "apple-touch-icon" in rel:
                self.icons.append(attrs.get("href"))


def source_inventory(root):
    """Fail closed on missing, duplicate, unsafe or reordered baseline paths.
    New local script/style/icon references are checked automatically.
    The release build/review pack still independently checks package inclusion.
    """
    parsed = EntryPointInventory()
    parsed.feed((root / "index.html").read_text(encoding="utf-8"))
    parsed.close()
    for values, pattern, base in (
        (parsed.scripts, r"assets/js/[A-Za-z0-9_-]+\.js", BASE_SCRIPTS),
        (parsed.styles, r"assets/css/[A-Za-z0-9_-]+\.css", BASE_STYLES),
        (parsed.icons, r"assets/icons/[A-Za-z0-9_-]+\.png", []),
    ):
        if any(not isinstance(v, str) or not re.fullmatch(pattern, v) for v in values):
            raise ValueError("Unsupported or unsafe entry-point asset")
        # Multiple link icons with the same href are harmless; duplicate scripts/styles are not.
        if base and (len(set(values)) != len(values) or [v for v in values if v in base] != base):
            raise ValueError("Duplicate, missing or reordered baseline entry-point asset")
    icons = list(dict.fromkeys(PACKAGED_ICONS + parsed.icons))
    files = ["index.html"] + parsed.styles + parsed.scripts + icons
    if not all((root / name).is_file() for name in files):
        raise ValueError("Missing local source asset")
    return files


DEFAULT_SITE = "https://nexuspeplog.pages.dev/"


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def compare(base, commit):
    found = []
    try:
        inventory = source_inventory(ROOT)
    except (OSError, ValueError) as exc:
        return False, {"failed_file": "index.html/source inventory", "error": str(exc), "checked": found}
    for filename in inventory:
        expected = (ROOT / filename).read_bytes()
        uri = base.rstrip("/") + "/" + quote(filename) + "?nexus_verify=" + quote(commit)
        req = Request(uri, headers={"User-Agent": "Nexus-Release-Integrity-Check/1.0",
                                     "Cache-Control": "no-cache", "Accept-Encoding": "identity"})
        try:
            with urlopen(req, timeout=16) as response:
                actual = response.read()
                final_url = response.geturl()
                status = response.status
        except (OSError, HTTPError, URLError) as exc:
            return False, {"failed_file": filename, "error": str(exc), "checked": found}
        if actual != expected:
            return False, {"failed_file": filename,
                           "expected_sha256": sha256(expected),
                           "served_sha256": sha256(actual),
                           "served_url": final_url, "http_status": status,
                           "checked": found}
        found.append({"file": filename, "sha256": sha256(actual), "bytes": len(actual)})
    return True, {"checked": found, "file_count": len(found)}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--base", default=DEFAULT_SITE)
    p.add_argument("--attempts", type=int, default=24)
    p.add_argument("--interval", type=float, default=12)
    p.add_argument("--smoke", action="store_true")
    p.add_argument("--output", default="dist/Nexus_PAGES_SOURCE_PARITY.json")
    args = p.parse_args()
    commit = os.environ.get("GITHUB_SHA", "local-smoke")
    server = None
    if args.smoke:
        # Run the focused inventory/stale-host suite in the existing CI smoke step.
        subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests",
                        "-p", "test_nexus_pages_inventory.py"], cwd=ROOT, check=True)
        # CI self-test of the verifier; this does NOT count as a Pages deployment.
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        args.base = f"http://127.0.0.1:{server.server_port}/"
        args.attempts = 1
        args.interval = 0
    evidence = {"expected_source_commit": commit, "url": args.base,
                "smoke_only": args.smoke, "verified": False, "attempts": []}
    try:
        for iteration in range(args.attempts):
            ok, detail = compare(args.base, commit)
            evidence["attempts"].append({"number": iteration + 1, "ok": ok,
                                         "detail": detail})
            if ok:
                evidence["verified"] = True
                evidence["verified_files"] = detail["checked"]
                break
            print(f"Pages parity attempt {iteration + 1}/{args.attempts}: {detail.get('failed_file')}: {detail.get('error', 'hash mismatch')}", flush=True)
            if iteration < args.attempts - 1:
                time.sleep(args.interval)
    finally:
        if server:
            server.shutdown()
    output = ROOT / args.output
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(evidence, indent=2) + "\n")
    if not evidence["verified"]:
        raise SystemExit(f"PAGES UNVERIFIED — {args.base}: failed byte parity; see {output}")
    label = "LOCAL SMOKE ONLY" if args.smoke else "LIVE CLOUDFLARE PAGES VERIFIED"
    print(f"{label}: {len(evidence['verified_files'])} exact source files match commit {commit}; evidence: {output}")


if __name__ == "__main__":
    main()
