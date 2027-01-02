/**
 * M4 Guild: one adventurer's tactics (DA-045; DESIGN §7.5). An ordered list of rules, "when <condition>, <action> on
 * <target>", scanned from the top: the first that applies fires. No dropdowns (the assessment): each part is a chip;
 * tapping one opens its choices as a row of chips under the rule. Each rule moves up or down, turns off and on,
 * duplicates or goes. The presets start a copy; the preview says which rule fires in a sample fight and why the rules
 * above it were skipped. Presentation only: `onChange(rules)`.
 */
import { useState } from 'react';
import { ACTIONS, CONDITIONS, PRESETS, SAMPLE, TARGETS, firing } from './stub';
import type { SampleFight, TacticRule } from './types';
import './guild.css';

type Part = 'condition' | 'target' | 'action';
const VOCAB: Record<Part, Record<string, string>> = { condition: CONDITIONS, target: TARGETS, action: ACTIONS };
const PART_NAME: Record<Part, string> = { condition: 'When', target: 'On', action: 'Do' };
const WHY = { off: 'turned off', condition: 'its condition is not true', cooling: 'its action is cooling down' } as const;

/** `presets`: label → the rules it starts (the engine's `presetView(id, role)` for this adventurer, so the editor shows
 *  what plays); absent: the stand-in list. `fire`: the engine's evaluator (same signature); absent: the stand-in's. */
export function TacticsRules({ who, rules, onChange, sample = SAMPLE, preset, presets = PRESETS, fire: evaluate = firing }: { who: string; rules: TacticRule[]; onChange: (r: TacticRule[], preset?: string) => void; sample?: SampleFight; preset?: string; presets?: Record<string, () => TacticRule[]>; fire?: typeof firing }) {
  const [open, setOpen] = useState<{ id: string; part: Part } | null>(null);
  const fire = evaluate(rules, sample);
  const set = (i: number, patch: Partial<TacticRule>) => onChange(rules.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= rules.length) return; const next = [...rules]; [next[i], next[j]] = [next[j]!, next[i]!]; onChange(next); };
  const dup = (i: number) => onChange([...rules.slice(0, i + 1), { ...rules[i]!, id: `${rules[i]!.id}-${Date.now().toString(36)}` }, ...rules.slice(i + 1)]);
  const drop = (i: number) => onChange(rules.filter((_, k) => k !== i));

  return <section className="gd-tactics" aria-label={`Tactics: ${who}`} data-tactics>
    <div className="gd-chips" role="radiogroup" aria-label="Start from a preset">
      {Object.keys(presets).map(p => <button key={p} type="button" role="radio" aria-checked={preset === p} className={`gd-chip${preset === p ? ' is-on' : ''}`} data-preset={p} onClick={() => onChange(presets[p]!(), p)}>{p}</button>)}
    </div>
    <ol className="gd-rules">{rules.map((r, i) => {
      const fires = fire.index === i, skip = fire.skipped.find(s => s.index === i);
      return <li key={r.id} className={`gd-rule${r.enabled ? '' : ' is-off'}${fires ? ' is-firing' : ''}`} data-rule={i} data-fires={fires || undefined}>
        <span className="gd-rule-n" aria-hidden="true">{i + 1}</span>
        <div className="gd-rule-parts">{(['condition', 'action', 'target'] as Part[]).map(part => {
          const isOpen = open?.id === r.id && open.part === part;
          return <button key={part} type="button" className={`gd-part is-${part}${isOpen ? ' is-open' : ''}`} data-part={part} aria-expanded={isOpen}
            aria-label={`Rule ${i + 1}, ${PART_NAME[part].toLowerCase()}: ${VOCAB[part][r[part]]}`} onClick={() => setOpen(isOpen ? null : { id: r.id, part })}>
            <small>{PART_NAME[part]}</small>{VOCAB[part][r[part]]}
          </button>;
        })}</div>
        <div className="gd-rule-tools">
          <button type="button" className="gd-tool" aria-label={`Move rule ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
          <button type="button" className="gd-tool" aria-label={`Move rule ${i + 1} down`} disabled={i === rules.length - 1} onClick={() => move(i, 1)}>↓</button>
          <button type="button" className="gd-tool" aria-label={`Rule ${i + 1} on`} aria-pressed={r.enabled} onClick={() => set(i, { enabled: !r.enabled })}>{r.enabled ? 'On' : 'Off'}</button>
          <button type="button" className="gd-tool" aria-label={`Duplicate rule ${i + 1}`} onClick={() => dup(i)}>⧉</button>
          <button type="button" className="gd-tool" aria-label={`Remove rule ${i + 1}`} disabled={rules.length <= 1} onClick={() => drop(i)}>✕</button>
        </div>
        {open?.id === r.id && <div className="gd-chips gd-choices" role="radiogroup" aria-label={`Rule ${i + 1}: ${PART_NAME[open.part].toLowerCase()}`} data-choices={open.part}>
          {Object.entries(VOCAB[open.part]).map(([id, text]) => <button key={id} type="button" role="radio" aria-checked={r[open.part] === id} className={`gd-chip${r[open.part] === id ? ' is-on' : ''}`} data-choice={id}
            onClick={() => { set(i, { [open.part]: id } as Partial<TacticRule>); setOpen(null); }}>{text}</button>)}
        </div>}
        {skip && skip.why !== 'condition' && <small className="gd-rule-skip">Skipped in the sample: {WHY[skip.why]}</small>}
      </li>;
    })}</ol>
    <p className="gd-preview" data-preview={fire.index}>
      <b>Sample fight:</b> {fire.index >= 0 ? `rule ${fire.index + 1} fires — ${ACTIONS[rules[fire.index]!.action]} on ${TARGETS[rules[fire.index]!.target]!.toLowerCase()}` : 'no rule applies — a basic attack'}
      {fire.skipped.filter(s => s.why === 'cooling').map(s => ` · rule ${s.index + 1} skipped (cooling down)`).join('')}
    </p>
  </section>;
}
