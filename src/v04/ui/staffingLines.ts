/**
 * v1.0 S3 (bundle split, K1 and S7's proposal, scheduled by I1): the Staffing plan's shared copy as a leaf module with no
 * imports, so the Temp Agency chip can use it without pulling the whole StaffingPlan module into the entry chunk.
 */

/** The idle count line used on Home (the Temp Agency chip) and in the Staffing plan. */
export const idleLine = (k: number) => `${k} idle monster${k === 1 ? '' : 's'}: staff them first`;
