// The Redesign v2 kit in React (K1; LANGUAGE.md §6b, kit.css §25, Tommy's mock-ups in
// docs/proposals/redesign-v2/reference/). Presentation only: every component takes ready-made values and callbacks,
// reads no game state and never calls the engine, so any room can use it. The classes are kit.css's k-* and ds-*
// names, styled in ./v2-kit.css. The gallery at /?kit (KitGallery.tsx) shows every piece at 390×844.
import { useId, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../system/primitives';
import { featureOn } from '../../engine/features';
import { useBack } from '../nav';
import { kitMult, kitNum } from './num';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------------------------------------ rarity */
export type KitRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'absurd';
/** The rarity letter on a tile's dark badge and its colour token (A11-8: colour is never alone). */
export const RARITY: Record<KitRarity, { letter: string; color: string; name: string }> = {
  common: { letter: 'C', color: 'var(--r-common)', name: 'Common' },
  uncommon: { letter: 'U', color: 'var(--r-uncommon)', name: 'Uncommon' },
  rare: { letter: 'R', color: 'var(--r-rare)', name: 'Rare' },
  epic: { letter: 'E', color: 'var(--r-epic)', name: 'Epic' },
  legendary: { letter: 'L', color: 'var(--r-legendary)', name: 'Legendary' },
  mythic: { letter: 'M', color: 'var(--r-mythic)', name: 'Mythic' },
  absurd: { letter: 'A', color: 'var(--r-absurd)', name: 'Absurd' }, // theme09's #1fb3ad (K1 no longer overrides it)
};
const rarityOf = (r?: string) => (r && r in RARITY ? RARITY[r as KitRarity] : undefined);
const rcStyle = (r?: string): CSSProperties | undefined => { const x = rarityOf(r); return x ? { ['--rc' as string]: x.color } : undefined; };

/** An image or a ready node: rooms pass a URL, or their own <GearIcon>/<Sprite>. */
export type Art = string | ReactNode;
const art = (a: Art | undefined, className = 'ds-art') => (typeof a === 'string' ? <img className={className} src={a} alt="" aria-hidden="true" draggable={false} loading="lazy" /> : a ?? null);

/* ------------------------------------------------------------------------------------------------ panel and headings */
/**
 * The warm cream paper panel. `inset` adds the 6 px gap and 16 px corners for a panel that floats on the dark
 * frame (the app shell's room body already gets that from shell/v2-shell.css).
 */
export function Panel({ children, inset, className, as: Tag = 'section', ...rest }: { children?: ReactNode; inset?: boolean; className?: string; as?: 'section' | 'div' | 'article' } & Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  return <Tag className={cx('k-panel', inset && 'is-inset', className)} {...rest}>{children}</Tag>;
}
/** The dark frame (the near-black page under the panel). Used by the gallery and full-screen rooms. */
export function Frame({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cx('k-frame', className)}>{children}</div>;
}
/** The display face (brush). `size`: room = 32 px room title, title = 28 px, h1 = 22 px. */
export function DisplayHeading({ children, level = 1, size = 'room', className, id }: { children: ReactNode; level?: 1 | 2 | 3; size?: 'room' | 'title' | 'h1'; className?: string; id?: string }) {
  const Tag = `h${level}` as 'h1';
  return <Tag id={id} className={cx('k-display', `k-display--${size}`, className)}>{children}</Tag>;
}
/** Room head for hubs and lists (LANGUAGE §5): title, one-line subtitle (C4) and up to two actions on the right. */
export function RoomHead({ title, sub, actions, className, level = 1 }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; className?: string;
  /** heading level: 2 on a tab root, where the shell's room header is the page's one h1 (S7) */ level?: 1 | 2 | 3 }) {
  return <div className={cx('k-head', className)}>
    <div className="k-head-text"><DisplayHeading level={level}>{title}</DisplayHeading>{sub != null && <p>{sub}</p>}</div>
    {actions && <div className="k-head-actions">{actions}</div>}
  </div>;
}
/** Title bar for drill-ins (LANGUAGE §5): a back pill that names its destination, the title, a "?" square. */
export function TitleBar({ back, onBack, title, help, onHelp }: { back: string; onBack: () => void; title: ReactNode; help?: string; onHelp?: () => void }) {
  // K1, case study Phase 3 (one back pattern): under the GO bar its ‹ Back (and the phone's Back, and Escape) is the only
  // back: the title bar registers `onBack` on the back stack instead of drawing a second ‹ of its own.
  const goBar = featureOn('goBar');
  useBack(goBar, onBack);
  return <div className="k-titlebar" data-back={back}>
    {goBar ? <span aria-hidden="true" /> : <button type="button" className="k-back ds-press" onClick={onBack} aria-label={`Back to ${back}`}><Icon name="back" /><span>{back}</span></button>}
    <DisplayHeading size="title">{title}</DisplayHeading>
    {onHelp ? <button type="button" className="k-help ds-press" onClick={onHelp} aria-label={help ?? 'How this works'}><span aria-hidden="true">?</span></button> : <span />}
  </div>;
}
/** A section title inside a room (display face, with an optional right-hand caption). */
export function Section({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children?: ReactNode; className?: string }) {
  return <section className={cx('k-section-v2', className)}>
    <div className="k-section-head"><h2>{title}</h2>{aside != null && <small>{aside}</small>}</div>
    {children}
  </section>;
}

/* ------------------------------------------------------------------------------------------------ buttons */
export type KitButtonVariant = 'primary' | 'secondary' | 'outline' | 'buy';
/**
 * Buttons. `primary` is the deep red, one per screen (C1), with an optional caption line (`sub`, e.g. the cost).
 * `secondary` is cream raised; `outline` is the 2 px ink tool button (Equip best, Select, Directory); `buy` is the mustard
 * fill, kept for Claim and Collect only (LANGUAGE §6: mustard fills mean claimable).
 * `reason` disables it with a spoken and shown reason (aria-disabled keeps it focusable).
 */
export function KitButton({ variant = 'secondary', sub, icon, wide, reason, className, children, onClick, ...rest }:
  { variant?: KitButtonVariant; sub?: ReactNode; icon?: Art; wide?: boolean; reason?: string; className?: string; children: ReactNode; onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void }
  & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children' | 'onClick'>) {
  const reasonId = useId();
  const blocked = !!reason;
  return <button type="button" className={cx('k-btn', `k-btn--${variant}`, 'ds-press', wide && 'is-wide', sub != null && 'has-sub', className)}
    aria-disabled={blocked || undefined} aria-describedby={blocked ? reasonId : undefined} data-variant={variant}
    onClick={e => { if (blocked) { e.preventDefault(); return; } onClick?.(e); }} {...rest}>
    {icon != null && <span className="k-btn-icon" aria-hidden="true">{art(icon, 'k-btn-img')}</span>}
    <span className="k-btn-text"><span className="k-btn-label">{children}</span>{sub != null && <span className="k-btn-sub">{sub}</span>}</span>
    {blocked && <span id={reasonId} className="ds-sr">{reason}</span>}
  </button>;
}
/** A 44 px icon button (the round menu button on Crew's head, "?" squares). */
export function IconButton({ label, children, onClick, className, round }: { label: string; children: ReactNode; onClick?: () => void; className?: string; round?: boolean }) {
  return <button type="button" className={cx('k-iconbtn', 'ds-press', round && 'is-round', className)} aria-label={label} onClick={onClick}>{children}</button>;
}

/* ------------------------------------------------------------------------------------------------ tabs, chips, tool row */
export interface TabItem<T extends string> { id: T; label: ReactNode; badge?: boolean }
/** Paper tabs with a red underline on the selected one (Inventory / Forge / Treasury). Arrow keys move along. */
export function PaperTabs<T extends string>({ items, value, onChange, label }: { items: readonly TabItem<T>[]; value: T; onChange: (id: T) => void; label: string }) {
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const at = items.findIndex(t => t.id === value);
    const next = items[(at + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length]!;
    onChange(next.id);
    (e.currentTarget.querySelector(`[data-tab="${next.id}"]`) as HTMLElement | null)?.focus();
  };
  return <div className="k-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
    {items.map(t => <button key={t.id} type="button" role="tab" className="ds-press" data-tab={t.id} aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1}
      onClick={() => onChange(t.id)}>{t.label}{t.badge && <i className="ds-badge ds-badge--dot" aria-hidden="true" />}</button>)}
  </div>;
}
/** A filter chip: rounded rectangle, the active one outlined in red. `menu` adds the ▾ and aria-haspopup. */
export function Chip({ pressed, onClick, children, menu, icon, className }: { pressed?: boolean; onClick?: () => void; children: ReactNode; menu?: boolean; icon?: ReactNode; className?: string }) {
  return <button type="button" className={cx('k-chip', 'ds-press', menu && 'is-menu', className)} aria-pressed={menu ? undefined : !!pressed} aria-haspopup={menu ? 'listbox' : undefined} onClick={onClick}>
    {icon != null && <span className="k-chip-icon" aria-hidden="true">{icon}</span>}<span>{children}</span>{menu && <svg className="k-caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>}
  </button>;
}
/** A row of chips (scrolls sideways when it overflows). */
export function ChipRow({ children, label }: { children: ReactNode; label: string }) {
  return <div className="k-chiprow" role="group" aria-label={label}>{children}</div>;
}
/** The tool row under a list's tabs: a count on the left ("200 / 200 items · Full"), tools on the right. */
export function ToolRow({ count, children }: { count: ReactNode; children?: ReactNode }) {
  return <div className="k-toolrow"><span className="k-grow">{count}</span>{children}</div>;
}

/* ------------------------------------------------------------------------------------------------ tiles and cards */
/**
 * Extra button attributes a room can pass to a tile or card: data-* (e2e and delegated handlers), aria-describedby,
 * aria-label (overrides the built name), id, title and pointer and keyboard handlers. Spread last, so they win.
 */
export type TileRest = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'onClick' | 'type' | 'style'> & { [data: `data-${string}`]: string | number | boolean | undefined };
/**
 * A gold-framed item tile: the art centred, "Lv 21" bottom-left, a red diamond and the dark rarity letter bottom-right,
 * the wearer's portrait in the top-right corner. Selected = a rarity-coloured frame.
 * Its name starts with the visible text, "Lv 21 M", then the item, the rarity word and the wearer (WCAG 2.5.3, label in name).
 */
export function ItemTile({ art: a, level, rarity = 'common', wearer, wearerName, selected, name, onClick, dim, children, className, ...rest }: {
  art: Art; level: ReactNode; rarity?: KitRarity; wearer?: Art; wearerName?: string; selected?: boolean; name: string; onClick?: () => void; dim?: boolean;
  /** overlays inside the tile (a lock, a stamp, a select check, screen-reader text) */ children?: ReactNode; className?: string;
} & TileRest) {
  const r = RARITY[rarity];
  return <button type="button" className={cx('k-tile', 'k-tile--item', 'ds-press', dim && 'is-dim', className)} style={rcStyle(rarity)} aria-pressed={!!selected}
    aria-label={`Lv ${typeof level === 'string' || typeof level === 'number' ? level : ''} ${r.letter}, ${name}, ${r.name}${wearer ? `, worn${wearerName ? ` by ${wearerName}` : ''}` : ''}`} onClick={onClick} data-rarity={rarity} {...rest}>
    {art(a)}
    {wearer != null && <span className="k-wearer" aria-hidden="true">{art(wearer, 'k-wearer-img')}</span>}
    <span className="k-tile-foot" aria-hidden="true"><span className="k-tile-lv">Lv {level}</span>{' '}<i className="k-gem" />{' '}<span className="k-rar">{r.letter}</span></span>
    {children}
  </button>;
}
/** A grid of tiles, 4 across (List rooms). */
export function TileGrid({ children, label, cols = 4 }: { children: ReactNode; label: string; cols?: 3 | 4 }) {
  return <div className={cx('k-grid', cols === 3 && 'is-3')} role="group" aria-label={label}>{children}</div>;
}
/**
 * A portrait card, 3 across (Crew, Bestiary, Directors): a tinted portrait with a dungeon tag, the name, "Lv 26 · Tank",
 * "30.0K Power" in teal, a rule, then the dungeon or status. `idle` paints the foot in mustard ink.
 */
export function PortraitCard({ art: a, tint, tag, name, meta, power, foot, idle, selected, onClick, cover, children, className, ...rest }: {
  art: Art; tint?: string; tag?: ReactNode; name: string; meta?: ReactNode; power?: ReactNode; foot?: ReactNode; idle?: boolean; selected?: boolean; onClick?: () => void;
  /** art is a two-pose strip: show the first pose cropped to cover (the game's sprite sheets) */ cover?: 'strip';
  /** overlays inside the card (the Merger stamp, the pin, the select check, screen-reader text); the card is position: relative */ children?: ReactNode; className?: string;
} & TileRest) {
  return <button type="button" className={cx('k-pcard', 'ds-press', idle && 'is-idle', className)} aria-pressed={selected == null ? undefined : selected} onClick={onClick} {...rest}>
    <span className="k-pcard-art" style={tint ? { ['--tint' as string]: tint } : undefined}>
      {cover === 'strip' && typeof a === 'string' ? <span className="k-pcard-pic" style={{ backgroundImage: `url("${a}")` }} aria-hidden="true" /> : art(a)}
      {tag != null && <span className="k-pcard-tag">{tag}</span>}
    </span>
    <span className="k-pcard-name">{name}</span>
    {meta != null && <span className="k-pcard-meta">{meta}</span>}
    {power != null && <span className="k-pcard-pow">{power} Power</span>}
    {foot != null && <span className="k-pcard-foot">{foot}</span>}
    {children}
  </button>;
}
export function PortraitGrid({ children, label }: { children: ReactNode; label: string }) {
  return <div className="k-pgrid" role="group" aria-label={label}>{children}</div>;
}

/* ------------------------------------------------------------------------------------------------ detail panel */
export interface StatDelta { label: string; from: ReactNode; to?: ReactNode; tone?: 'up' | 'down' | 'same'; color?: 'atk' | 'spd' | 'def' | 'hp' }
/** One stat row: label, before → after (after in green when it rises, red when it falls). */
export function StatRow({ label, from, to, tone = 'up', color }: StatDelta) {
  return <div className="k-statrow" data-stat={color}>
    <span className="k-stat-l">{label}</span><span className="k-stat-from">{from}</span>
    {to != null ? <><span className="k-stat-arrow" aria-label="becomes">→</span><span className={tone === 'down' ? 'k-down' : tone === 'same' ? 'k-same' : 'k-up'}>{to}</span></> : <><span /><span /></>}
  </div>;
}
/**
 * The riveted bottom detail panel (item, monster, place): framed art, the name in the display face, a meta line
 * ("Mythic · Lv 21 · In storage", the rarity word in its colour), stat rows with deltas, an affix row, one primary.
 */
export function DetailPanel({ art: a, rarity, name, meta, stats = [], affix, action, children, titleId, docked }: {
  /** stick to the bottom of the scrolling room body (Gear's item panel) */ docked?: boolean;
  art: Art; rarity?: KitRarity; name: ReactNode; meta?: ReactNode; stats?: readonly StatDelta[]; affix?: ReactNode; action?: ReactNode; children?: ReactNode; titleId?: string;
}) {
  return <section className={cx('k-detail', docked && 'is-docked')} style={rcStyle(rarity)} aria-labelledby={titleId} data-rarity={rarity}>
    <div className="k-detail-head">
      <span className="k-detail-art">{art(a)}</span>
      <div className="k-detail-id"><h2 id={titleId}>{name}</h2>{meta != null && <div className="k-detail-meta">{meta}</div>}</div>
    </div>
    {stats.length > 0 && <div className="k-stats">{stats.map(s => <StatRow key={s.label} {...s} />)}</div>}
    {affix != null && <div className="k-affix">{affix}</div>}
    {children}
    {action != null && <div className="k-detail-act">{action}</div>}
  </section>;
}
/** The rarity word in its colour, for a detail meta line. */
export function RarityWord({ rarity }: { rarity: KitRarity }) {
  return <b className="k-rarity-word" style={rcStyle(rarity)}>{RARITY[rarity].name}</b>;
}

/* ------------------------------------------------------------------------------------------------ footer */
/** The footer bar (sticks to the bottom of a scrolling room body): a big count with its label and the room's one primary ("72 empty posts · Fill every paying post"). */
export function FootBar({ count, label, children }: { count: ReactNode; label?: ReactNode; children?: ReactNode }) {
  return <div className="k-footbar"><span className="k-footcount">{count}{label != null && <small> {label}</small>}</span>{children}</div>;
}

/* ------------------------------------------------------------------------------------------------ header pieces */
/**
 * A wallet pill: cream, the currency icon, the bold number and a gold "+" disc. The whole pill opens the wallet
 * sheet (the shell's Hud uses the same classes: .ds-coin / .ds-coin-stub / .ds-coin-n / .ds-coin-plus).
 */
export function WalletPill({ icon, value, label, onOpen, plus = true, currency, title }: { icon: Art; value: ReactNode; label: string; onOpen: (e: React.MouseEvent<HTMLButtonElement>) => void; plus?: boolean; currency?: string; title?: string }) {
  return <button type="button" className="ds-coin k-pill ds-press" data-currency={currency} aria-label={label} aria-haspopup="dialog" title={title} onClick={onOpen}>
    <span className="ds-coin-stub">{art(icon, 'v4-ui-icon')}<span className="ds-coin-n">{value}</span>
      {plus && <span className="ds-coin-plus" aria-hidden="true"><Icon name="plus" /></span>}</span>
  </button>;
}
/** The rank badge: a gold ring filling toward the next review, the rank pin inside, the number on a gold disc. */
export function RankRing({ rank, progress, pin, label, onOpen }: { rank: number; progress: number; pin?: Art; label: string; onOpen: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  return <button type="button" className="ds-rank ds-press" aria-label={label} onClick={onOpen}>
    <span className="ds-ring" style={{ ['--v' as string]: Math.max(0, Math.min(1, progress)) }}>{art(pin, 'v4-rank-badge')}</span>
    <span className="ds-rank-n" aria-hidden="true">{rank}</span>
  </button>;
}
/** The dark menu square at the header's right. */
export function MenuButton({ onOpen, expanded }: { onOpen: () => void; expanded?: boolean }) {
  return <button type="button" className="ds-menu ds-press" aria-label="Menu" aria-haspopup="menu" aria-expanded={!!expanded} onClick={onOpen}><span><Icon name="menu" /></span></button>;
}
/** The 52 px header: rank, at most two wallet pills (C5), menu. The live app's shell/Hud.tsx renders the same DOM. */
export function KitHeader({ rank, pills, menu }: { rank: ReactNode; pills: ReactNode; menu: ReactNode }) {
  return <header className="ds-hud k-hud">{rank}<div className="ds-wallet">{pills}</div>{menu}</header>;
}

/* ------------------------------------------------------------------------------------------------ bottom bar */
export type BarSlot = 'town' | 'dungeons' | 'crew' | 'hq';
export interface KitBarTab { id: BarSlot; label: string; icon: Art; dot?: boolean }
/**
 * The dark five-slot bar: Town · Dungeons · Defend · Crew · HQ. The active tab is cream with a gold underline; Defend is
 * a dark tab with the die and its odds in red (§6b). The live app's Navigation.tsx MainBar renders the same DOM.
 */
export function KitBar({ tabs, active, onGo, defend }: { tabs: readonly KitBarTab[]; active?: BarSlot; onGo: (id: BarSlot) => void; defend: ReactNode }) {
  const tab = (t: KitBarTab) => <button key={t.id} type="button" className="ds-tab ds-press" data-bar={t.id} aria-current={t.id === active ? 'page' : undefined}
    aria-label={t.dot ? `${t.label}, something new` : undefined} onClick={() => onGo(t.id)}>
    {art(t.icon, 'v4-ui-icon')}<span>{t.label}</span>{t.dot && <span className="ds-badge ds-badge--dot" aria-hidden="true" />}
  </button>;
  return <nav className="ds-bar5 k-bar" aria-label="Main">{tabs.slice(0, 2).map(tab)}{defend}{tabs.slice(2).map(tab)}</nav>;
}
/** The die face for Defend (an inline SVG, so it needs no art file). */
export function DieIcon({ className = 'k-die' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 2.5 28 9v14l-12 6.5L4 23V9z" fill="var(--v9-wax-hi)" stroke="var(--v9-wax-dk)" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M4 9l12 6.5L28 9M16 15.5v14" fill="none" stroke="var(--v9-wax-dk)" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M16 15.5 28 9v14l-12 6.5z" fill="var(--v9-wax)" />
    <g fill="var(--v9-page-hi)"><ellipse cx="16" cy="9" rx="2" ry="1.2" /><circle cx="9" cy="16" r="1.5" /><circle cx="11" cy="21" r="1.5" /><circle cx="20" cy="18.5" r="1.5" /><circle cx="24" cy="15" r="1.5" /><circle cx="22" cy="23" r="1.5" /></g>
  </svg>;
}
/** Defend as a dark tab: the die, the label, its status (odds) in red. */
export function KitDefend({ label = 'Defend', status, blocked, onDefend }: { label?: string; status?: ReactNode; blocked?: boolean; onDefend: () => void }) {
  return <div className="ds-defend-slot"><button type="button" className="ds-defend ds-press" aria-disabled={blocked || undefined} onClick={() => { if (!blocked) onDefend(); }}>
    <DieIcon /><b>{label}</b>{status != null && <small>{status}</small>}
  </button></div>;
}

/* ------------------------------------------------------------------------------------------------ the ladder (doc 70 §3.6) */
/**
 * The step a dungeon pays over the one before (doc 70 §3.6.1): D2–D3 ×100, D4–D13 ×1,000, D14–D26 ×100, D27–D52 ×10,
 * then ×1.42. A display fallback only: when E1b's `engine/econV2.ts` exports its own step, pass that as `mult` instead.
 */
export function ladderStep(dungeon: number): number {
  if (dungeon <= 1) return 1;
  if (dungeon <= 3) return 100;
  if (dungeon <= 13) return 1000;
  if (dungeon <= 26) return 100;
  if (dungeon <= 52) return 10;
  return 1.42;
}
/**
 * The soft-wall line under a level button (doc 70 §3.6.2): "Each level now takes ~3 h · Dungeon 5 pays ×1,000".
 * `next` is the next dungeon (N+1). It renders nothing while that dungeon is not open (`nextOpen` false), so a room can
 * always mount it and let the rule decide. Prefer `line={softWall(...).line}` (E1b's sentence, rendered verbatim; empty or
 * null renders nothing). The `hours`/`next` form builds the sentence itself, for callers without E1b's read.
 */
export function SoftWallLine(props: { line: string | null | undefined } | { hours: ReactNode; next: number; nextOpen?: boolean; mult?: number }) {
  // E1b's `softWall(...).line`, verbatim: "Each level now takes ~1 h · Dungeon 5 pays ×1,000" or "Dungeon 5 pays ×1,000 — time to move on"
  if ('line' in props) {
    if (!props.line) return null;
    // the "Dungeon N pays ×…" part is drawn heavier, as in the built sentence; the text stays exactly E1b's
    const m = /^(.*?)(Dungeon \d+ pays ×[\d.,KMBTQaiSxpOcND]+)(.*)$/.exec(props.line);
    return <p className="k-softwall">{m ? <>{m[1]}<b>{m[2]}</b>{m[3]}</> : props.line}</p>;
  }
  const { hours, next, nextOpen = true, mult } = props;
  if (!nextOpen) return null;
  return <p className="k-softwall">Each level now takes ~{hours} · <b>Dungeon {next} pays {kitMult(mult ?? ladderStep(next))}</b></p>;
}
export type LockKind = 'grade' | 'level' | 'rank';
/**
 * The lock chip (doc 70 §3.6.4–5), one look for every cap:
 *   grade → "Rare unlocks at Dungeon 5"; level → "Level cap 30 · rises at Dungeon 3"; rank → "Rank cap 3 · rises at Dungeon 5".
 * Or free text: `<LockChip what="Branch Offices open at" dungeon={4} />`.
 */
export function LockChip(props: { kind: 'grade'; grade: string; dungeon: number } | { kind: 'level' | 'rank'; cap: number; dungeon: number } | { kind?: undefined; what: string; dungeon?: ReactNode }) {
  let text: ReactNode;
  if ('what' in props) { const joiner = /\b(at|after)$/i.test(props.what.trim()) ? ' ' : ' · '; text = <>{props.what}{props.dungeon != null && <>{joiner}<b>Dungeon {props.dungeon}</b></>}</>; }
  else if (props.kind === 'grade') text = <>{props.grade[0]!.toUpperCase() + props.grade.slice(1)} unlocks at <b>Dungeon {props.dungeon}</b></>;
  else text = <>{props.kind === 'level' ? 'Level' : 'Rank'} cap {props.cap} · rises at <b>Dungeon {props.dungeon}</b></>;
  return <span className="k-lockchip" data-lock={props.kind}><Icon name="lock" /><span>{text}</span></span>;
}
/**
 * The partners chip for the header and wallet (doc 70 §3.4): "Partners 34 · +102%"; before the first sale "Partners 0 ·
 * offer +34"; before Dungeon 5 "Investors: D5". Tapping opens Silent Partners. `pulse` once when the offer first
 * doubles the bonus (MO3: one attention animation).
 */
export function PartnerChip({ held, bonusPct, offer, open = true, opensAt = 5, onOpen, pulse }: { held: number; bonusPct: number; offer?: number; open?: boolean; opensAt?: number; onOpen?: () => void; pulse?: boolean }) {
  const text = !open ? `Investors: D${opensAt}` : held === 0 && offer != null ? `Partners 0 · offer +${kitNum(offer)}` : `Partners ${kitNum(held)} · +${kitNum(Math.round(bonusPct))}%`;
  return <button type="button" className={cx('k-partners', 'ds-press', pulse && 'is-pulse', !open && 'is-locked')} onClick={onOpen} aria-label={`${text}. Open Silent Partners`}>
    <span aria-hidden="true">{text}</span>
  </button>;
}
/**
 * The Next card (C2): verb + object + cost, one tap. `done` shows "All caught up". The Ready card (L3) is a Next card
 * that outranks every other; use <ReadyCard>.
 */
export function NextCard({ kicker = 'Next', title, meta, icon, go = 'Go', done, onGo, ready }: { kicker?: string; title: ReactNode; meta?: ReactNode; icon?: Art; go?: string; done?: boolean; onGo?: () => void; ready?: boolean }) {
  return <button type="button" className={cx('k-next', 'ds-press', done && 'is-done', ready && 'k-ready')} onClick={onGo} data-ready={ready || undefined}>
    {art(icon, 'k-next-img') ?? <span />}
    <span><span className="k-next-k">{done ? 'All caught up' : kicker}</span><span className="k-next-t">{title}</span>{meta != null && <span className="k-next-m">{meta}</span>}</span>
    {!done && <span className="k-btn k-btn--secondary k-next-go">{go}</span>}
  </button>;
}
/**
 * "Ready for Dungeon 5 · it pays ×1,000" (doc 70 §3.6.6): a Next card that outranks every other suggestion. When it
 * shows (Dungeon N cleared and the full-raid scratch read wins ≥ 60%) is the caller's call until E1b's selector lands.
 */
export function ReadyCard({ dungeon, mult, meta, icon, onGo }: { dungeon: number; mult?: number; meta?: ReactNode; icon?: Art; onGo: () => void }) {
  return <NextCard ready kicker="Ready" title={<>Ready for Dungeon {dungeon} · it pays {kitMult(mult ?? ladderStep(dungeon))}</>} meta={meta} icon={icon} go="Go" onGo={onGo} />;
}

/* ------------------------------------------------------------------------------------------------ sheet */
/**
 * The v2 sheet body for a room's own sheets. Open, close, focus, Back and drag stay with paper.tsx's `<Drawer>` (the
 * overlay queue and the back stack live there); the v2 look of every Drawer comes from shell/v2-shell.css. Put this inside a
 * Drawer for the standard layout: one line of why, the content, one primary, at most one secondary (LANGUAGE §4 Sheet).
 */
export function SheetBody({ why, children, primary, secondary }: { why?: ReactNode; children?: ReactNode; primary?: ReactNode; secondary?: ReactNode }) {
  return <div className="k-sheet-body">
    {why != null && <p className="k-why">{why}</p>}
    {children}
    {(primary != null || secondary != null) && <div className="k-sheet-act">{primary}{secondary}</div>}
  </div>;
}
/** A first-time explainer card in the v2 look (gold frame): a kicker, the text, Got it. */
export function ExplainerCard({ kicker = 'New policy', children, onDone, more }: { kicker?: string; children: ReactNode; onDone: () => void; more?: ReactNode }) {
  return <div className="k-explainer"><span className="k-next-k">{kicker}</span><div className="k-explainer-text">{children}</div>
    <div className="k-sheet-act"><KitButton variant="primary" onClick={onDone}>Got it</KitButton>{more}</div></div>;
}

/* ------------------------------------------------------------------------------------------------ street */
/** A dark arrow square for walking the Town street (‹ ›). */
export function StreetArrow({ dir, label, onClick, dot, count, disabled }: { dir: 'prev' | 'next'; label: string; onClick: () => void; dot?: boolean;
  /** to-dos that way: a mustard pill on the arrow (town-d); include the count in `label` for screen readers */ count?: number;
  /** at the first or last place: dimmed, aria-disabled, the tap does nothing */ disabled?: boolean }) {
  return <button type="button" className="k-arrow ds-press" data-dir={dir} aria-label={label} aria-disabled={disabled || undefined} onClick={() => { if (!disabled) onClick(); }}>
    <Icon name={dir === 'prev' ? 'back' : 'next'} />{dot && !count && <span className="ds-badge ds-badge--dot" aria-hidden="true" />}
    {!!count && <span className="k-arrow-count" aria-hidden="true">{count}</span>}
  </button>;
}
/** The place card at the bottom of the street: the place name, one status line, an extra line, the deep-red "Go in". */
export function PlaceCard({ name, line, extra, go = 'Go in', onGo, titleId }: { name: ReactNode; line?: ReactNode; extra?: ReactNode; go?: string; onGo: () => void; titleId?: string }) {
  return <section className="k-place" aria-labelledby={titleId}>
    <div className="k-place-text"><h2 id={titleId}>{name}</h2>{line != null && <p>{line}</p>}{extra != null && <div className="k-place-extra">{extra}</div>}</div>
    <KitButton variant="primary" onClick={onGo}>{go}</KitButton>
  </section>;
}
/** The street head: "Main Street", "2 of 14 · 5 to do", Directory (outlined). */
export function StreetHead({ title, sub, action, level = 2 }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; level?: 1 | 2 | 3 }) {
  return <RoomHead title={title} sub={sub} actions={action} className="k-head--street" level={level} />;
}
