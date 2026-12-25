// Raid room layout (change 20261225-claude-raidroom-001; Tommy: "I like the dynamic board, I just wish I could see
// more of it"): the raid's controls fold around the board so the board gets the room. One mode chip beside Roll
// opens a pop-over with the four autopilot modes, each with its one-line explainer, and the speed. It follows the
// Competitor Analysis mode chip (siteVisit/ModeChip.tsx, docs/58 §13.2): a chip that says the mode and the speed,
// and a sheet with every control at least 44 px. The sheet is a Drawer, so it takes its turn in the overlay queue
// (shell/overlay.ts) like every other sheet, and an open drawer holds the autopilot while the player chooses.
import { HelpButton } from '../help/Help';
import { Drawer } from '../paper';

export interface ModeOption<Id extends string> { id: Id; label: string; hint: string }

/** The chip beside Roll: the autopilot mode and the speed ("Off · 4×"). Named by its visible text. */
export function RaidModeChip({ label, speed, auto, open, onOpen }: { label: string; speed: number; auto: boolean; open: boolean; onOpen: () => void }) {
  return <button type="button" className="rr-mode-chip" data-raid-mode-chip data-auto={auto || undefined} aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <span className="a11y-sr">Autopilot: </span><b>{label}</b><small><span className="a11y-sr">, speed </span>{speed}×</small>
  </button>;
}

/** The pop-over: the autopilot modes with their explainers, the Red Tape note, help, and the speed. */
export function RaidModeSheet<Id extends string>({ open, onClose, options, value, onChoose, note, speed, onSpeed }: {
  open: boolean; onClose: () => void; options: ModeOption<Id>[]; value: Id; onChoose: (id: Id) => void; note: string; speed: number; onSpeed: (s: number) => void;
}) {
  return <Drawer open={open} onClose={onClose} title="Autopilot and speed">
    <div className="rr-mode" data-raid-mode-sheet>
      <div className="rr-mode-group" role="group" aria-label="Autopilot">
        <p className="rr-mode-head"><b>Autopilot</b><HelpButton topic="autopilot" /></p>
        {options.map(o => <div key={o.id} className="rr-mode-row" data-on={value === o.id || undefined}>
          <button type="button" aria-pressed={value === o.id} onClick={() => onChoose(o.id)}>{o.label}</button>
          <small>{o.hint}{value === o.id && note ? ` ${note}` : ''}</small>
        </div>)}
      </div>
      <div className="rr-mode-speed">
        <p><b>Speed</b><small>Faster play never changes a result.</small></p>
        <div className="rr-seg" role="group" aria-label="Speed">{[1, 2, 4].map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
      </div>
      <button type="button" className="v4-primary rr-mode-done" onClick={onClose}>Done</button>
    </div>
  </Drawer>;
}
