// Competitor Analysis v2, phase P9 (docs/58 §9.3): the Liaison wall on HQ › Company, looks only. Trophy Wall (li_2):
// each beaten rival's logo (CA-1's stickers) as a trophy beside the Nemesis trophy. Headhunting (li_5): a defector's
// look from each beaten rival, on file here (never a Case Files card, so it pays nothing). Annual Review (li_6): a
// framed certificate of your best day at each rival. Its own chunk; inline styles (the mode's sheet is not loaded here).
import type { CSSProperties } from 'react';
import type { CompanyState } from '../../engine/company';
import { RIVALS } from '../../engine/siteVisitRivals';
import { hasNode, headhunted, rivalsBeaten } from '../../engine/siteVisitMeta';
import { pickAppearance } from '../../engine/appearances';
import { classText } from '../../engine/content';
import { CharacterSprite } from '../art05';
import { RivalLogo } from './visitArt';

const card: CSSProperties = { margin: '8px 0', padding: '10px 12px', borderRadius: 12, background: '#F8F1E3', color: '#23304B', border: '2px solid #C89B6A', boxShadow: '0 3px 0 rgba(0,0,0,.3)' };
const h: CSSProperties = { margin: '0 0 6px', font: '400 1.0625rem/1.1 Anton, Impact, sans-serif', letterSpacing: '.4px' };
const small: CSSProperties = { display: 'block', font: '700 0.75rem/1.25 Nunito, system-ui, sans-serif', color: '#5a6178' };
export function LiaisonWall({ company }: { company: CompanyState }) {
  const d = company.siteVisits;
  const beaten = rivalsBeaten(d);
  const rivals = RIVALS.filter(r => beaten.includes(r.chapter));
  const hunted = headhunted(company);
  return <section aria-label="Competitor Analysis: the Liaison wall" data-liaison-wall>
    {hasNode(d, 'li_2') && <div style={card} data-trophy-wall>
      <h3 style={h}>Trophy Wall</h3>
      {rivals.length ? <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, listStyle: 'none', margin: 0, padding: 0 }}>
        {rivals.map(r => <li key={r.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 64 }} aria-label={`Trophy: ${r.name}, CEO beaten`}><RivalLogo rival={r} size={48} /><span style={{ ...small, textAlign: 'center' }} aria-hidden="true">{r.short}</span></li>)}
      </ul> : <span style={small}>Beat a rival&rsquo;s CEO to hang its logo here.</span>}
    </div>}
    {hasNode(d, 'li_5') && <div style={card} data-headhunted>
      <h3 style={h}>Headhunted</h3>
      {hunted.length ? <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, listStyle: 'none', margin: 0, padding: 0 }}>
        {hunted.map(x => { const r = RIVALS.find(k => k.chapter === x.chapter)!; return <li key={x.chapter} style={{ width: 72, textAlign: 'center' }} aria-label={`A ${classText(x.cls).name} who defected from ${r.name}`}>
          <span style={{ display: 'block', width: 64, height: 64, margin: '0 auto', background: '#E9CF8F', borderRadius: 8, border: '2px solid #23304B' }} aria-hidden="true"><CharacterSprite look={pickAppearance(x.cls, x.key)} classId={x.cls} /></span>
          <span style={small} aria-hidden="true">From {r.short}</span></li>; })}
      </ul> : <span style={small}>Each rival beaten sends you a defector&rsquo;s file. Looks only.</span>}
    </div>}
    {hasNode(d, 'li_6') && <div style={{ ...card, border: '4px double #b07a10', background: '#FFFAF0' }} data-annual-review>
      <h3 style={{ ...h, textAlign: 'center' }}>Annual Review: Competitor Analysis</h3>
      <span style={{ ...small, textAlign: 'center', marginBottom: 6 }}>Certified: your best day at each rival.</span>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
        {RIVALS.map(r => <li key={r.id} style={{ font: '800 0.8125rem/1.3 Nunito, system-ui, sans-serif' }}>{r.short}: {d?.best[String(r.chapter)] ? `day ${d.best[String(r.chapter)]}` : '\u2013'}</li>)}
      </ul>
    </div>}
  </section>;
}
