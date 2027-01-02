import{useEffect as p,useMemo as a,useRef as l,useState as m}from"react";/**
 * What is open over the workspace and its own: a list of the bar, a menu, the list of the keys, the window of where a competency is
 * used, or the one of its position. One of them at a time: what opens closes the one before, and what closes closes itself alone,
 * since another may have been opened by the same press.
 *
 * A width that changes takes the menus and the lists of the bar away with what they hang from.
 *
 * The questions (PlaceQuestion.tsx, usequestion.ts) and a narrow page's sheet are layers besides these, each its own.
 *
 * @module     local_dimensions/plans/uselayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const L=(r,o)=>{const[i,y]=m(null),n=l(null),t=a(()=>{const s=e=>{n.current=e,y(e)};return{open:e=>{o.current(),s(e)},close:e=>{n.current!==null&&(e===void 0||n.current.kind===e)&&s(null)},isOpen:()=>n.current!==null}},[o]),u=l(r);return p(()=>{u.current!==r&&(u.current=r,["bar","list","work"].forEach(t.close))},[r,t]),a(()=>({layer:i,...t}),[i,t])};export{L as useLayers};
