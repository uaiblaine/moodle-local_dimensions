import{useCallback as m,useEffect as y,useRef as s,useState as O}from"react";import{FRAMEWORK_ID as R}from"./graph";import{stayedPut as x}from"./focusreturn";import{entryKey as h}from"./keynav";import{notifyError as I}from"./amd";import{track as K}from"./pending";import{nextStop as S}from"./selection";/**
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
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const N=30,_=v=>{const{order:a,tree:F,selected:g}=v,[M,w]=O(R),l=s(R),i=s(!1),E=s(!1),T=s(a),c=s(v);c.current=v;const f=s(0),d=s(null),n=m(e=>{l.current!==e&&(l.current=e,w(e))},[]),k=m(e=>{i.current||(d.current=e,n(e))},[n]),p=m((e,t=!0)=>{n(e),window.cancelAnimationFrame(f.current);const r=()=>{if(l.current!==e)return!0;const u=c.current.find(e);return u?(c.current.beforeFocus?.(e,t),E.current=!0,u.focus({preventScroll:!0}),E.current=!1,!0):!1};if(r())return;const o=document.activeElement;K("focus",new Promise(u=>{let L=0;const b=()=>{if(!x(o,document.activeElement)||r()||++L>=N){u();return}f.current=window.requestAnimationFrame(b)};f.current=window.requestAnimationFrame(b)})).catch(I)},[n]);y(()=>{d.current=null},[g]),y(()=>{const e=T.current;if(T.current=a,!i.current&&a.some(r=>r.key===d.current))return;const t=S(e,a,F,g,l.current,i.current);if(t.refocus){const r=document.activeElement,o=c.current.container.current;if(!r||r===document.body||o&&o.contains(r)){p(t.key,!0);return}i.current=!1}n(t.key)},[a,F,g,p,n]),y(()=>()=>window.cancelAnimationFrame(f.current),[]);const A=m(e=>{const t=e.target.closest(c.current.item);if(!t||!e.currentTarget.contains(t))return;d.current=null;const r=!i.current&&!E.current&&e.target===t;i.current=!0;const o=c.current.keyOf(t);o!==void 0&&(n(o),r&&t.matches(":focus-visible")&&c.current.onEnter?.(o))},[n]),H=m(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(c.current.item))return;i.current=!1;const{tree:r,order:o,selected:u}=c.current;n(h(r,o,u))},[n]);return{active:M,activeRef:l,inside:i,focusKey:p,standAt:k,onFocus:A,onBlur:H}};export{_ as useRoving};
