import{useCallback as a,useEffect as y,useRef as i,useState as L}from"react";import{FRAMEWORK_ID as R}from"./graph";import{entryKey as O}from"./keynav";import{notifyError as x}from"./amd";import{track as I}from"./pending";import{nextStop as K}from"./selection";/**
 * One pane's roving tabindex: the item that carries tabindex 0, whether the focus is on one of the
 * pane's items, and moving the focus to an item once it is drawn.
 *
 * The stop moves at once and the focus with it when the item is already in the DOM, so a key
 * repeated faster than React renders still walks one item a press: the next press reads the stop
 * (activeRef), not the element the browser last focused. An item not drawn yet (a page just loaded,
 * a node React Flow places a frame later) is focused on the next frames, under Moodle's pending
 * counter so that Behat waits for it. Where the stop goes after a change is selection.nextStop().
 *
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S=30,D=d=>{const{order:u,tree:F,selected:v}=d,[M,w]=L(R),l=i(R),s=i(!1),g=i(!1),T=i(u),c=i(d);c.current=d;const f=i(0),m=i(null),o=a(e=>{l.current!==e&&(l.current=e,w(e))},[]),k=a(e=>{s.current||(m.current=e,o(e))},[o]),p=a((e,t=!0)=>{o(e),window.cancelAnimationFrame(f.current);const n=()=>{if(l.current!==e)return!0;const r=c.current.find(e);return r?(c.current.beforeFocus?.(e,t),g.current=!0,r.focus({preventScroll:!0}),g.current=!1,!0):!1};n()||I("focus",new Promise(r=>{let E=0;const b=()=>{if(n()||++E>=S){r();return}f.current=window.requestAnimationFrame(b)};f.current=window.requestAnimationFrame(b)})).catch(x)},[o]);y(()=>{m.current=null},[v]),y(()=>{const e=T.current;if(T.current=u,!s.current&&u.some(n=>n.key===m.current))return;const t=K(e,u,F,v,l.current,s.current);if(t.refocus){const n=document.activeElement,r=c.current.container.current;if(!n||n===document.body||r&&r.contains(n)){p(t.key,!0);return}s.current=!1}o(t.key)},[u,F,v,p,o]),y(()=>()=>window.cancelAnimationFrame(f.current),[]);const A=a(e=>{const t=e.target.closest(c.current.item);if(!t||!e.currentTarget.contains(t))return;m.current=null;const n=!s.current&&!g.current&&e.target===t;s.current=!0;const r=c.current.keyOf(t);r!==void 0&&(o(r),n&&t.matches(":focus-visible")&&c.current.onEnter?.(r))},[o]),H=a(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(c.current.item))return;s.current=!1;const{tree:n,order:r,selected:E}=c.current;o(O(n,r,E))},[o]);return{active:M,activeRef:l,inside:s,focusKey:p,standAt:k,onFocus:A,onBlur:H}};export{D as useRoving};
