/**
 * trueScale drawing (Tommy 2026-12-27; switch `trueScale`). Loaded lazily by ui/art05.tsx the first time a caller asks
 * for true scale with the switch on, so this module, engine/trueScale.ts, content/looks/sizes.json and
 * engine/lookMetrics.json stay out of the entry chunk (perf budget).
 *
 * The caller's square box stays the layout box; the strip is drawn inside it at a fixed px per height unit,
 * bottom-anchored on the box floor and centred, with no fit-to-box. The unit is the container's `--true-human` (a human
 * adventurer's height in px, default 96px): a slime is drawn 0.45 of it, an ogre 1.4, a dragon 1.8
 * (src/v04/content/looks/sizes.json), measured from where the art sits in its cell (engine/lookMetrics.json). Tall creatures
 * overflow the top of the box.
 */
import type { CSSProperties } from 'react';
import { trueScaleGeometry, type ScaleKind } from '../engine/trueScale';

type Pose = 'idle' | 'action';

export function trueScaleStyle(kind: ScaleKind, id: string, look?: string | null): CSSProperties {
  const { cell, drop } = trueScaleGeometry(kind, id, look);
  const unit = 'var(--true-human, 96px)';
  return {
    position: 'absolute', left: '50%', bottom: `calc(${unit} * ${(-drop).toFixed(4)})`, width: `calc(${unit} * ${cell.toFixed(4)})`,
    aspectRatio: '1', transform: 'translateX(-50%)',
  };
}

export function TrueScaleStrip({ url, look, pose, kind, scaleKind, id, baked, className, style }: {
  url: string; look: string; pose: Pose; kind: 'v5-char' | 'v5-mon'; scaleKind: ScaleKind; id: string;
  baked: { 'data-baked'?: '' }; className: string; style?: CSSProperties;
}) {
  return <div className={`v5-true ${className}`} data-true-scale="" aria-hidden="true"
    style={{ position: 'relative', width: '100%', aspectRatio: '1', overflow: 'visible', ...style }}>
    <div
      className={`${kind} ${kind}-${pose}`}
      data-pose={pose}
      data-look={look}
      data-art="strip"
      {...baked}
      style={{
        ...trueScaleStyle(scaleKind, id, look), backgroundImage: `url("${url}")`, backgroundRepeat: 'no-repeat',
        backgroundSize: '200% 100%', backgroundPosition: pose === 'action' ? '100% 0%' : '0% 0%',
        ['--strip' as string]: `url("${url}")`, ['--strip-x' as string]: pose === 'action' ? '100%' : '0%',
      }}
    />
  </div>;
}
