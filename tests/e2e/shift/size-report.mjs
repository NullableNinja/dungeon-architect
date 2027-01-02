// K1, M8 release (the lead): the isolated build's size report and guard. Run after `npm run build:shift`:
//   node tests/e2e/shift/size-report.mjs [dist-shift]
// Prints the total and a breakdown by file type and the largest files; exits 1 over 16 MB (the lead's flag; about
// 13 MB today, with the art narrowed to src/shift/ui/shiftArt.json).
import { readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

export const LIMIT_MB = 16;
const root = process.argv[2] || 'dist-shift';
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n), s = statSync(p); if (s.isDirectory()) walk(p); else files.push({ p: relative(root, p), b: s.size }); } })(root);
const mb = b => (b / 1048576).toFixed(2);
const total = files.reduce((t, f) => t + f.b, 0);
const byType = {};
for (const f of files) { const e = extname(f.p) || '(none)'; byType[e] = byType[e] || { n: 0, b: 0 }; byType[e].n++; byType[e].b += f.b; }
console.log(`dist-shift: ${files.length} files, ${mb(total)} MB (limit ${LIMIT_MB} MB)`);
for (const [e, v] of Object.entries(byType).sort((a, b) => b[1].b - a[1].b)) console.log(`  ${e.padEnd(7)} ${String(v.n).padStart(4)} files  ${mb(v.b).padStart(7)} MB`);
console.log('  largest:');
for (const f of [...files].sort((a, b) => b.b - a.b).slice(0, 8)) console.log(`    ${mb(f.b).padStart(6)} MB  ${f.p}`);
if (total / 1048576 > LIMIT_MB) { console.error(`OVER: ${mb(total)} MB is above the ${LIMIT_MB} MB flag.`); process.exit(1); }
