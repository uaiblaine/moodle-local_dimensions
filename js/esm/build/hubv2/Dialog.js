import{useEffect as O,useRef as c}from"react";import{createPortal as P}from"react-dom";import{enter as K}from"./dialogstack";import{watchFocus as R}from"./layerfocus";import{WINDOW as S,useInSight as A}from"./visibleheight";import{Fragment as j,jsx as p,jsxs as q}from"react/jsx-runtime";/**
 * The workspace's modal dialogue: the frame of the command palette, of "Move to", of the questions (Question.tsx) and of the
 * windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace. One over another is written beside it, and makes it inert (dialogstack.ts).
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * One that is a sheet (PanelSheet.tsx) stands at the window's foot, and keeps the page behind it from scrolling, though not from
 * the focus: nothing takes it there.
 *
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const C='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',k=d=>{let o=d;for(;o&&o.parentElement!==document.body;)o=o.parentElement;return o},I=d=>{const{labelledby:o,describedby:D,className:T,initialFocus:u,returnTo:b,holds:n="controls",rises:L=!1,sheet:f=!1,onClose:h,onEscape:M,onLostFocus:y,held:H,children:w}=d,l=c(null),r=c(null),E=c(null),m=c({onLostFocus:y,returnTo:b});m.current={onLostFocus:y,returnTo:b},A(({height:e,top:t})=>{l.current?.style.setProperty(S,`${e}px`),l.current?.style.setProperty("top",`${t}px`)}),O(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;u.current?.focus();const t=n==="form",s=f?null:void 0,i=K(l.current,t?k(E.current):s),a=t?R(()=>u.current):void 0;return()=>{i(),a?.(),m.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):m.current.onLostFocus()}},[u,n,f]);const x=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),M?.()||h();return}if(e.key!=="Tab"||!r.current)return;const t=[...r.current.querySelectorAll(C)].filter(F=>!F.hidden);if(t.length===0){e.preventDefault();return}const s=t[0],i=t[t.length-1],a=document.activeElement,v=[r.current,...r.current.querySelectorAll("*")];e.shiftKey&&v.indexOf(a)<=v.indexOf(s)?(e.preventDefault(),i.focus()):!e.shiftKey&&a===i&&(e.preventDefault(),s.focus())},N=e=>{e.target===e.currentTarget&&(e.preventDefault(),n!=="form"&&h())},g=P(p("div",{ref:l,className:["local-dimensions-hubv2-scrim",...n==="form"?["moodle-has-zindex"]:[],...L?["local-dimensions-hubv2-scrim--rises"]:[],...f?["local-dimensions-hubv2-scrim--sheet"]:[]].join(" "),onMouseDown:N,children:p("div",{ref:r,className:T,role:"dialog","aria-modal":"true","aria-labelledby":o,"aria-describedby":D,"data-region":"modal",tabIndex:n==="form"?-1:void 0,...H,onKeyDown:x,children:w})}),document.body);return n==="form"?q(j,{children:[p("span",{ref:E,hidden:!0}),g]}):g};var V=I;export{V as default};
