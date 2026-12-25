import{useCallback as f,useEffect as p,useRef as v}from"react";/**
 * Whether somebody has the map in their hand: a button or a finger down on it, or the wheel turning over it.
 *
 * Heard on the map's own box, and not from React Flow, which says nothing of a drag of the overview map.
 *
 * @module     local_dimensions/hubv2/usehand
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=200,L=(s,u,c)=>{const t=v(!1),d=v(c);return d.current=c,p(()=>{const n=s.current;if(!u||!n)return;let r=!1,o=0;const l=()=>{window.clearTimeout(o),o=window.setTimeout(()=>{t.current=!1,d.current()},m)},a=()=>{window.clearTimeout(o),r=!0,t.current=!0},i=()=>{r&&(r=!1,l())},w=()=>{t.current=!0,r||l()},e={capture:!0,passive:!0};return n.addEventListener("pointerdown",a,e),n.addEventListener("wheel",w,e),window.addEventListener("pointerup",i,e),window.addEventListener("pointercancel",i,e),()=>{window.clearTimeout(o),t.current=!1,n.removeEventListener("pointerdown",a,e),n.removeEventListener("wheel",w,e),window.removeEventListener("pointerup",i,e),window.removeEventListener("pointercancel",i,e)}},[s,u]),f(()=>t.current,[])};export{L as useHand};
