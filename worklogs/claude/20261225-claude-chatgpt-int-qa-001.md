# 20261225-claude-chatgpt-int-qa-001 — triage of the doc 61 QA findings on v0.16.0

- Change ID: 20261225-claude-chatgpt-int-qa-001
- Date: 2026-12-25 UTC. Actor: Claude (integration sub-agent). Branch `chatgpt-int`; not pushed.
- Task: queue item 21 follow-up. After merging #74 (report and evidence only), each finding was rechecked on f3d6f58 (v0.16.0), served from a clean worktree build on port 4828, at 390×844 and 360×740 (Chromium, touch, DSF 3). Nothing was fixed.
- Result: 5 still present (build sheet covers the spotlit tile; the free-hire label; "Hired ✓" on the replacement; 36 px Autopilot targets; crowded party portraits), 1 not reproducible here (roll latency at 4× CPU: the machine's load average of 40–47 made any timing invalid).
- The triage table is a new section of `docs/audits/61_QA_V011.md`. Probe screenshots in the session scratchpad `chatgpt-int/qa-triage/`.
