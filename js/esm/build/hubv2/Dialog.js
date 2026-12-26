import{useEffect as F,useRef as i}from"react";import{createPortal as N}from"react-dom";import{enter as K}from"./dialogstack";import{watchFocus as O}from"./layerfocus";import{Fragment as A,jsx as u,jsxs as C}from"react/jsx-runtime";/**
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
 */const R='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',P=a=>{let t=a;for(;t&&t.parentElement!==document.body;)t=t.parentElement;return t},S=a=>{const{labelledby:t,describedby:v,className:D,initialFocus:c,returnTo:f,holds:n="controls",rises:T=!1,onClose:m,onLostFocus:b,held:L,children:M}=a,p=i(null),r=i(null),h=i(null),d=i({onLostFocus:b,returnTo:f});d.current={onLostFocus:b,returnTo:f},F(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;c.current?.focus();const o=n==="form",l=K(p.current,o?P(h.current):void 0),s=o?O(()=>c.current):void 0;return()=>{l(),s?.(),d.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):d.current.onLostFocus()}},[c,n]);const H=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),m();return}if(e.key!=="Tab"||!r.current)return;const o=[...r.current.querySelectorAll(R)].filter(x=>!x.hidden);if(o.length===0){e.preventDefault();return}const l=o[0],s=o[o.length-1],E=document.activeElement,g=[r.current,...r.current.querySelectorAll("*")];e.shiftKey&&g.indexOf(E)<=g.indexOf(l)?(e.preventDefault(),s.focus()):!e.shiftKey&&E===s&&(e.preventDefault(),l.focus())},w=e=>{e.target===e.currentTarget&&(e.preventDefault(),n!=="form"&&m())},y=N(u("div",{ref:p,className:["local-dimensions-hubv2-scrim",...n==="form"?["moodle-has-zindex"]:[],...T?["local-dimensions-hubv2-scrim--rises"]:[]].join(" "),onMouseDown:w,children:u("div",{ref:r,className:D,role:"dialog","aria-modal":"true","aria-labelledby":t,"aria-describedby":v,"data-region":"modal",tabIndex:n==="form"?-1:void 0,...L,onKeyDown:H,children:M})}),document.body);return n==="form"?C(A,{children:[u("span",{ref:h,hidden:!0}),y]}):y};var B=S;export{B as default};
