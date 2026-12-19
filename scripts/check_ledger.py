#!/usr/bin/env python3
"""Structural per-commit guard; Python 3 stdlib. Run from any path in a Git repo."""
import argparse
import re
import subprocess
import sys
from pathlib import PurePosixPath

LEDGER = "PROJECT_LEDGER.md"
MARKER = re.compile(r"^<!-- change: ([a-zA-Z0-9][a-zA-Z0-9._-]*) -->$", re.M)

def git(*args, check=True):
    result = subprocess.run(["git", *args], capture_output=True, text=True,
                            encoding="utf-8", errors="replace")
    if check and result.returncode:
        raise RuntimeError(result.stderr.strip() or "git command failed")
    return result

def decode(commitish, path):
    r = git("show", f"{commitish}:{path}", check=False)
    return r.stdout if r.returncode == 0 else None

def staged_content(path):
    r = git("show", f":{path}", check=False)
    return r.stdout if r.returncode == 0 else None

def fail(message):
    print("Ledger guard FAIL:", message, file=sys.stderr)
    return 1

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--staged", action="store_true")
    group.add_argument("--commit", metavar="REF")
    opts = parser.parse_args()
    try:
        git("rev-parse", "--show-toplevel")
        if opts.staged:
            parent = git("rev-parse", "--verify", "HEAD", check=False)
            old = decode(parent.stdout.strip(), LEDGER) if parent.returncode == 0 else None
            new = staged_content(LEDGER)
            changed_raw = git("diff", "--cached", "--name-only", "--no-renames", "-z").stdout
            read_log = staged_content
        else:
            target = git("rev-parse", "--verify", opts.commit + "^{commit}").stdout.strip()
            parent = git("rev-parse", "--verify", target + "^1", check=False)
            if parent.returncode == 0:
                base = parent.stdout.strip()
                old = decode(base, LEDGER)
                changed_raw = git("diff", "--name-only", "--no-renames", "-z", base, target).stdout
            else:
                old = None
                changed_raw = git("ls-tree", "-r", "--name-only", "-z", target).stdout
            new = decode(target, LEDGER)
            read_log = lambda path: decode(target, path)
        changed = set(changed_raw.split("\0")) - {""}
        if LEDGER not in changed or new is None:
            return fail(f"Every commit must modify {LEDGER}.")
        before = MARKER.findall(old or "")
        after = MARKER.findall(new)
        if len(after) != len(set(after)):
            return fail("Duplicate change IDs in ledger.")
        if not set(before).issubset(after):
            return fail("An earlier revision marker was removed; retain history.")
        fresh = [marker for marker in after if marker not in before]
        if not fresh:
            return fail("Append a unique change marker in the ledger.")
        for marker in fresh:
            candidates = [p for p in changed if p.startswith("worklogs/") and
                          len(PurePosixPath(p).parts) >= 3 and
                          PurePosixPath(p).name == marker + ".md"]
            if len(candidates) != 1:
                return fail(f"{marker}: expected one matching changed worklogs/<actor>/{marker}.md.")
            body = read_log(candidates[0])
            if body is None or not re.search(r"(?m)^- Change ID:\s*" + re.escape(marker) + r"\s*$", body):
                return fail(f"{marker}: tracked work log missing matching 'Change ID' line.")
        print("Ledger guard PASS: " + ", ".join(fresh) +
              ". This checks document structure only; inspect work and evidence separately.")
        return 0
    except RuntimeError as err:
        return fail(str(err))

if __name__ == "__main__":
    sys.exit(main())
