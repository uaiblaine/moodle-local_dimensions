import{useId as d,useRef as c}from"react";import h from"./Dialog";import{useSheetDrag as m}from"./usesheetdrag";import{jsx as e,jsxs as p}from"react/jsx-runtime";/**
 * The panel as a sheet, on a workspace too narrow for it at its side (usesheet.ts): a dialogue of the workspace's at the window's
 * foot, as tall whatever it holds, so that a list opened in it moves nothing under the finger.
 *
 * It holds the panel and nothing else, and reads as the panel does: no action, no foot. The grip and the panel's head are what it
 * is dragged down by; what a drag does its cross does, and so do Escape and a press on what is behind it.
 *
 * @module     local_dimensions/hubv2/PanelSheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=".local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, .local-dimensions-hubv2-checker-head",b=({label:l,sheet:o,onClose:t,children:a})=>{const s=d(),n=c(null),r=m({from:"sheet",by:u,follows:()=>n.current?.parentElement??null,onEnd:t});return e(h,{sheet:!0,labelledby:`${s}-title`,className:"local-dimensions-hubv2-sheet",initialFocus:o.first,returnTo:"item",onClose:t,onLostFocus:o.back,children:p("div",{ref:i=>{n.current=i,o.box.current=i},className:"local-dimensions-hubv2-sheet-inner","data-region":"panel-sheet",...r,children:[e("h2",{id:`${s}-title`,"data-region":"title",className:"visually-hidden",children:l}),e("div",{className:"local-dimensions-hubv2-sheet-band","aria-hidden":"true",children:e("span",{className:"local-dimensions-hubv2-grip"})}),a]})})};var N=b;export{N as default};
