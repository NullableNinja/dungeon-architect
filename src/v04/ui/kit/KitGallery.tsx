// The kit gallery (K1): every v2 kit piece, and Tommy's three mock-ups (Gear, Crew, Town street) rebuilt from the kit
// inside the live shell's frame, at 390×844. Dev only: open /src/v04/ui/kit/gallery.html?screen=gear|crew|town|parts
// on the Vite dev server. It is also rendered by tests/k1-kit.test.tsx. Sample values are fixed, not game state.
import { useState, type ReactNode } from 'react';
import { v05File } from '../artFiles';
import { Icon } from '../system/primitives';
import {
  Chip, ChipRow, DetailPanel, DisplayHeading, FootBar, IconButton, ItemTile, KitBar, KitButton, KitDefend, KitHeader, LockChip, MenuButton, NextCard, Panel,
  Num, PaperTabs, PartnerChip, PlaceCard, PortraitCard, PortraitGrid, RankRing, RarityWord, ReadyCard, RoomHead, Section, SoftWallLine, StreetArrow, StreetHead, TileGrid, TitleBar,
  ToolRow, WalletPill, type BarSlot, type KitBarTab, type KitRarity,
} from './index';

const ui = (id: string) => v05File('ui', id);
const gear = (id: string) => v05File('gear', id);
const mon = (id: string) => v05File('monsters', id);

export const KIT_SCREENS = ['parts', 'gear', 'crew', 'town'] as const;
export type KitScreen = typeof KIT_SCREENS[number];

const TABS: KitBarTab[] = [
  { id: 'town', label: 'Town', icon: v05File('town', 'tavern-base') ?? ui('ui-company') },
  { id: 'dungeons', label: 'Dungeons', icon: ui('ui-dungeons') },
  { id: 'crew', label: 'Crew', icon: ui('ui-crew') },
  { id: 'gear', label: 'Gear', icon: ui('ui-blacksmith') },
  { id: 'hq', label: 'HQ', icon: ui('ui-company'), dot: true },
];

/** The live shell's frame: header, the inset paper panel, the dark bar (same classes as V04App, so the same skin). */
function Shell({ active, gold, second, children, title }: { active?: BarSlot; gold: string; second: [string, string, string]; children: ReactNode; title?: ReactNode }) {
  const [tab, setTab] = useState<BarSlot | undefined>(active);
  return <main className="v4-app ds-app k-gallery-app" data-kit-shell>
    <KitHeader
      rank={<RankRing rank={7} progress={0.62} pin={ui('rank-rank_7')} label="Rank 7. Open Company" onOpen={() => {}} />}
      pills={<>
        <WalletPill currency="gold" icon={ui('ui-gold')} value={gold} label={`Gold ${gold}. Open the wallet`} onOpen={() => {}} />
        <WalletPill currency={second[0]} icon={second[1]} value={second[2]} label={`${second[0]} ${second[2]}. Open the wallet`} onOpen={() => {}} />
      </>}
      menu={<MenuButton onOpen={() => {}} />} />
    <div className={`v4-content k-gallery-body${active === 'town' ? ' is-town' : ''}`}>{title}{children}</div>
    <KitBar tabs={TABS} active={tab} onGo={setTab} defend={<KitDefend status="Risky" onDefend={() => {}} />} />
  </main>;
}

function GearMock() {
  const [tab, setTab] = useState<'inv' | 'forge' | 'treasury'>('inv');
  const [filter, setFilter] = useState('all');
  const [pick, setPick] = useState(0);
  const items: { art: string; lv: number; r: KitRarity; wearer?: string; name: string }[] = [
    { art: 'weapon_bow_01', lv: 21, r: 'mythic', name: 'Performance Bow' },
    { art: 'armor_gauntlets_02', lv: 47, r: 'legendary', wearer: 'banshee_receptionist_01', name: 'Grip Gloves' },
    { art: 'trinket_abacus_01', lv: 47, r: 'legendary', wearer: 'imp_marketing_a_01', name: 'Abacus' },
    { art: 'weapon_scepter_02', lv: 46, r: 'legendary', wearer: 'djinn_concierge_01', name: 'Scepter' },
    { art: 'armor_boots_03', lv: 46, r: 'legendary', wearer: 'goblin_grunt_a_01', name: 'Boots' },
    { art: 'trinket_stamp_01', lv: 46, r: 'epic', wearer: 'gremlin_it_01', name: 'Stamp' },
    { art: 'trinket_stamp_02', lv: 46, r: 'epic', wearer: 'chimera_liaison_01', name: 'Stamp' },
    { art: 'weapon_spear_01', lv: 46, r: 'rare', wearer: 'beholder_auditor_01', name: 'Spear' },
    { art: 'weapon_dagger_02', lv: 45, r: 'rare', wearer: 'hellhound_courier_01', name: 'Dagger' },
    { art: 'armor_helm_01', lv: 45, r: 'uncommon', wearer: 'gargoyle_night_guard_01', name: 'Helm' },
    { art: 'trinket_mug_02', lv: 45, r: 'uncommon', name: 'Mug' },
    { art: 'armor_coat_01', lv: 45, r: 'common', wearer: 'dragon_cfo_01', name: 'Coat' },
  ];
  const it = items[pick]!;
  return <Shell active={undefined} gold="702.7K" second={['gems', ui('stat-gems') ?? '', '2,785']}
    title={<TitleBar back="Town" onBack={() => {}} title="Gear" onHelp={() => {}} help="How Gear works" />}>
    <PaperTabs label="Gear" value={tab} onChange={setTab} items={[{ id: 'inv', label: 'Inventory' }, { id: 'forge', label: 'Forge' }, { id: 'treasury', label: 'Treasury' }]} />
    <ToolRow count="200 / 200 items · Full"><KitButton variant="outline">Equip best</KitButton><IconButton label="More">•••</IconButton></ToolRow>
    <ChipRow label="Show">{['all', 'weapon', 'armor', 'trinket'].map(f => <Chip key={f} pressed={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : f[0]!.toUpperCase() + f.slice(1)}</Chip>)}<Chip menu>Rarity</Chip></ChipRow>
    <TileGrid label="Items">{items.map((x, i) => <ItemTile key={i} art={gear(x.art) ?? ''} level={x.lv} rarity={x.r} name={x.name} wearer={x.wearer ? <span className="k-strip" style={{ backgroundImage: `url("${mon(x.wearer)}")` }} /> : undefined}
      selected={i === pick} onClick={() => setPick(i)} />)}</TileGrid>
    <DetailPanel docked art={gear(it.art) ?? ''} rarity={it.r} name={it.name} titleId="k-detail-t"
      meta={<><RarityWord rarity={it.r} /> · Lv {it.lv} · In storage</>}
      stats={[{ label: 'ATK', from: '+99', to: '+102', color: 'atk' }, { label: 'SPD', from: '+69', to: '+71', color: 'spd' }]}
      affix={<>Affix <b>+20 SPD</b></>}
      action={<KitButton variant="primary" sub={<><img src={ui('ui-gold')} alt="" />44 gold</>}>Upgrade</KitButton>}>
      <SoftWallLine hours="3 h" next={5} />
    </DetailPanel>
  </Shell>;
}

function CrewMock() {
  const [sel, setSel] = useState<number | null>(null);
  const crew: [string, string, number, string, string, string][] = [
    ['Rivet', 'brimstone_golem_doorman_01', 26, 'Tank', '30.0K', '#c9d6b4'], ['Crumple', 'banshee_receptionist_02', 32, 'Tank', '28.0K', '#b6d3e6'],
    ['Gronk', 'goblin_grunt_a_02', 32, 'Bruiser', '20.9K', '#e0c9c9'], ['Nubbin', 'cultist_compliance_officer_01', 25, 'Support', '20.8K', '#cfc7e0'],
    ['Carol', 'gremlin_it_02', 30, 'Tank', '19.8K', '#e6d6b0'], ['Flicker', 'djinn_concierge_02', 32, 'Caster', '17.9K', '#d4c8e6'],
    ['Munch', 'goblin_grunt_b_01', 20, 'Bruiser', '17.2K', '#c9d6b4'], ['Murk', 'goblin_shaman_a_01', 12, 'Caster', '17.0K', '#e6d6b0'],
    ['Beulah', 'hellhound_courier_02', 31, 'Bruiser', '16.9K', '#e0c9c9'],
  ];
  return <Shell active="crew" gold="911.9K" second={['souls', ui('ui-souls') ?? '', '211']}>
    <RoomHead title="Crew" sub="30 staff · 30 on duty · 0 idle"
      actions={<><KitButton variant="secondary" icon={ui('ui-tavern')}>Hire</KitButton><IconButton round label="Crew menu"><Icon name="menu" /></IconButton></>} />
    <ChipRow label="Sort and select"><Chip menu icon={<Icon name="menu" />}>All 30</Chip><Chip menu>Power</Chip><Chip pressed={sel !== null} icon={<Icon name="check" />} onClick={() => setSel(s => (s === null ? 0 : null))}>Select</Chip></ChipRow>
    <PortraitGrid label="Crew">{crew.map(([n, look, lv, role, pow, tint], i) =>
      <PortraitCard key={n} art={mon(look) ?? ''} cover="strip" tint={tint} tag="D13" name={n} meta={`Lv ${lv} · ${role}`} power={pow} foot={i === 7 ? 'Idle' : 'D13'} idle={i === 7}
        selected={sel === null ? undefined : sel === i} onClick={() => sel !== null && setSel(i)} />)}</PortraitGrid>
    <FootBar count="72" label="empty posts"><KitButton variant="primary">Fill every post</KitButton></FootBar>
  </Shell>;
}

function TownMock() {
  return <Shell active="town" gold="2.8M" second={['souls', ui('ui-souls') ?? '', '29']}>
    <div className="k-gallery-street">
      <StreetHead title="Main Street" sub="2 of 14 · 5 to do" action={<KitButton variant="outline">Directory</KitButton>} />
      <div className="k-gallery-scene">
        <img src={v05File('town', 'tavern-base')} alt="" />
        <div className="k-gallery-arrows"><StreetArrow dir="prev" label="Previous place: Forge" onClick={() => {}} /><StreetArrow dir="next" label="Next place: Treasury" onClick={() => {}} dot /></div>
      </div>
      <div className="k-gallery-place"><PlaceCard name="Tavern" line="3 candidates · from 7.9K gold" extra={<><img src={ui('ui-tavern')} alt="" />5 vouchers</>} onGo={() => {}} titleId="k-place-t" /></div>
    </div>
  </Shell>;
}

function Parts() {
  const [tab, setTab] = useState<'a' | 'b' | 'c'>('a');
  const [chip, setChip] = useState(0);
  return <div className="k-gallery-parts k-frame">
    <Panel inset className="k-gallery-sheet" aria-label="Kit parts">
      <RoomHead title="The v2 kit" sub="K1 · every piece, live" actions={<IconButton label="How the kit works">?</IconButton>} />
      <div className="k-gallery-pad">
        <Section title="Headings"><DisplayHeading level={2}>Room title</DisplayHeading><DisplayHeading level={3} size="title">Item name</DisplayHeading><DisplayHeading level={3} size="h1">Primary label</DisplayHeading></Section>
        <Section title="Buttons" aside="one red primary per screen">
          <div className="k-gallery-row"><KitButton variant="primary">Go in</KitButton><KitButton variant="primary" sub="44 gold">Upgrade</KitButton></div>
          <div className="k-gallery-row"><KitButton variant="secondary" icon={ui('ui-tavern')}>Hire</KitButton><KitButton variant="outline">Equip best</KitButton><KitButton variant="outline" reason="Nothing to equip">Select</KitButton></div>
        </Section>
        <Section title="Tabs and chips">
          <PaperTabs label="Example" value={tab} onChange={setTab} items={[{ id: 'a', label: 'Inventory' }, { id: 'b', label: 'Forge', badge: true }, { id: 'c', label: 'Treasury' }]} />
          <ChipRow label="Filter">{['All', 'Weapon', 'Armor'].map((c, i) => <Chip key={c} pressed={chip === i} onClick={() => setChip(i)}>{c}</Chip>)}<Chip menu>Rarity</Chip></ChipRow>
        </Section>
        <Section title="Tiles" aside="rarity letters C U R E L M A">
          <TileGrid label="Rarities">{(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd'] as KitRarity[]).map((r, i) =>
            <ItemTile key={r} art={gear(['weapon_sword_wood_01', 'armor_hat_01', 'trinket_ring_02', 'weapon_staff_02', 'armor_crown_03', 'weapon_bow_03', 'trinket_piggy_bank_03'][i]!) ?? ''} level={10 + i * 6} rarity={r} name={r} selected={i === 5} />)}</TileGrid>
        </Section>
        <Section title="The ladder" aside="doc 70 §3.6 display rules">
          <SoftWallLine hours="3 h" next={5} />
          <div className="k-gallery-row"><LockChip kind="grade" grade="rare" dungeon={5} /><LockChip kind="level" cap={30} dungeon={3} /><LockChip kind="rank" cap={3} dungeon={5} /></div>
          <div className="k-gallery-row"><PartnerChip held={34} bonusPct={102} /><PartnerChip held={0} bonusPct={0} offer={34} /><PartnerChip held={0} bonusPct={0} open={false} /></div>
          <p className="k-gallery-nums">{[999, 15_000, 1.5e6, 1.5e9, 1.5e12, 1.5e15, 1.5e33, 1.5e36].map(n => <Num key={n} value={n} />)}</p>
          <ReadyCard dungeon={5} meta="Your crew wins 87% of scratch raids there" icon={ui('ui-dungeons')} onGo={() => {}} />
          <NextCard title="Collect 1.2K gold at the Treasury" meta="Ready now" icon={ui('emblem-goal_now')} onGo={() => {}} />
          <NextCard done title="A good place to stop." />
        </Section>
      </div>
      <FootBar count="276" label="open posts"><KitButton variant="primary">Fill</KitButton></FootBar>
    </Panel>
  </div>;
}

export function KitGallery({ screen }: { screen: KitScreen }) {
  return screen === 'gear' ? <GearMock /> : screen === 'crew' ? <CrewMock /> : screen === 'town' ? <TownMock /> : <Parts />;
}
