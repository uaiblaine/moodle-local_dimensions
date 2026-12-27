import{useEffect as O,useRef as c}from"react";import{createPortal as P}from"react-dom";import{enter as K}from"./dialogstack";import{watchFocus as R}from"./layerfocus";import{WINDOW as S,markLow as k,useInSight as I}from"./visibleheight";import{Fragment as q,jsx as m,jsxs as V}from"react/jsx-runtime";/**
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
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 * As that gets less, what has the focus in it is brought back into sight.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',C=a=>{let n=a;for(;n&&n.parentElement!==document.body;)n=n.parentElement;return n},j=a=>{const{labelledby:n,describedby:D,className:T,initialFocus:u,returnTo:p,holds:r="controls",rises:L=!1,onClose:b,onEscape:M,onLostFocus:y,held:H,children:w}=a,d=c(null),l=c(null),E=c(null),f=c({onLostFocus:y,returnTo:p});f.current={onLostFocus:y,returnTo:p};const h=c(1/0);I(({height:e,top:t})=>{const o=d.current;if(!o)return;o.style.setProperty(S,`${e}px`),o.style.setProperty("top",`${t}px`);const s=k(o,e),i=document.activeElement;(s||e<h.current)&&l.current?.contains(i)&&i?.scrollIntoView?.({block:"nearest"}),h.current=e}),O(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;u.current?.focus();const t=r==="form",o=K(d.current,t?C(E.current):void 0),s=t?R(()=>u.current):void 0;return()=>{o(),s?.(),f.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):f.current.onLostFocus()}},[u,r]);const x=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),M?.()||b();return}if(e.key!=="Tab"||!l.current)return;const t=[...l.current.querySelectorAll(A)].filter(F=>!F.hidden);if(t.length===0){e.preventDefault();return}const o=t[0],s=t[t.length-1],i=document.activeElement,g=[l.current,...l.current.querySelectorAll("*")];e.shiftKey&&g.indexOf(i)<=g.indexOf(o)?(e.preventDefault(),s.focus()):!e.shiftKey&&i===s&&(e.preventDefault(),o.focus())},N=e=>{e.target===e.currentTarget&&(e.preventDefault(),r!=="form"&&b())},v=P(m("div",{ref:d,className:["local-dimensions-hubv2-scrim",...r==="form"?["moodle-has-zindex"]:[],...L?["local-dimensions-hubv2-scrim--rises"]:[]].join(" "),onMouseDown:N,children:m("div",{ref:l,className:T,role:"dialog","aria-modal":"true","aria-labelledby":n,"aria-describedby":D,"data-region":"modal",tabIndex:r==="form"?-1:void 0,...H,onKeyDown:x,children:w})}),document.body);return r==="form"?V(q,{children:[m("span",{ref:E,hidden:!0}),v]}):v};var G=j;export{G as default};
