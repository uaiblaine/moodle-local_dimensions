import{useEffect as H,useRef as d}from"react";import{createPortal as w}from"react-dom";import{watchFocus as x}from"./layerfocus";import{Fragment as K,jsx as u,jsxs as N}from"react/jsx-runtime";/**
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
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g="local-dimensions-hubv2-held",L="--local-dimensions-hubv2-scrollbar",A='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',P=o=>{let t=o;for(;t&&t.parentElement!==document.body;)t=t.parentElement;return t},R=o=>{const{body:t,documentElement:c}=document,l=o!==null&&!o.hasAttribute("inert");return l&&o.setAttribute("inert",""),t.style.setProperty(L,`${Math.max(0,window.innerWidth-c.clientWidth)}px`),t.classList.add(g),()=>{l&&o.removeAttribute("inert"),t.classList.remove(g),t.style.removeProperty(L)}},F=o=>{const{labelledby:t,className:c,initialFocus:l,returnTo:f,holds:n="controls",onClose:m,onLostFocus:b,held:D,children:T}=o,s=d(null),h=d(null),a=d({onLostFocus:b,returnTo:f});a.current={onLostFocus:b,returnTo:f},H(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;l.current?.focus();const r=n==="form"?[R(P(h.current)),x(()=>l.current)]:[];return()=>{r.forEach(i=>i()),a.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):a.current.onLostFocus()}},[l,n]);const p=w(u("div",{className:`local-dimensions-hubv2-scrim${n==="form"?" moodle-has-zindex":""}`,onMouseDown:e=>{e.target===e.currentTarget&&(n==="form"?e.preventDefault():m())},children:u("div",{ref:s,className:c,role:"dialog","aria-modal":"true","aria-labelledby":t,"data-region":n==="form"?"modal":void 0,tabIndex:n==="form"?-1:void 0,...D,onKeyDown:e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),m();return}if(e.key!=="Tab"||!s.current)return;const r=[...s.current.querySelectorAll(A)].filter(M=>!M.hidden);if(r.length===0){e.preventDefault();return}const i=r[0],y=r[r.length-1],E=document.activeElement,v=[s.current,...s.current.querySelectorAll("*")];e.shiftKey&&v.indexOf(E)<=v.indexOf(i)?(e.preventDefault(),y.focus()):!e.shiftKey&&E===y&&(e.preventDefault(),i.focus())},children:T})}),document.body);return n==="form"?N(K,{children:[u("span",{ref:h,hidden:!0}),p]}):p};var B=F;export{B as default};
