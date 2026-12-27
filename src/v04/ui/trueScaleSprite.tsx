/**
 * trueScale (Tommy 2026-12-27; switch `trueScale`): characters at true relative heights instead of fit-to-box.
 *
 * Use `TrueScaleMonster` / `TrueScaleCharacter` in place of `MonsterSprite` / `CharacterSprite` where characters stand
 * in a scene (Competitor Analysis actors, the battle view's fighters, the raid board's standing sprites); cards and
 * portraits keep the fit-to-box sprites. They take the same props. With the switch off, or for a look without a strip,
 * they draw exactly the fit-to-box sprite.
 *
 * Nothing here is in the entry chunk unless an entry module imports it: ui/art05.tsx does not, so a lazily loaded room
 * (Competitor Analysis) pays nothing up front; a room in the entry chunk can `React.lazy` this module. With it come
 * engine/trueScale.ts, content/looks/sizes.json and engine/lookMetrics.json (about 3 KB gzip).
 *
 * The caller's square box stays the layout box; the strip is drawn inside it at a fixed px per height unit,
 * bottom-anchored on the box floor and centred, with no fit-to-box. The unit is the container's `--true-human` (a human
 * adventurer's height in px, default 96px): a slime is drawn 0.45 of it, an ogre 1.4, a dragon 1.8
 * (src/v04/content/looks/sizes.json), measured from where the art sits in its cell (engine/lookMetrics.json). Tall
 * creatures overflow the top of the box.
 */
import type { CSSProperties } from 'react';
import { trueScaleGeometry, type ScaleKind } from '../engine/trueScale';
import { bakedAttr } from './paperBaked';
import { CharacterSprite, MonsterSprite, characterStripUrl, monsterStripUrl } from './art05';
import { featureOn } from '../engine/features';
import type { ClassId, MonsterId } from '../engine/types';

type Pose = 'idle' | 'action';

export function trueScaleStyle(kind: ScaleKind, id: string, look?: string | null): CSSProperties {
  const { cell, drop } = trueScaleGeometry(kind, id, look);
  const unit = 'var(--true-human, 96px)';
  return {
    position: 'absolute', left: '50%', bottom: `calc(${unit} * ${(-drop).toFixed(4)})`, width: `calc(${unit} * ${cell.toFixed(4)})`,
    aspectRatio: '1', transform: 'translateX(-50%)',
  };
}

/** One strip at true scale. `kind` picks hero (v5-char) or monster (v5-mon). */
export function TrueScaleStrip({ url, look, pose, kind, id, className, style }: {
  url: string; look: string; pose: Pose; kind: 'v5-char' | 'v5-mon'; id: string; className: string; style?: CSSProperties;
}) {
  const hero = kind === 'v5-char';
  const scaleKind: ScaleKind = hero ? 'hero' : 'monster';
  return <div className={`v5-true ${className}`} data-true-scale="" aria-hidden="true"
    style={{ position: 'relative', width: '100%', aspectRatio: '1', overflow: 'visible', ...style }}>
    <div
      className={`${kind} ${kind}-${pose}`}
      data-pose={pose}
      data-look={look}
      data-art="strip"
      {...bakedAttr(hero ? 'v05/characters' : 'v05/monsters', look)}
      style={{
        ...trueScaleStyle(scaleKind, id, look), backgroundImage: `url("${url}")`, backgroundRepeat: 'no-repeat',
        backgroundSize: '200% 100%', backgroundPosition: pose === 'action' ? '100% 0%' : '0% 0%',
        ['--strip' as string]: `url("${url}")`, ['--strip-x' as string]: pose === 'action' ? '100%' : '0%',
      }}
    />
  </div>;
}

type SpriteProps = { look?: string | null; pose?: Pose; className?: string; style?: CSSProperties };

/** MonsterSprite at true relative height (switch `trueScale`); otherwise exactly MonsterSprite. */
export function TrueScaleMonster({ look, type, pose = 'idle', className = '', style }: SpriteProps & { type: MonsterId }) {
  const strip = look ? monsterStripUrl(look) : undefined;
  return strip && featureOn('trueScale')
    ? <TrueScaleStrip url={strip} look={look!} pose={pose} kind="v5-mon" id={type} className={className} style={style} />
    : <MonsterSprite look={look} type={type} pose={pose} className={className} style={style} />;
}

/** CharacterSprite at true relative height (switch `trueScale`); otherwise exactly CharacterSprite. */
export function TrueScaleCharacter({ look, classId, pose = 'idle', className = '', style }: SpriteProps & { classId: ClassId }) {
  const strip = look ? characterStripUrl(look) : undefined;
  return strip && featureOn('trueScale')
    ? <TrueScaleStrip url={strip} look={look!} pose={pose} kind="v5-char" id={classId} className={className} style={style} />
    : <CharacterSprite look={look} classId={classId} pose={pose} className={className} style={style} />;
}

/** For a caller in the entry chunk: `const TrueMonster = lazy(() => import('./trueScaleSprite').then(m => ({ default: m.TrueScaleMonster })))`. */
export default TrueScaleMonster;
