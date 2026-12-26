// REX29-02 and REX29-03 (docs/audits/2026-12-26-v029-final-qa.md): a tap train (a double or triple tap) on a control
// that closes a pop-up, or that re-renders a new control under the finger, used to land its later taps on whatever came
// next: the goal under the Takeover's "File the report", then the Division tab; the next loss fix after "Do it".
// After such a tap, pointer clicks at the same spot are swallowed for a moment. Keyboard and synthetic clicks (detail 0)
// always pass, and so does a tap somewhere else. Presentation only.
const SHIELD_MS = 400;
/** A tap train's later taps land within this many px of the first. */
const SPOT_PX = 32;
/** The tap that armed the shield must be this recent (the close it caused runs in the same task, or just after). */
const ARM_MS = 300;

let last: { x: number; y: number; t: number } | null = null;
let shield: { x: number; y: number; until: number } | null = null;
let installed = false;

function onClick(e: MouseEvent): void {
  if (e.detail === 0) return; // keyboard, switch access, el.click()
  const now = Date.now();
  if (shield && now <= shield.until && Math.hypot(e.clientX - shield.x, e.clientY - shield.y) <= SPOT_PX) {
    shield.until = now + SHIELD_MS; // a longer train stays covered
    e.stopPropagation(); e.preventDefault();
    return;
  }
  last = { x: e.clientX, y: e.clientY, t: now };
}
function install(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('click', onClick, true);
}
install();

/** The tap that just happened closed or replaced what was under the finger: swallow the rest of its tap train. */
export function armTapShield(): void {
  install();
  const now = Date.now();
  if (!last || now - last.t > ARM_MS) return;
  shield = { x: last.x, y: last.y, until: now + SHIELD_MS };
}
/** Tests: forget the last tap and any shield. */
export function resetTapShield(): void { last = null; shield = null; }
