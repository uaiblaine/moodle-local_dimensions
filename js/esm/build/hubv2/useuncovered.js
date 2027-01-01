import{useEffect as f,useRef as u}from"react";/**
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes: what the person moves after that stays where they put it, however tall the thing grows.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=(e,o)=>{const r=u(o);r.current=o,f(()=>{const{show:t,leaves:n,whole:i,fit:s,bring:l}=r.current;e!==null&&(t(),!n()&&(i()?s():l()))},[e])};export{c as useUncovered};
