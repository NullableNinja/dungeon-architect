/**
 * M7 regions: display roles for the home district, each region's district and its rival (H1). Role-only labels, no
 * invented canon (the lead's M8 ruling via S7); art ids are placeholders; the numbers are Q2's (ENTERPRISE.regions). Art ids are the
 * Town facades S7's region map draws; a missing seal draws a plain one.
 */
export const HOME = { id: 'home', company: 'Your company', name: 'Your street', art: 'headoffice' } as const;

export interface RegionRoles { district: string; rival: string; art: string; seal?: string }
/** By region id (ENTERPRISE.regions). A region missing here reads with its ids. */
export const REGION_ROLES: Record<string, RegionRoles> = {
  r2: { district: 'Second district', rival: 'The second district\u2019s rival firm', art: 'tempagency', seal: 'holdings' },
  r3: { district: 'Third district', rival: 'The third district\u2019s rival firm', art: 'clinic', seal: 'brimstone' },
  r4: { district: 'Fourth district', rival: 'The fourth district\u2019s rival firm', art: 'treasury', seal: 'spire' },
  r5: { district: 'Fifth district', rival: 'The fifth district\u2019s rival firm', art: 'mergers', seal: 'slagworks' },
  r6: { district: 'Sixth district', rival: 'The sixth district\u2019s rival firm', art: 'mergers' },
};
