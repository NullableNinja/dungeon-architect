#!/usr/bin/env bash
# Economy v2 grid (docs/70): VARIANTS × PLAYERS × SEEDS, one vitest process per run, 4 at a time.
#   VARIANTS="today A B C" PLAYERS="roaming dedicated roaming-idle dedicated-idle roaming-seller" HOURS=40 OUT=dir \
#     tools/sim/proposals/economy-v2/run.sh
set -euo pipefail
cd "$(dirname "$0")/../../../.."
VARIANTS=${VARIANTS:-today}
PLAYERS=${PLAYERS:-roaming dedicated roaming-idle dedicated-idle roaming-seller}
SEEDS=${SEEDS:-pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h}
HOURS=${HOURS:-40}
OUT=${OUT:-tools/sim/out/econv2}
JOBS=${JOBS:-4}
for v in $VARIANTS; do for p in $PLAYERS; do for s in $SEEDS; do echo "$v $p $s"; done; done; done |
  xargs -P "$JOBS" -L 1 bash -c 'f="'"$OUT"'/$0__$1__$2.json"; [ -s "$f" ] && exit 0; ECON2_FEATURES='"${ECON2_FEATURES:-}"' ECON2_STUDY=1 ECON2_VARIANT=$0 ECON2_PLAYER=$1 ECON2_SEED=$2 ECON2_HOURS='"$HOURS"' ECON2_OUT='"$OUT"' npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/economy-v2/econv2.sim.ts 2>&1 | grep -E "best D|FAIL|Error" || true'
