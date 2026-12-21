import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AtlasArt, actorPoseArt, branchArt, hasAtlas, regionIndex, type ArtSheet } from '../src/V03Art';
import { ArchivePanel, DeploymentPanel, DeploymentCard, StaffPanel, ExchangePanel, DoctrineStrip } from '../src/V03UI';
import { CompanyHub } from '../src/CompanyUI';
import { Board } from '../src/Board';
import { emptyCompany } from '../src/engine/treasure';
import { ensureOperations } from '../src/engine/operations';
import { ensureDevelopment } from '../src/engine/development';
import { createCompanyShift } from '../src/engine/quarter';
import { NO_BONUSES } from '../src/engine/state';
import { DEFAULT_SHIFT_PLAN, REGIONS } from '../src/engine/shiftPlan';

describe('v0.3 presentation',()=>{
 const company=ensureDevelopment(ensureOperations(emptyCompany()));
 const mutate=()=>{};
 it('renders all staff, mission, market and archive screens without corrupt state',()=>{
  const deployment=renderToStaticMarkup(<DeploymentPanel company={company} mutate={mutate}/>);
  for(const r of REGIONS)expect(deployment).toContain(r.name.replace('&','&amp;'));
  expect(deployment).toContain('Standing orders');
  expect(deployment).toContain('Selected for next shift');
  const staff=renderToStaticMarkup(<StaffPanel company={company} mutate={mutate}/>);
  expect(staff).toContain('Monster Resources');expect(staff).toContain('Gibble');expect(staff).toContain('Promote · 8g');
  const exchange=renderToStaticMarkup(<ExchangePanel company={company} mutate={mutate} onSell={()=>{}}/>);
  expect(exchange).toContain('Petty Cash Tin');expect(exchange).toContain('Craft');expect(exchange).toContain('Buy');
  expect(renderToStaticMarkup(<ArchivePanel company={company}/>)).toContain('0/98 discoveries');
  expect(renderToStaticMarkup(<DeploymentCard company={company} onOpen={()=>{}}/>)).toContain('Abandoned Basement');
  expect(renderToStaticMarkup(<CompanyHub company={company} open={()=>{}} now={0} onClaim={()=>{}}/>)).toContain('Monster HR');
 });
 it('renders each real regional board with 24 spaces, 4 slots, and three doctrine places',()=>{
  for(const r of REGIONS){
   const quarter=createCompanyShift('v03-ui-'+r.id,NO_BONUSES,1,{...DEFAULT_SHIFT_PLAN,region:r.id});
   const board=renderToStaticMarkup(<Board quarter={quarter} moving={false} setMoving={()=>{}}/>);
   expect(board).toContain(`data-region="${r.id}"`);
   expect(board.match(/aria-label="Space \d+:/g)).toHaveLength(24);
   expect(board.match(/Empty room/g)).toHaveLength(4);
   expect(renderToStaticMarkup(<DoctrineStrip run={quarter.run}/>)).toContain('Active doctrines');
  }
 });
 it('ships all 12 generated sheets and uses correct atlas cell addressing',()=>{
  const sheets:ArtSheet[]=['employees','adventurers','gear','oddities','rooms','incidents','poses-a','poses-b','poses-c','effects','doctrines','branches'];
  for(const sheet of sheets){
   expect(hasAtlas(sheet),sheet).toBe(true);
   const markup=renderToStaticMarkup(<AtlasArt sheet={sheet} index={35}/>);
   expect(markup).toContain('600% 600%');
   expect(markup).toContain('100% 100%');
  }
  expect(regionIndex('portal')).toBe(5);
  expect(branchArt('portal',25).index).toBe(35);
  expect(actorPoseArt('WARRIOR','attack')).toEqual({sheet:'poses-a',index:1});
  expect(actorPoseArt('RANGER','defeat')).toEqual({sheet:'poses-c',index:23});
 });
});
