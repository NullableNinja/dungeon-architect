/**
 * M7 regions: display roles for the home district, each region's district and its rival (H1). PLACEHOLDER names and art
 * ids, roles only until the narrative author names them; the numbers are Q2's (ENTERPRISE.regions). Art ids are the
 * Town facades S7's region map draws; a missing seal draws a plain one.
 */
export const HOME = { id: 'home', company: 'Your company', name: 'Home Street', art: 'headoffice' } as const;

export interface RegionRoles { district: string; rival: string; art: string; seal?: string }
/** By region id (ENTERPRISE.regions). A region missing here reads with its ids. */
export const REGION_ROLES: Record<string, RegionRoles> = {
  r2: { district: 'District 2', rival: 'The District 2 Rival', art: 'tempagency', seal: 'holdings' },
  r3: { district: 'District 3', rival: 'The District 3 Rival', art: 'clinic', seal: 'brimstone' },
  r4: { district: 'District 4', rival: 'The District 4 Rival', art: 'treasury', seal: 'spire' },
  r5: { district: 'District 5', rival: 'The District 5 Rival', art: 'mergers', seal: 'slagworks' },
  r6: { district: 'District 6', rival: 'The District 6 Rival', art: 'mergers' },
};
