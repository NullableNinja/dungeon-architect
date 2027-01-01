// K1 (Q3 M2-1, the lead's guard): no tap target's centre is covered by the controls. It scrolls the whole page in
// half-screen steps and checks, at each, every visible button inside <main> (not the controls' own, nor aria-hidden
// ones): the element at the button's centre must not belong to the controls footer. Returns what is covered.
export async function coveredByControls(page) {
  return page.evaluate(async () => {
    const out = new Set(), start = scrollY, step = Math.max(200, Math.floor(innerHeight / 2));
    const check = () => {
      for (const el of document.querySelectorAll('main button, main [role="button"], main [role="radio"], main a[href]')) {
        if (el.closest('.sh-controls, [aria-hidden="true"]')) continue;
        const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const hit = document.elementFromPoint(x, y);
        if (hit && hit.closest('.sh-controls')) out.add(`${(el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40)} under the controls`);
      }
    };
    for (let y = 0; y <= Math.max(0, document.documentElement.scrollHeight - innerHeight) + step; y += step) { scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => r())); check(); }
    scrollTo(0, start);
    return [...out];
  });
}
