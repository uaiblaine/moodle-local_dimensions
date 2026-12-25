import{useCallback as f,useEffect as T,useRef as s,useState as L}from"react";import{FRAMEWORK_ID as b}from"./graph";import{entryKey as k}from"./keynav";import{notifyError as A}from"./amd";import{track as O}from"./pending";import{nextStop as x}from"./selection";/**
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
 */const I=30,B=l=>{const{order:a,tree:p,selected:E}=l,[R,M]=L(b),u=s(b),i=s(!1),d=s(!1),y=s(a),o=s(l);o.current=l;const m=s(0),c=f(e=>{u.current!==e&&(u.current=e,M(e))},[]),v=f((e,t=!0)=>{c(e),window.cancelAnimationFrame(m.current);const n=()=>{if(u.current!==e)return!0;const r=o.current.find(e);return r?(o.current.beforeFocus?.(e,t),d.current=!0,r.focus({preventScroll:!0}),d.current=!1,!0):!1};n()||O("focus",new Promise(r=>{let g=0;const F=()=>{if(n()||++g>=I){r();return}m.current=window.requestAnimationFrame(F)};m.current=window.requestAnimationFrame(F)})).catch(A)},[c]);T(()=>{const e=y.current;y.current=a;const t=x(e,a,p,E,u.current,i.current);if(t.refocus){const n=document.activeElement,r=o.current.container.current;if(!n||n===document.body||r&&r.contains(n)){v(t.key,!0);return}i.current=!1}c(t.key)},[a,p,E,v,c]),T(()=>()=>window.cancelAnimationFrame(m.current),[]);const w=f(e=>{const t=e.target.closest(o.current.item);if(!t||!e.currentTarget.contains(t))return;const n=!i.current&&!d.current&&e.target===t;i.current=!0;const r=o.current.keyOf(t);r!==void 0&&(c(r),n&&t.matches(":focus-visible")&&o.current.onEnter?.(r))},[c]),H=f(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(o.current.item))return;i.current=!1;const{tree:n,order:r,selected:g}=o.current;c(k(n,r,g))},[c]);return{active:R,activeRef:u,inside:i,focusKey:v,onFocus:w,onBlur:H}};export{B as useRoving};
