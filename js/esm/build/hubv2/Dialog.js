import{useEffect as v,useRef as a}from"react";import{createPortal as T}from"react-dom";import{Fragment as H,jsx as c,jsxs as w}from"react/jsx-runtime";/**
 * The workspace's modal dialogue: the frame of the command palette, of "Move to" and of the windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace.
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go. The
 * veil carries the class by which core's dialogues find what they must stand above, and a press on it closes nothing,
 * as in core's dialogues with a form.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const D='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',L=l=>{let o=l;for(;o&&o.parentElement!==document.body;)o=o.parentElement;return o},M=l=>{const{labelledby:o,className:y,initialFocus:u,returnTo:d,holds:n="controls",onClose:f,onLostFocus:m,children:g}=l,i=a(null),p=a(null),s=a({onLostFocus:m,returnTo:d});s.current={onLostFocus:m,returnTo:d},v(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;u.current?.focus();const t=n==="form"?L(p.current):null,r=t!==null&&!t.hasAttribute("inert");return r&&t.setAttribute("inert",""),()=>{r&&t.removeAttribute("inert"),s.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):s.current.onLostFocus()}},[u,n]);const b=T(c("div",{className:`local-dimensions-hubv2-scrim${n==="form"?" moodle-has-zindex":""}`,onMouseDown:e=>{n!=="form"&&e.target===e.currentTarget&&f()},children:c("div",{ref:i,className:y,role:"dialog","aria-modal":"true","aria-labelledby":o,"data-region":n==="form"?"modal":void 0,onKeyDown:e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),f();return}if(e.key!=="Tab"||!i.current)return;const t=[...i.current.querySelectorAll(D)].filter(h=>!h.hidden);if(t.length===0){e.preventDefault();return}const r=t[0],E=t[t.length-1];e.shiftKey&&document.activeElement===r?(e.preventDefault(),E.focus()):!e.shiftKey&&document.activeElement===E&&(e.preventDefault(),r.focus())},children:g})}),document.body);return n==="form"?w(H,{children:[c("span",{ref:p,hidden:!0}),b]}):b};var x=M;export{x as default};
