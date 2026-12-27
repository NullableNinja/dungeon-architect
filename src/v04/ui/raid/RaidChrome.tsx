// Raid room layout (change 20261225-claude-raidroom-001; Tommy: "I like the dynamic board, I just wish I could see
// more of it"): the raid's controls fold around the board so the board gets the room. One mode chip beside Roll
// opens a pop-over with the four autopilot modes, each with its one-line explainer, and the speed. It follows the
// Competitor Analysis mode chip (siteVisit/ModeChip.tsx, docs/58 §13.2): a chip that says the mode and the speed,
// and a sheet with every control at least 44 px. The sheet is a Drawer, so it takes its turn in the overlay queue
// (shell/overlay.ts) like every other sheet, and an open drawer holds the autopilot while the player chooses.
import { HelpButton } from '../help/Help';
import { Drawer } from '../paper';

export interface ModeOption<Id extends string> { id: Id; label: string; hint: string }

/**
 * S2 (Redesign v2, doc 69 step 2): the dock's left chip, the autopilot mode ("Autopilot · Off"). Named by its visible
 * text; `data-auto` while an autopilot is on. It opens the autopilot pop-over (which keeps the speed too).
 */
export function RaidModeChip({ label, auto, open, onOpen, fresh = false }: { label: string; auto: boolean; open: boolean; onOpen: () => void; /** a just-unlocked Auto (E6) */ fresh?: boolean }) {
  return <button type="button" className="rr-mode-chip s2-chip" data-raid-mode-chip data-coach="raid.autopilot" data-intro="auto" data-auto={auto || undefined} aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <small>{fresh ? 'New · Auto' : 'Autopilot'}</small><b>{label}</b>
  </button>;
}

/** S2: the dock's right chip, the speed ("Speed · 2×"); it opens the speed pop-over. */
/** Q1-017: `hint` (a returning player still at 1×) says the chip can go faster; display only. */
export function RaidSpeedChip({ speed, open, onOpen, hint = false }: { speed: number; open: boolean; onOpen: () => void; hint?: boolean }) {
  return <button type="button" className="rr-mode-chip s2-chip" data-raid-speed-chip data-coach="raid.speed" data-intro="speed" data-hint={hint || undefined} aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <small>{hint ? 'Try 4×' : 'Board'}</small><b>{speed}×</b>{/* the lead: the board's own speed (fights have theirs) */}
  </button>;
}

/** S2: the speed pop-over (one segment row; faster never changes a result). */
export function RaidSpeedSheet({ open, onClose, speed, onSpeed, speeds = [1, 2, 4] }: { open: boolean; onClose: () => void; speed: number; onSpeed: (s: number) => void; speeds?: number[] }) {
  return <Drawer open={open} onClose={onClose} title="Board speed">
    <div className="rr-mode" data-raid-speed-sheet>
      <div className="rr-mode-speed">
        <p><b>Speed</b><small>Faster play never changes a result.</small></p>
        <div className="rr-seg" role="group" aria-label="Speed">{speeds.map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => { onSpeed(v); onClose(); }}>{v}×</button>)}</div>
      </div>
    </div>
  </Drawer>;
}

/** S2: the raid menu (the header's ⋯): the party file, the threat read and Leave. */
export function RaidMenu({ open, onClose, items }: { open: boolean; onClose: () => void; items: { id: string; label: string; hint: string; danger?: boolean; onPick: () => void }[] }) {
  return <Drawer open={open} onClose={onClose} title="Raid menu">
    <div className="s2-menu-list" data-raid-menu>
      {items.map(it => <button key={it.id} type="button" className={`s2-menu-item ${it.danger ? 'is-danger' : ''}`} data-raid-menu-item={it.id} onClick={() => { onClose(); it.onPick(); }}>
        <b>{it.label}</b><small>{it.hint}</small>
      </button>)}
    </div>
  </Drawer>;
}

/** The pop-over: the autopilot modes with their explainers, the Red Tape note, help, and the speed. */
export function RaidModeSheet<Id extends string>({ open, onClose, options, value, onChoose, note, speed, onSpeed, speeds = [1, 2, 4] }: {
  open: boolean; onClose: () => void; options: ModeOption<Id>[]; value: Id; onChoose: (id: Id) => void; note: string; speed: number; onSpeed: (s: number) => void; /** E6: the speeds open now */ speeds?: number[];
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
        <div className="rr-seg" role="group" aria-label="Speed">{speeds.map(v => <button key={v} type="button" aria-pressed={speed === v} onClick={() => onSpeed(v)}>{v}×</button>)}</div>
      </div>
      <button type="button" className="v4-primary rr-mode-done" onClick={onClose}>Done</button>
    </div>
  </Drawer>;
}
