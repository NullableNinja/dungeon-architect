// Runs against the debug WebView on the emulator's forwarded local endpoint.
import { setTimeout as delay } from 'node:timers/promises';

const [port, mode] = process.argv.slice(2);
if (!/^\d+$/.test(port ?? '') || !['start', 'read'].includes(mode)) {
  throw new Error('Usage: node native/verify-save.mjs <forwarded-port> start|read');
}

async function poll(read, message, attempts = 40) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const value = await read();
    if (value) return value;
    await delay(500);
  }
  throw new Error(message);
}

const target = await poll(async () => {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1000) });
    const pages = await res.json();
    return pages.find(page => page.type === 'page' && page.url.startsWith('https://localhost') && page.webSocketDebuggerUrl);
  } catch {
    return null;
  }
}, 'The emulator did not expose a loaded Dungeon Architect WebView.');

const socket = new WebSocket(target.webSocketDebuggerUrl);
let open = false;
socket.addEventListener('open', () => { open = true; });
await poll(() => open, 'The WebView DevTools socket did not open.');

let commandId = 0;
async function evaluate(expression) {
  const id = ++commandId;
  const result = new Promise((resolve, reject) => {
    const listener = event => {
      const message = JSON.parse(event.data);
      if (message.id !== id) return;
      socket.removeEventListener('message', listener);
      clearTimeout(timeout);
      if (message.error || message.result.exceptionDetails) {
        reject(new Error(message.error?.message || message.result.exceptionDetails.text));
      } else {
        resolve(message.result.result.value);
      }
    };
    const timeout = setTimeout(() => {
      socket.removeEventListener('message', listener);
      reject(new Error('The WebView did not answer a Runtime.evaluate command.'));
    }, 5000);
    socket.addEventListener('message', listener);
  });
  socket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true } }));
  return result;
}

const savedActivity = `(() => {
  const company = JSON.parse(localStorage.getItem('dungeon-architect:v04:company') || 'null')?.company;
  if (!company?.seed) return null;
  return {
    seed: company.seed,
    rank: company.rank,
    raidsWon: company.counters?.raidsWon,
    raidsLost: company.counters?.raidsLost,
    raid: company.raid ? [company.raid.dungeon, company.raid.turn, company.raid.stage] : null
  };
})()`;

const mount = () => evaluate('Boolean(document.querySelector(".v4-app"))');
const tapRaidAction = `(() => {
  const dialog = [...document.querySelectorAll('[role="dialog"],[role="alertdialog"]')]
    .findLast(node => node.getClientRects().length);
  if (dialog) {
    const close = [...dialog.querySelectorAll('button')].find(button => button.textContent.trim() === 'Close');
    if (close && !close.disabled) { close.click(); return true; }
  }
  const selectors = ['[data-intro="defend"]', '[data-coach="raid.open-doors"]', '.v5-roll', '.k-gobar-go', '.v10-defend'];
  for (const selector of selectors) {
    const button = document.querySelector(selector);
    if (!button?.getClientRects().length || button.disabled || button.getAttribute('aria-disabled') === 'true') continue;
    if (dialog && !dialog.contains(button)) continue;
    button.click();
    return true;
  }
  return false;
})()`;

try {
  await poll(mount, 'The game UI did not mount.');
  if (mode === 'start') {
    const was = await evaluate(savedActivity);
    let nextTap = 0;
    const changed = await poll(async () => {
      const now = await evaluate(savedActivity);
      if (now?.raid && JSON.stringify(now) !== JSON.stringify(was)) return now;

      // Resume only switches screens. Allow a follow-up roll after the view settles.
      if (Date.now() >= nextTap && await evaluate(tapRaidAction)) nextTap = Date.now() + 2500;
      return null;
    }, 'A real raid action did not persist through the normal save scheduler.', 80);
    console.log(JSON.stringify(changed));
  } else {
    const restored = await poll(() => evaluate(savedActivity), 'The relaunched WebView could not read the saved company.');
    console.log(JSON.stringify(restored));
  }
} finally {
  socket.close();
}
