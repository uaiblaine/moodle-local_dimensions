import{useId as f,useRef as h}from"react";import g from"./Dialog";import{jsx as o,jsxs as i}from"react/jsx-runtime";/**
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
 */const p=n=>{const{labels:t,title:d,busy:c,fits:r=!1,onDismiss:a,onLostFocus:m,warning:e,warningid:u,foot:b,children:v}=n,s=h(null),l=f();return i(g,{labelledby:`${l}-title`,className:r?"local-dimensions-hubv2-dialog local-dimensions-hubv2-window local-dimensions-hubv2-window--fits":"local-dimensions-hubv2-dialog local-dimensions-hubv2-window",initialFocus:s,returnTo:"opener",holds:"form",onClose:a,onLostFocus:m,children:[i("div",{className:"local-dimensions-hubv2-dialog-head",children:[o("h2",{id:`${l}-title`,ref:s,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:d}),o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":t["core:closebuttontitle"],"aria-disabled":c?!0:void 0,onClick:a,children:o("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),o("div",{className:"local-dimensions-hubv2-window-body",children:v}),e?i("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[o("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),o("p",{id:u,className:"mb-0",children:e})]}):null,o("div",{className:"local-dimensions-hubv2-dialog-foot",children:b}),o("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})};var y=p;export{y as default};
