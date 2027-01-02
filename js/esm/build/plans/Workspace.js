import{useRef as p,useState as u}from"react";import m from"../hubv2/Bar";import{Fragment as i,jsx as t}from"react/jsx-runtime";/**
 * The workspace of the Learning plans tab, which has only its bar yet, with nothing in it.
 *
 * The bar is what the page waits for: once it is there the page's own context line stays covered (amd/src/central/context.js).
 *
 * @module     local_dimensions/plans/Workspace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=({labels:e,context:r,rtl:s})=>{const o=p(null),a={context:o,structure:o,menu:o,commands:o,view:o},[n,l]=u(null);return t("div",{className:"local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans",children:t(m,{labels:e,context:r,rtl:s,stacked:!1,buttons:a,layer:n,onLayer:l,onContext:()=>{},options:t(i,{})})})};var d=c;export{d as default};
