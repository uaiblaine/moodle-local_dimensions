import{useEffect as p,useRef as i}from"react";/**
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes, and that is one for as long as its mode lasts, wherever it stands: in a strip over both
 * panes, over the map alone, at a narrow page's foot. What the person moves after that stays where they put it, however tall the
 * thing grows. Once it stands elsewhere by another view, a card in sight that it comes to lie on is brought from under it, and
 * nothing else moves.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=(e,n,l)=>{const o=i(l);o.current=l;const r=i(null);p(()=>{const{show:u,leaves:s,whole:c,fit:f,bring:v,covers:a}=o.current;if(e===null&&(r.current=null),e===null||n===null)return;const t=r.current!==e;r.current=e,n==="map"&&(t&&u(),!s()&&(c()?f():(t||a())&&v()))},[e,n])};export{w as useUncovered};
