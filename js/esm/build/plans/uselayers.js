import{useEffect as p,useMemo as i,useRef as l,useState as c}from"react";/**
 * What is open over the workspace and its own: a list of the bar, a menu, the list of the keys, or the window of where a
 * competency is used. One of them at a time: what opens closes the one before, and what closes closes itself alone, since another
 * may have been opened by the same press.
 *
 * A width that changes takes the menus and the lists of the bar away with what they hang from.
 *
 * The question about the place (PlaceQuestion.tsx) and a narrow page's sheet are layers besides these, each its own.
 *
 * @module     local_dimensions/plans/uselayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=(r,o)=>{const[u,y]=c(null),n=l(null),t=i(()=>{const a=e=>{n.current=e,y(e)};return{open:e=>{o.current(),a(e)},close:e=>{n.current!==null&&(e===void 0||n.current.kind===e)&&a(null)},isOpen:()=>n.current!==null}},[o]),s=l(r);return p(()=>{s.current!==r&&(s.current=r,["bar","list","work"].forEach(t.close))},[r,t]),i(()=>({layer:u,...t}),[u,t])};export{f as useLayers};
