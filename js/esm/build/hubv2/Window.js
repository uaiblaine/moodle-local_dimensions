import{useId as f,useRef as p}from"react";import w from"./Dialog";import{jsx as i,jsxs as o}from"react/jsx-runtime";/**
 * The frame of a window of the workspace's that holds a form: a header with its title and its cross, a body that
 * scrolls, and a footer whose buttons stay in view (board 19 of docs/proposals/2026-12-23-competency-hub-ux-audit).
 *
 * It decides nothing: the cross, Escape and the caller's own Cancel all ask the caller (onDismiss), who closes it or
 * not. Its height does not follow its content, so the buttons stay where they are while a form is drawn and an editor
 * loads; one whose fields are all there as it opens takes theirs. The title takes the focus at the opening, and the focus goes
 * back to the element that had it (Dialog.tsx).
 *
 * @module     local_dimensions/hubv2/Window
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g={small:"local-dimensions-hubv2-window--small",medium:"local-dimensions-hubv2-window--medium"},N=t=>{const{labels:d,title:m,busy:c,fits:r=!1,width:e,onDismiss:a,onLostFocus:u,warning:s,warningid:b,foot:v,children:h}=t,l=p(null),n=f();return o(w,{labelledby:`${n}-title`,className:["local-dimensions-hubv2-dialog local-dimensions-hubv2-window",...r?["local-dimensions-hubv2-window--fits"]:[],...e?[g[e]]:[]].join(" "),initialFocus:l,returnTo:"opener",holds:"form",onClose:a,onLostFocus:u,children:[o("div",{className:"local-dimensions-hubv2-dialog-head",children:[i("h2",{id:`${n}-title`,ref:l,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:m}),i("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":d["core:closebuttontitle"],"aria-disabled":c?!0:void 0,onClick:a,children:i("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),i("div",{className:"local-dimensions-hubv2-window-body",children:h}),s?o("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[i("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),i("p",{id:b,className:"mb-0",children:s})]}):null,i("div",{className:"local-dimensions-hubv2-dialog-foot",children:v}),i("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})};var L=N;export{L as default};
