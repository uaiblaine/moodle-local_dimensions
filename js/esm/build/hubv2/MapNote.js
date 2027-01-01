import{useState as l}from"react";import{Fragment as d,jsx as n,jsxs as o}from"react/jsx-runtime";/**
 * What is written on the map of what it does not show, and why (boardnote.ts).
 *
 * All of it where there is room. On a narrow or a low map it gives way once the current item's toolbar stands beside it: it folds
 * to its few words, a button that unfolds it, and is called by all of it, folded or not. While the board is read it says so, which
 * a screen reader hears from the workspace.
 *
 * @module     local_dimensions/hubv2/MapNote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=({note:a,gives:i,scant:t=!1})=>{const[e,s]=l(!1);return!i&&!t||a.brief===""?o("p",{className:"local-dimensions-hubv2-mapnote","data-region":"map-note","aria-hidden":a.waits?!0:void 0,children:[a.text,a.again?o(d,{children:[" ",n("button",{type:"button",className:"btn btn-link btn-sm p-0",onClick:a.again.run,children:a.again.words})]}):null]}):n("button",{type:"button","data-region":"map-note","aria-label":a.text,title:t&&!e?a.text:void 0,"aria-expanded":e,className:"local-dimensions-hubv2-mapnote local-dimensions-hubv2-mapnote--folds",onClick:()=>s(!e),children:o("span",{className:"local-dimensions-hubv2-mapnote-words",children:[t&&!e?n("i",{className:"fa fa-circle-info","aria-hidden":"true"}):null,e?a.text:!t&&a.brief," ",n("i",{className:`fa ${e?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]})})};var m=r;export{m as default};
