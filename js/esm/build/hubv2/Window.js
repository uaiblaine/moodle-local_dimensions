import{useId as w,useRef as p}from"react";import g from"./Dialog";import{jsx as i,jsxs as o}from"react/jsx-runtime";/**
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
 */const N={small:"local-dimensions-hubv2-window--small",medium:"local-dimensions-hubv2-window--medium"},y=d=>{const{labels:m,title:c,busy:r,fits:u=!1,width:a,onDismiss:e,onLostFocus:b,fault:l,warning:s,warningid:v,foot:f,children:h}=d,n=p(null),t=w();return o(g,{labelledby:`${t}-title`,className:["local-dimensions-hubv2-dialog local-dimensions-hubv2-window",...u?["local-dimensions-hubv2-window--fits"]:[],...a?[N[a]]:[]].join(" "),initialFocus:n,returnTo:"opener",holds:"form",onClose:e,onLostFocus:b,children:[o("div",{className:"local-dimensions-hubv2-dialog-head",children:[i("h2",{id:`${t}-title`,ref:n,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:c}),i("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":m["core:closebuttontitle"],"aria-disabled":r?!0:void 0,onClick:e,children:i("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),i("div",{className:"local-dimensions-hubv2-window-body",children:h}),l?i("div",{className:"local-dimensions-hubv2-window-fault",children:l}):null,s?o("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[i("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),i("p",{id:v,className:"mb-0",children:s})]}):null,i("div",{className:"local-dimensions-hubv2-dialog-foot",children:f}),i("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})};var L=y;export{L as default};
