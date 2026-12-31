# Publish the Foldhaven sprite downloads

- Change ID: 20261229-codex-foldhaven-download-001
- Date: 2026-12-29
- Owner: Codex
- Branch: codex/foldhaven-review-1228
- Status: Art review only

Tommy asked for the sprites and preview sheets to be published to GitHub. The existing gallery and its 46 source sheets stay intact. This change adds three preview PNGs, 16 ZIP downloads, their SHA-256 checksums and a download index under docs/foldhaven/art/cast/. The game, runtime asset paths and saves are unchanged.

## Verification

- Tested the original archive against the gallery packs at f2da1e26. All 920 entries matched byte for byte. The full archive has SHA-256 efe89d2d4a9b0c5bc440eeb31a93fbc9c90ad0ced249574715fbaa5d585d1a5a.
- The file connector could not transfer the full archive in one request. The gallery still provides the full download. The GitHub ZIPs separate the 14 families, 22 named characters and 100 bestiary studies.
- Read every member of every ZIP with Python zipfile. All archive integrity checks passed. The 910 paths are unique. Every image matched its manifest SHA-256 and decoded to 320 × 320 with transparency. Checked all three preview PNGs and all local README links. Run `sha256sum -c SHA256SUMS` from the cast folder to verify the downloadable files.
- These are the reviewed drafts, including the known pale flecks on ww03 and ww08. No visual revisions or gameplay approvals were part of publication.
