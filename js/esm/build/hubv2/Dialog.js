import{useEffect as P,useRef as u}from"react";import{createPortal as R}from"react-dom";import{watchFocus as F}from"./layerfocus";import{Fragment as C,jsx as f,jsxs as k}from"react/jsx-runtime";/**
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
 */const L="local-dimensions-hubv2-held",D="--local-dimensions-hubv2-scrollbar",N='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',O=o=>{let t=o;for(;t&&t.parentElement!==document.body;)t=t.parentElement;return t},K=o=>{const{body:t,documentElement:c}=document,s=o!==null&&!o.hasAttribute("inert");return s&&o.setAttribute("inert",""),t.style.setProperty(D,`${Math.max(0,window.innerWidth-c.clientWidth)}px`),t.classList.add(L),()=>{s&&o.removeAttribute("inert"),t.classList.remove(L),t.style.removeProperty(D)}},S=o=>{const{labelledby:t,describedby:c,className:s,initialFocus:a,returnTo:m,holds:n="controls",rises:T=!1,onClose:b,onLostFocus:h,held:M,children:H}=o,l=u(null),p=u(null),d=u({onLostFocus:h,returnTo:m});d.current={onLostFocus:h,returnTo:m},P(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;a.current?.focus();const r=n==="form"?[K(O(p.current)),F(()=>a.current)]:[];return()=>{r.forEach(i=>i()),d.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):d.current.onLostFocus()}},[a,n]);const w=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),b();return}if(e.key!=="Tab"||!l.current)return;const r=[...l.current.querySelectorAll(N)].filter(A=>!A.hidden);if(r.length===0){e.preventDefault();return}const i=r[0],E=r[r.length-1],v=document.activeElement,g=[l.current,...l.current.querySelectorAll("*")];e.shiftKey&&g.indexOf(v)<=g.indexOf(i)?(e.preventDefault(),E.focus()):!e.shiftKey&&v===E&&(e.preventDefault(),i.focus())},x=e=>{e.target===e.currentTarget&&(n==="form"?e.preventDefault():b())},y=R(f("div",{className:["local-dimensions-hubv2-scrim",...n==="form"?["moodle-has-zindex"]:[],...T?["local-dimensions-hubv2-scrim--rises"]:[]].join(" "),onMouseDown:x,children:f("div",{ref:l,className:s,role:"dialog","aria-modal":"true","aria-labelledby":t,"aria-describedby":c,"data-region":n==="form"?"modal":void 0,tabIndex:n==="form"?-1:void 0,...M,onKeyDown:w,children:H})}),document.body);return n==="form"?k(C,{children:[f("span",{ref:p,hidden:!0}),y]}):y};var W=S;export{W as default};
