import{useEffect as R,useRef as a}from"react";import{createPortal as S}from"react-dom";import{enter as I}from"./dialogstack";import{watchFocus as A}from"./layerfocus";import{keepPage as C}from"./pagekept";import{WINDOW as B,markLow as j,useBroughtBack as q,useInSight as V}from"./visibleheight";import{Fragment as U,jsx as b,jsxs as G}from"react/jsx-runtime";/**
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
 * A press on the veil of a question that comes by itself (sudden) closes nothing either: it comes while the person presses one item
 * after another, and the press was meant for the one under it.
 *
 * One that is a sheet (PanelSheet.tsx) stands at the window's foot, and keeps the page behind it from scrolling, though not from
 * the focus: nothing takes it there.
 *
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 * As that gets less, what has the focus in it is brought back into sight. And the page behind it is put back where that keyboard
 * took it from, before the focus returns (pagekept.ts).
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const W='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',$=u=>{let n=u;for(;n&&n.parentElement!==document.body;)n=n.parentElement;return n},z=u=>{const{labelledby:n,describedby:T,className:L,initialFocus:d,returnTo:y,holds:l="controls",sudden:M=!1,rises:H=!1,sheet:f=!1,onClose:h,onEscape:w,onLostFocus:E,held:x,children:k}=u,m=a(null),r=a(null),v=a(null),p=a({onLostFocus:E,returnTo:y});p.current={onLostFocus:E,returnTo:y};const{ask:N,moved:P}=q(()=>{const e=document.activeElement;r.current?.contains(e)&&e?.scrollIntoView?.({block:"nearest"})}),g=a(1/0);V(({height:e,top:o})=>{const t=m.current;if(!t)return;t.style.setProperty(B,`${e}px`),t.style.setProperty("top",`${o}px`),(j(t,e)||e<g.current)&&r.current?.contains(document.activeElement)?N():P(),g.current=e}),R(()=>{const e=document.activeElement instanceof HTMLElement?document.activeElement:null,o=C();d.current?.focus();const t=l==="form",s=f?null:void 0,c=I(m.current,t?$(v.current):s),i=t?A(()=>d.current):void 0;return()=>{c(),i?.(),o(),p.current.returnTo==="opener"&&e&&e!==document.body&&e.isConnected?e.focus({preventScroll:!0}):p.current.onLostFocus()}},[d,l,f]);const F=e=>{if(e.key==="Escape"){if(e.defaultPrevented)return;e.preventDefault(),e.stopPropagation(),w?.()||h();return}if(e.key!=="Tab"||!r.current)return;const o=[...r.current.querySelectorAll(W)].filter(K=>!K.hidden);if(o.length===0){e.preventDefault();return}const t=o[0],s=o[o.length-1],c=document.activeElement,i=[r.current,...r.current.querySelectorAll("*")];e.shiftKey&&i.indexOf(c)<=i.indexOf(t)?(e.preventDefault(),s.focus()):!e.shiftKey&&c===s&&(e.preventDefault(),t.focus())},O=e=>{e.target===e.currentTarget&&(e.preventDefault(),l!=="form"&&!M&&h())},D=S(b("div",{ref:m,className:["local-dimensions-hubv2-scrim",...l==="form"?["moodle-has-zindex"]:[],...H?["local-dimensions-hubv2-scrim--rises"]:[],...f?["local-dimensions-hubv2-scrim--sheet"]:[]].join(" "),onMouseDown:O,children:b("div",{ref:r,className:L,role:"dialog","aria-modal":"true","aria-labelledby":n,"aria-describedby":T,"data-region":"modal",tabIndex:l==="form"?-1:void 0,...x,onKeyDown:F,children:k})}),document.body);return l==="form"?G(U,{children:[b("span",{ref:v,hidden:!0}),D]}):D};var ee=z;export{ee as default};
