import type { ReactNode } from 'react';
import { AtlasArt, eventArt, doctrineArt } from './V03Art';
import { PaperArt } from './Board';
import { incidentReceipt, offerArtIndex } from './encounterPresentation';
import type { QuarterOffer, QuarterState } from './engine/quarter';

export function IncidentReveal({ offer, incident, region }: {offer: QuarterOffer; incident: number;region?:string}) {
  if (offer.kind === 'starter-build') return null;
  return <div className="incident-reveal">
    <div className="incident-illustration" aria-hidden="true"><span className="reveal-spark spark-left">✦</span>{region?<AtlasArt {...(offer.kind==='doctrine'?doctrineArt(offer.options[0]?.id.split(':').at(-1)??''):eventArt(offer.options.find(o=>o.id.startsWith('event:'))?.id.split(':')[1]??offer.kind,incident))}/>:<PaperArt index={offerArtIndex(offer)}/>}<span className="reveal-spark spark-right">✧</span></div>
    <div className="incident-reveal-copy"><span>INCIDENT {incident}</span><h3>{offer.title}</h3><p>{offer.description}</p></div>
  </div>;
}

function ResourceDelta({label, value, unit, image}: {label:string;value:number|null;unit:string;image:number}) {
  if (value===null) return null;
  return <div className="receipt-delta"><PaperArt index={image}/><div><span>{label}</span><strong className={value>0?'positive':value<0?'negative':''}>{value>0?'+':''}{value} {unit}</strong></div></div>;
}

export function IncidentResult({quarter, onContinue, loot}: {quarter:QuarterState;onContinue:()=>void;loot?:ReactNode}) {
  const receipt=incidentReceipt(quarter);
  if (!receipt) return null;
  const {offer,record,selected,goldDelta,coreDelta,art}=receipt;
  const declined=selected?.id==='skip'||selected?.id.endsWith(':decline');
  return <section className="incident-result" aria-label="Incident result">
    <div className="receipt-hero">
      <div className="receipt-icon">{quarter.run.shiftPlan?<AtlasArt {...eventArt(offer.options.find(o=>o.id.startsWith('event:'))?.id.split(':')[1]??offer.kind,record.incident)}/>:<PaperArt index={art}/>}</div>
      <div className="receipt-stamp">{declined?'FILED':goldDelta!==null&&goldDelta<0&&selected?.id.endsWith(':accept')?'RESOLVED':'COMPLETE'}</div>
      <p>INCIDENT {record.incident} · {offer.title}</p>
      <h3>{selected?.label ?? offer.title}</h3>
    </div>
    <p className="receipt-description" role="status">{record.description}</p>
    <div className="receipt-deltas">
      <ResourceDelta label={quarter.run.shiftPlan?"Net incident gold (incl. doctrine)":"Gold change"} value={goldDelta} unit="g" image={9}/>
      <ResourceDelta label="Core change" value={coreDelta} unit="HP" image={0}/>
    </div>
    <div className="receipt-totals"><span>Run gold <b>{record.gold}g</b></span><span>Core <b>{record.coreHp}/{quarter.run.core.maxHp}</b></span></div>
    {loot}
    <button className="primary-action" type="button" onClick={onContinue}>Back to dungeon ›</button>
  </section>;
}
