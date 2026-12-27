import{useEffect as N,useRef as i}from"react";import{createPortal as K}from"react-dom";import{enter as O}from"./dialogstack";import{watchFocus as R}from"./layerfocus";import{Fragment as C,jsx as u,jsxs as k}from"react/jsx-runtime";/**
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
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',S=a=>{let o=a;for(;o&&o.parentElement!==document.body;)o=o.parentElement;return o},A=a=>{const{labelledby:o,describedby:v,className:D,initialFocus:c,returnTo:f,holds:n="controls",rises:T=!1,onClose:m,onEscape:L,onLostFocus:p,held:M,children:H}=a,b=i(null),r=i(null),h=i(null),d=i({onLostFocus:p,returnTo:f});d.current={onLostFocus:p,returnTo:f},N(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;c.current?.focus();const t=n==="form",l=O(b.current,t?S(h.current):void 0),s=t?R(()=>c.current):void 0;return()=>{l(),s?.(),d.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):d.current.onLostFocus()}},[c,n]);const w=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),L?.()||m();return}if(e.key!=="Tab"||!r.current)return;const t=[...r.current.querySelectorAll(P)].filter(F=>!F.hidden);if(t.length===0){e.preventDefault();return}const l=t[0],s=t[t.length-1],y=document.activeElement,g=[r.current,...r.current.querySelectorAll("*")];e.shiftKey&&g.indexOf(y)<=g.indexOf(l)?(e.preventDefault(),s.focus()):!e.shiftKey&&y===s&&(e.preventDefault(),l.focus())},x=e=>{e.target===e.currentTarget&&(e.preventDefault(),n!=="form"&&m())},E=K(u("div",{ref:b,className:["local-dimensions-hubv2-scrim",...n==="form"?["moodle-has-zindex"]:[],...T?["local-dimensions-hubv2-scrim--rises"]:[]].join(" "),onMouseDown:x,children:u("div",{ref:r,className:D,role:"dialog","aria-modal":"true","aria-labelledby":o,"aria-describedby":v,"data-region":"modal",tabIndex:n==="form"?-1:void 0,...M,onKeyDown:w,children:H})}),document.body);return n==="form"?k(C,{children:[u("span",{ref:h,hidden:!0}),E]}):E};var I=A;export{I as default};
