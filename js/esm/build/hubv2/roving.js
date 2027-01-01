import{useCallback as i,useEffect as F,useRef as s,useState as I}from"react";import{FRAMEWORK_ID as H}from"./graph";import{stayedPut as K}from"./focusreturn";import{entryKey as S}from"./keynav";import{notifyError as N}from"./amd";import{track as j}from"./pending";import{nextStop as q}from"./selection";/**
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
 */const B=30,G=v=>{const{order:l,tree:R,selected:g}=v,[L,w]=I(H),a=s(H),u=s(!1),p=s(!1),M=s(l),c=s(v);c.current=v;const E=s(0),y=s(null),f=s(null),o=i(e=>{a.current!==e&&(a.current=e,w(e))},[]),A=i(e=>{u.current||(f.current=e,o(e))},[o]),d=i(()=>{window.cancelAnimationFrame(E.current),y.current?.(),y.current=null},[]),b=i((e,t=!0)=>{o(e),d();let r=!1;const n=()=>{if(a.current!==e)return!0;r=r||(c.current.beforeFocus?.(e,t)??!0);const m=c.current.find(e);return m?(p.current=!0,m.focus({preventScroll:!0}),p.current=!1,!0):!1};if(n())return;const T=document.activeElement;j("focus",new Promise(m=>{y.current=m;let x=0;const k=()=>{if(!K(T,document.activeElement)||n()||++x>=B){m();return}E.current=window.requestAnimationFrame(k)};E.current=window.requestAnimationFrame(k)})).catch(N)},[o,d]);F(()=>{f.current=null},[g]),F(()=>{const e=M.current;if(M.current=l,!u.current&&l.some(r=>r.key===f.current))return;const t=q(e,l,R,g,a.current,u.current);if(t.refocus){const r=document.activeElement,n=c.current.container.current;if(!r||r===document.body||n&&n.contains(r)){b(t.key,!0);return}u.current=!1}o(t.key)},[l,R,g,b,o]),F(()=>d,[d]);const O=i(e=>{const t=e.target.closest(c.current.item);if(!t||!e.currentTarget.contains(t))return;f.current=null;const r=!u.current&&!p.current&&e.target===t;u.current=!0;const n=c.current.keyOf(t);n!==void 0&&(o(n),r&&t.matches(":focus-visible")&&c.current.onEnter?.(n))},[o]),h=i(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(c.current.item))return;u.current=!1;const{tree:r,order:n,selected:T}=c.current;o(S(r,n,T))},[o]);return{active:L,activeRef:a,inside:u,focusKey:b,standAt:A,onFocus:O,onBlur:h}};export{G as useRoving};
