/** Live events · the bin icon the eager sticker decor draws (split from icons.tsx so the entry stays small). */
import { eventArt, type EventArtId } from './art';
const Art = ({ id, size }: { id: EventArtId; size: number }) => { const url = eventArt(id); return url ? <img className="le-i" src={url} width={size} height={size} alt="" aria-hidden="true" draggable={false} /> : null; };
export function BinIcon({ size = 18, jackpot = false, art }: { size?: number; jackpot?: boolean; art?: EventArtId }) {
  if (art && eventArt(art)) return <Art id={art} size={size} />;
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.5 13h-11z" fill={jackpot ? '#f2b33d' : '#f4ecd8'} stroke="#3b2a14" strokeWidth="1.5" strokeLinejoin="round" /><path d="M4 7h16M9 4h6" stroke="#3b2a14" strokeWidth="1.5" strokeLinecap="round" /><path d="M9 11l1 6M15 11l-1 6M12 11v6" stroke="#3b2a14" strokeWidth="1" /></svg>;
}
