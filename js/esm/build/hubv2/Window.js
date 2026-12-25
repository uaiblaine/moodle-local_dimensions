import{useId as m,useRef as u}from"react";import b from"./Dialog";import{jsx as o,jsxs as t}from"react/jsx-runtime";/**
 * The frame of a window of the workspace's that holds a form: a header with its title and its cross, a body that
 * scrolls, and a footer whose buttons stay in view (board 19 of docs/proposals/2026-12-23-competency-hub-ux-audit).
 *
 * It decides nothing: the cross, Escape and the caller's own Cancel all ask the caller (onDismiss), who closes it or
 * not. Its height does not follow its content, so the buttons stay where they are while a form is drawn and an editor
 * loads. The title takes the focus at the opening, and the focus goes back to the element that had it (Dialog.tsx).
 *
 * @module     local_dimensions/hubv2/Window
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=({labels:l,title:s,busy:d,onDismiss:e,onLostFocus:n,foot:r,children:c})=>{const i=u(null),a=m();return t(b,{labelledby:`${a}-title`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-window",initialFocus:i,returnTo:"opener",holds:"form",onClose:e,onLostFocus:n,children:[t("div",{className:"local-dimensions-hubv2-dialog-head",children:[o("h2",{id:`${a}-title`,ref:i,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:s}),o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":l["core:closebuttontitle"],"aria-disabled":d?!0:void 0,onClick:e,children:o("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),o("div",{className:"local-dimensions-hubv2-window-body",children:c}),o("div",{className:"local-dimensions-hubv2-dialog-foot",children:r}),o("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})};var h=p;export{h as default};
