import{useCallback as l,useEffect as b,useRef as s,useState as h}from"react";import{FRAMEWORK_ID as M}from"./graph";import{stayedPut as x}from"./focusreturn";import{entryKey as I}from"./keynav";import{notifyError as K}from"./amd";import{track as S}from"./pending";import{nextStop as N}from"./selection";/**
 * One pane's roving tabindex: the item that carries tabindex 0, whether the focus is on one of the
 * pane's items, and moving the focus to an item once it is drawn.
 *
 * The stop moves at once and the focus with it when the item is already in the DOM, so a key
 * repeated faster than React renders still walks one item a press: the next press reads the stop
 * (activeRef), not the element the browser last focused. An item not drawn yet (a page just loaded,
 * a node React Flow places a frame later) is focused on the next frames, under Moodle's pending
 * counter so that Behat waits for it; not once the focus has gone elsewhere meanwhile, as to the toolbar of a line that
 * opened on the map. Where the stop goes after a change is selection.nextStop().
 *
 * The pane is brought to the item before that is looked for: a large map makes only the cards in sight, and one that is asked for
 * first would never come. Until it has come the focus is where it was, on an item that such a map has to keep (keepdrawn.ts).
 *
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const j=30,z=v=>{const{order:i,tree:F,selected:g}=v,[w,k]=h(M),a=s(M),u=s(!1),E=s(!1),T=s(i),c=s(v);c.current=v;const m=s(0),f=s(null),o=l(e=>{a.current!==e&&(a.current=e,k(e))},[]),A=l(e=>{u.current||(f.current=e,o(e))},[o]),p=l((e,t=!0)=>{o(e),window.cancelAnimationFrame(m.current);let r=!1;const n=()=>{if(a.current!==e)return!0;r=r||(c.current.beforeFocus?.(e,t)??!0);const d=c.current.find(e);return d?(E.current=!0,d.focus({preventScroll:!0}),E.current=!1,!0):!1};if(n())return;const y=document.activeElement;S("focus",new Promise(d=>{let O=0;const R=()=>{if(!x(y,document.activeElement)||n()||++O>=j){d();return}m.current=window.requestAnimationFrame(R)};m.current=window.requestAnimationFrame(R)})).catch(K)},[o]);b(()=>{f.current=null},[g]),b(()=>{const e=T.current;if(T.current=i,!u.current&&i.some(r=>r.key===f.current))return;const t=N(e,i,F,g,a.current,u.current);if(t.refocus){const r=document.activeElement,n=c.current.container.current;if(!r||r===document.body||n&&n.contains(r)){p(t.key,!0);return}u.current=!1}o(t.key)},[i,F,g,p,o]),b(()=>()=>window.cancelAnimationFrame(m.current),[]);const H=l(e=>{const t=e.target.closest(c.current.item);if(!t||!e.currentTarget.contains(t))return;f.current=null;const r=!u.current&&!E.current&&e.target===t;u.current=!0;const n=c.current.keyOf(t);n!==void 0&&(o(n),r&&t.matches(":focus-visible")&&c.current.onEnter?.(n))},[o]),L=l(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(c.current.item))return;u.current=!1;const{tree:r,order:n,selected:y}=c.current;o(I(r,n,y))},[o]);return{active:w,activeRef:a,inside:u,focusKey:p,standAt:A,onFocus:H,onBlur:L}};export{z as useRoving};
