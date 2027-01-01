import{useEffect as w,useRef as l}from"react";/**
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes, and that is one for as long as its mode lasts, wherever it stands: in a strip over both
 * panes, over the map alone, at a narrow page's foot. What the person moves after that stays where they put it, however tall the
 * thing grows. Once it stands elsewhere by another view, the current card, or the first ones of the map the first time it comes
 * over that, are brought from under it where it comes to lie on them, and nothing else moves.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=(r,e,o)=>{const i=l(o);i.current=o;const n=l(null),t=l(null);w(()=>{const{show:c,leaves:f,whole:v,fit:a,bring:p,covers:b}=i.current;if(r===null&&([n.current,t.current]=[null,null]),r===null||e===null)return;const u=n.current!==r;if(n.current=r,e!=="map")return;const s=t.current!==r;t.current=r,u&&c(),!f()&&(v()?a():(u||b(s))&&p(s))},[r,e])};export{h as useUncovered};
