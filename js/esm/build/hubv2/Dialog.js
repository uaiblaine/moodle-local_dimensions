import{useEffect as P,useRef as a}from"react";import{createPortal as K}from"react-dom";import{enter as R}from"./dialogstack";import{watchFocus as S}from"./layerfocus";import{WINDOW as k,markLow as I,useInSight as A}from"./visibleheight";import{Fragment as V,jsx as p,jsxs as W}from"react/jsx-runtime";/**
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
 * As that gets less, what has the focus in it is brought back into sight.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const C='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',j=c=>{let n=c;for(;n&&n.parentElement!==document.body;)n=n.parentElement;return n},q=c=>{const{labelledby:n,describedby:T,className:L,initialFocus:u,returnTo:b,holds:l="controls",rises:M=!1,sheet:d=!1,onClose:y,onEscape:H,onLostFocus:h,held:w,children:x}=c,f=a(null),s=a(null),E=a(null),m=a({onLostFocus:h,returnTo:b});m.current={onLostFocus:h,returnTo:b};const v=a(1/0);A(({height:e,top:t})=>{const o=f.current;if(!o)return;o.style.setProperty(k,`${e}px`),o.style.setProperty("top",`${t}px`);const i=I(o,e),r=document.activeElement;(i||e<v.current)&&s.current?.contains(r)&&r?.scrollIntoView?.({block:"nearest"}),v.current=e}),P(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null;u.current?.focus();const t=l==="form",o=d?null:void 0,i=R(f.current,t?j(E.current):o),r=t?S(()=>u.current):void 0;return()=>{i(),r?.(),m.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):m.current.onLostFocus()}},[u,l,d]);const N=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),H?.()||y();return}if(e.key!=="Tab"||!s.current)return;const t=[...s.current.querySelectorAll(C)].filter(O=>!O.hidden);if(t.length===0){e.preventDefault();return}const o=t[0],i=t[t.length-1],r=document.activeElement,D=[s.current,...s.current.querySelectorAll("*")];e.shiftKey&&D.indexOf(r)<=D.indexOf(o)?(e.preventDefault(),i.focus()):!e.shiftKey&&r===i&&(e.preventDefault(),o.focus())},F=e=>{e.target===e.currentTarget&&(e.preventDefault(),l!=="form"&&y())},g=K(p("div",{ref:f,className:["local-dimensions-hubv2-scrim",...l==="form"?["moodle-has-zindex"]:[],...M?["local-dimensions-hubv2-scrim--rises"]:[],...d?["local-dimensions-hubv2-scrim--sheet"]:[]].join(" "),onMouseDown:F,children:p("div",{ref:s,className:L,role:"dialog","aria-modal":"true","aria-labelledby":n,"aria-describedby":T,"data-region":"modal",tabIndex:l==="form"?-1:void 0,...w,onKeyDown:N,children:x})}),document.body);return l==="form"?W(V,{children:[p("span",{ref:E,hidden:!0}),g]}):g};var J=q;export{J as default};
