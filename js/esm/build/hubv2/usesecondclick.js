import{useCallback as o,useEffect as c,useRef as s}from"react";import{DOUBLE_TIME as u,withinReach as l}from"./gestures";/**
 * The second click of a double click on something that its first one closed.
 *
 * Every action of a line's toolbar but going on closes it, as "Undo" does the message about the last thing done, and the second
 * click would be for whatever lay under it: a card's form would open over what is told, or a press on the map's ground would let go
 * of the competency just gone to. That click is nobody's, wherever it lands, and neither is the focus it would take. A press that
 * comes later, or elsewhere, is a press.
 *
 * @module     local_dimensions/hubv2/usesecondclick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=["mousedown","click","dblclick"],f=()=>{const r=s(null);return c(()=>{const t=e=>{const n=r.current;if(n===null||n.inside.isConnected)return;(e.detail>1||e.timeStamp-n.at<=u)&&l(n,{x:e.clientX,y:e.clientY})?(e.preventDefault(),e.stopPropagation()):r.current=null};return i.forEach(e=>window.addEventListener(e,t,!0)),()=>i.forEach(e=>window.removeEventListener(e,t,!0))},[]),o(t=>{t.detail>0&&(r.current={x:t.clientX,y:t.clientY,at:t.timeStamp,inside:t.currentTarget})},[])};export{f as useSecondClick};
