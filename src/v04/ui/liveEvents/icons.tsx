/** Live events · icons: the delivered art (art.ts) when its file exists, else a plain stand-in SVG (no text). */
import { eventArt, type EventArtId } from './art';
const Art = ({ id, size }: { id: EventArtId; size: number }) => { const url = eventArt(id); return url ? <img className="le-i" src={url} width={size} height={size} alt="" aria-hidden="true" draggable={false} /> : null; };
export function BpIcon({ size = 18 }: { size?: number }) {
  if (eventArt('icon-brownie_point')) return <Art id="icon-brownie_point" size={size} />;
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 16.9 6.3 20l1.2-6.4L2.8 9.2l6.4-.8z" fill="#f2b33d" stroke="#5a3b12" strokeWidth="1.4" strokeLinejoin="round" /></svg>;
}
export function TicketIcon({ size = 18 }: { size?: number }) {
  if (eventArt('icon-raffle_ticket')) return <Art id="icon-raffle_ticket" size={size} />;
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z" fill="#e8574a" stroke="#5a1f1a" strokeWidth="1.4" strokeLinejoin="round" /><path d="M14 7v10" stroke="#fff" strokeDasharray="2 2" /></svg>;
}
export function TapeIcon({ size = 18 }: { size?: number }) {
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="1.5" fill="#c8312b" stroke="#4d1410" strokeWidth="1.4" /><path d="M7 8v8M11 8v8M15 8v8" stroke="#ffb3a8" strokeWidth="1" /></svg>;
}
export function BinIcon({ size = 18, jackpot = false, art }: { size?: number; jackpot?: boolean; art?: EventArtId }) {
  if (art && eventArt(art)) return <Art id={art} size={size} />;
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.5 13h-11z" fill={jackpot ? '#f2b33d' : '#f4ecd8'} stroke="#3b2a14" strokeWidth="1.5" strokeLinejoin="round" /><path d="M4 7h16M9 4h6" stroke="#3b2a14" strokeWidth="1.5" strokeLinecap="round" /><path d="M9 11l1 6M15 11l-1 6M12 11v6" stroke="#3b2a14" strokeWidth="1" /></svg>;
}
export function BagIcon({ size = 18 }: { size?: number }) {
  if (eventArt('icon-swag_bag')) return <Art id="icon-swag_bag" size={size} />;
  return <svg className="le-i" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14l-1 11H6z" fill="#d23a5a" stroke="#4a1020" strokeWidth="1.4" strokeLinejoin="round" /><path d="M9 9a3 3 0 016 0" stroke="#4a1020" strokeWidth="1.4" fill="none" /></svg>;
}
