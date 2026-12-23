// v1.0 UX pass 2 (readiness #13, C12 copy bugs): small text helpers so names read right mid-sentence. Presentation only.
import { CONTENT } from '../../engine/content';
import { CONTENT05 } from '../../engine/content05';
import type { RaidState } from '../../engine/raid';

/** "the Copy Room", never "the The Copy Room": a name that already starts with an article keeps it (lower case). */
export function theName(name: string): string {
  return /^the\s/i.test(name) ? `the ${name.slice(4)}` : `the ${name}`;
}
/** A party name inside a sentence: "Repelled a quartet of…", "Repelled the Rival Interns" (never "Repelled A quartet"). */
export function midSentence(name: string): string {
  return /^(A|An|The)\s/.test(name) ? name[0]!.toLowerCase() + name.slice(1) : name;
}
/** "Chain Lightning ×2, Iron Skin and 1 more": repeats counted, never listed twice. */
export function countedList(items: readonly string[], shown = 2): string {
  const counts = new Map<string, number>();
  for (const x of items) counts.set(x, (counts.get(x) ?? 0) + 1);
  const parts = [...counts].map(([x, k]) => (k > 1 ? `${x} ×${k}` : x));
  if (parts.length <= shown) return parts.length === 2 ? `${parts[0]} and ${parts[1]}` : parts.join('');
  return `${parts.slice(0, shown).join(', ')} and ${parts.length - shown} more`;
}

const className = (id: string) => CONTENT.adventurers.classes.find(c => c.id === id)?.name ?? id;
/**
 * The Incident Report's "Purpose of visit" (DANA-17). A champion leads a party drawn from a generic "who" line ("A rogue
 * who claims to be an auditor") that may not include the champion's class, so the line names the leader first.
 */
export function purposeOfVisit(r: RaidState): string {
  const goal = r.info.goal;
  if (!r.info.champion || r.info.story) return goal;
  const lead = r.heroes[0];
  if (!lead) return goal;
  const cls = className(lead.classId);
  const who = CONTENT05.parties.who.find(w => goal.startsWith(w.text));
  if (who && who.classes.includes(lead.classId)) return goal;
  return `${lead.name}, a ${cls}, leads the way. Along for the ride: ${midSentence(goal)}`;
}
