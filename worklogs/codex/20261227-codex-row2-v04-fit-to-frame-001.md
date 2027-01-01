# Restore the v0.4 fallback sprite footprint

- Change ID: 20261227-codex-row2-v04-fit-to-frame-001
- Date: 2026-12-27 UTC.
- Actor / role: Codex, original art and production QA.
- Branch: `codex/row2-v04-fit-to-frame` from `claude/v1-a1` at `34d1708c`.

Doc 94 R2G4 replaces held PR #146. The 19 v0.4 actor masters are fit-to-frame at the original A1 source height and foot line. Twelve mismatched figures and the Slime Intern were redrawn from their exact A1 references, including the blonde cleric with the sun staff. The other six actor paintings from #146 were reframed. The twelve sprite redraws came from three color-matched ImageGen sheets, with the Slime Intern drawn separately to preserve the standing silhouette and mug.

The six approved background master/runtime pairs came from #146 byte for byte. The stock processor reproduced all six approved WebPs. The outline script baked 19 actors and the full check reported 667 entries with zero bakes pending. The same two pre-existing CSS outline fallbacks remain for their unrelated files. The v0.4 runtime paths and paper-outline membership are preserved.

- Verified 19 baked images at 295–295 of 384 px (0.768–0.768), original visual feet ±1 runtime px, centered, all exact lock digests.

[Before/after contact sheet](../../docs/proposals/row2-art/r2g4-v04-fit-to-frame.webp).
