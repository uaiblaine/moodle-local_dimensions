import{useCallback as a,useEffect as v,useRef as u,useState as p}from"react";/**
 * Which pane the person last acted in, and which one the selected item's toolbar is pinned in.
 *
 * The first is where the focus goes when what had it is gone, and where a finding is shown. The tree, the map and the dock follow
 * each other in the Tab order, so Tab crosses the map on its way from the tree to the dock: a pane that Tab brings the focus to has
 * the toolbar, but was not acted in until a key or a press does something there.
 *
 * @module     local_dimensions/hubv2/uselastpane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=["Tab","Shift","Control","Alt","AltGraph","Meta"],f=()=>{const n=u(null),[c,s]=p(null),r=u(!1);v(()=>{const e=l=>{r.current=l.key==="Tab"},t=()=>{r.current=!1};return document.addEventListener("keydown",e,!0),document.addEventListener("keyup",t,!0),document.addEventListener("pointerdown",t,!0),()=>{document.removeEventListener("keydown",e,!0),document.removeEventListener("keyup",t,!0),document.removeEventListener("pointerdown",t,!0)}},[]);const o=a(e=>{n.current=e,s(e)},[]),d=a(e=>{r.current?s(e):o(e)},[o]),i=a((e,t)=>{m.includes(t)||(n.current=e)},[]);return{last:n,acted:c,act:o,arrive:d,press:i}};export{f as useLastPane};
