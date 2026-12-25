/**
 * Package A's one seam to the shell's overlay queue (src/v04/ui/shell/overlay.ts, v0.14.0): one overlay shows at a
 * time, and surfaces the game opens by itself wait their turn. Every Package A popup and takeover asks through here
 * with a stable id (the drawers already queue inside paper.tsx's Drawer).
 */
export { useOverlay, type OverlayKind, type OverlayOrigin } from '../shell/overlay';
