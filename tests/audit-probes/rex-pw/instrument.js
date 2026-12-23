(() => {
  const live = new Set(); const liveI = new Set();
  const st = window.setTimeout, ct = window.clearTimeout, si = window.setInterval, ci = window.clearInterval;
  window.setTimeout = function (fn, ms, ...a) { const id = st.call(window, function () { live.delete(id); return typeof fn === 'function' ? fn.apply(this, arguments) : undefined; }, ms, ...a); live.add(id); return id; };
  window.clearTimeout = function (id) { live.delete(id); return ct.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { const id = si.call(window, fn, ms, ...a); liveI.add(id); return id; };
  window.clearInterval = function (id) { liveI.delete(id); return ci.call(window, id); };
  let raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = function (cb) { raf++; return r.call(window, cb); };
  window.__probe = () => ({ timeouts: live.size, intervals: liveI.size, raf, nodes: document.getElementsByTagName('*').length, heap: performance.memory ? performance.memory.usedJSHeapSize : 0, listeners: 0 });
})();
