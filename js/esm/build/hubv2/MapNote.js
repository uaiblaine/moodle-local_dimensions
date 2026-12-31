import{useState as s}from"react";import{jsx as o,jsxs as r}from"react/jsx-runtime";/**
 * What is written on the map of what it does not show, and why (boardnote.ts).
 *
 * All of it where there is room. On a narrow or a low map it gives way once the current item's toolbar stands beside it: it folds
 * to its few words, a button that unfolds it, and is called by all of it, folded or not. While the board is read it says so, which
 * a screen reader hears from the workspace.
 *
 * @module     local_dimensions/hubv2/MapNote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=({note:e,gives:t})=>{const[a,n]=s(!1);return!t||e.brief===""?o("p",{className:"local-dimensions-hubv2-mapnote","data-region":"map-note","aria-hidden":e.waits?!0:void 0,children:e.text}):o("button",{type:"button","data-region":"map-note","aria-label":e.text,"aria-expanded":a,className:"local-dimensions-hubv2-mapnote local-dimensions-hubv2-mapnote--folds",onClick:()=>n(!a),children:r("span",{className:"local-dimensions-hubv2-mapnote-words",children:[a?e.text:e.brief," ",o("i",{className:`fa ${a?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]})})};var p=i;export{p as default};
