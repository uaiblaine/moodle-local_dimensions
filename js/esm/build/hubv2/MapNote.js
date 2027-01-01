import{useState as s}from"react";import{Fragment as p,jsx as t,jsxs as n}from"react/jsx-runtime";/**
 * What is written on the map of what it does not show, and why (boardnote.ts).
 *
 * All of it where there is room. On a narrow or a low map it gives way once the current item's toolbar stands beside it: it folds
 * to its few words, a button that unfolds it, and is called by all of it, folded or not. While the board is read it says so, which
 * a screen reader hears from the workspace.
 *
 * @module     local_dimensions/hubv2/MapNote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=({note:a,gives:o})=>{const[e,i]=s(!1);return!o||a.brief===""?n("p",{className:"local-dimensions-hubv2-mapnote","data-region":"map-note","aria-hidden":a.waits?!0:void 0,children:[a.text,a.again?n(p,{children:[" ",t("button",{type:"button",className:"btn btn-link btn-sm p-0",onClick:a.again.run,children:a.again.words})]}):null]}):t("button",{type:"button","data-region":"map-note","aria-label":a.text,"aria-expanded":e,className:"local-dimensions-hubv2-mapnote local-dimensions-hubv2-mapnote--folds",onClick:()=>i(!e),children:n("span",{className:"local-dimensions-hubv2-mapnote-words",children:[e?a.text:a.brief," ",t("i",{className:`fa ${e?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]})})};var l=r;export{l as default};
