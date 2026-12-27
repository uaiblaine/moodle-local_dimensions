import{useEffect as F,useRef as a}from"react";import{createPortal as O}from"react-dom";import{enter as P}from"./dialogstack";import{watchFocus as K}from"./layerfocus";import{WINDOW as R,useInSight as S}from"./visibleheight";import{Fragment as I,jsx as f,jsxs as j}from"react/jsx-runtime";/**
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
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',C=c=>{let o=c;for(;o&&o.parentElement!==document.body;)o=o.parentElement;return o},k=c=>{const{labelledby:o,describedby:v,className:D,initialFocus:d,returnTo:m,holds:n="controls",rises:T=!1,onClose:p,onEscape:L,onLostFocus:b,held:M,children:H}=c,l=a(null),r=a(null),y=a(null),u=a({onLostFocus:b,returnTo:m});u.current={onLostFocus:b,returnTo:m},S(({height:e,top:t})=>{l.current?.style.setProperty(R,`${e}px`),l.current?.style.setProperty("top",`${t}px`)}),F(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;d.current?.focus();const t=n==="form",s=P(l.current,t?C(y.current):void 0),i=t?K(()=>d.current):void 0;return()=>{s(),i?.(),u.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):u.current.onLostFocus()}},[d,n]);const w=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),L?.()||p();return}if(e.key!=="Tab"||!r.current)return;const t=[...r.current.querySelectorAll(A)].filter(N=>!N.hidden);if(t.length===0){e.preventDefault();return}const s=t[0],i=t[t.length-1],E=document.activeElement,g=[r.current,...r.current.querySelectorAll("*")];e.shiftKey&&g.indexOf(E)<=g.indexOf(s)?(e.preventDefault(),i.focus()):!e.shiftKey&&E===i&&(e.preventDefault(),s.focus())},x=e=>{e.target===e.currentTarget&&(e.preventDefault(),n!=="form"&&p())},h=O(f("div",{ref:l,className:["local-dimensions-hubv2-scrim",...n==="form"?["moodle-has-zindex"]:[],...T?["local-dimensions-hubv2-scrim--rises"]:[]].join(" "),onMouseDown:x,children:f("div",{ref:r,className:D,role:"dialog","aria-modal":"true","aria-labelledby":o,"aria-describedby":v,"data-region":"modal",tabIndex:n==="form"?-1:void 0,...M,onKeyDown:w,children:H})}),document.body);return n==="form"?j(I,{children:[f("span",{ref:y,hidden:!0}),h]}):h};var U=k;export{U as default};
