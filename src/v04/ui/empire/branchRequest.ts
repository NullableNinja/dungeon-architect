/**
 * "Open Branch Offices" requests, in a module of their own so the Away sheet and the HQ desk can ask without
 * pulling the whole Branch Offices UI into the entry chunk (DEMO-1, bundle budget). A request made before the
 * button mounts is kept and taken on mount; one made after reaches it through the window event.
 */
let pendingOpen = false;
export function requestBranchOffices(): void { pendingOpen = true; if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('da:empire-branches')); }
/** Read and clear the pending request (the button calls this on mount). */
export function takeBranchRequest(): boolean { const o = pendingOpen; pendingOpen = false; return o; }
