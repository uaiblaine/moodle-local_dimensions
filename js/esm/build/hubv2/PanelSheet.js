import{useId as d,useRef as c}from"react";import h from"./Dialog";import{useSheetDrag as m}from"./usesheetdrag";import{jsx as o,jsxs as p}from"react/jsx-runtime";/**
 * The panel as a sheet, on a workspace too narrow for it at its side (usesheet.ts): a dialogue of the workspace's at the window's
 * foot, as tall whatever it holds, so that a list opened in it moves nothing under the finger.
 *
 * It holds the panel and nothing else, and reads as the panel does: no action, no foot. The grip and the panel's head are what it
 * is dragged down by; what a drag does its cross does, and so do Escape and a press on what is behind it.
 *
 * @module     local_dimensions/hubv2/PanelSheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=".local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, .local-dimensions-hubv2-checker-head",b=({label:a,sheet:t,onClose:n,children:r})=>{const i=d(),s=c(null),l=m({from:"sheet",follows:()=>s.current?.parentElement??null,onEnd:n});return o(h,{sheet:!0,labelledby:`${i}-title`,className:"local-dimensions-hubv2-sheet",initialFocus:t.first,returnTo:"item",onClose:n,onLostFocus:t.back,children:p("div",{ref:e=>{s.current=e,t.box.current=e},className:"local-dimensions-hubv2-sheet-inner","data-region":"panel-sheet",...l,onPointerDown:e=>{e.target.closest(u)&&l.onPointerDown(e)},children:[o("h2",{id:`${i}-title`,"data-region":"title",className:"visually-hidden",children:a}),o("div",{className:"local-dimensions-hubv2-sheet-band","aria-hidden":"true",children:o("span",{className:"local-dimensions-hubv2-grip"})}),r]})})};var g=b;export{g as default};
