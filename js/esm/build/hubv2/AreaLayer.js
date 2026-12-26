import{useLayoutEffect as t}from"react";import{jsx as a}from"react/jsx-runtime";/**
 * The rectangle of picking by area, over the map, with how many cards it touches beside it. It says nothing to assistive
 * technology: whoever draws it sees it, and the dock's count tells what was picked.
 *
 * @module     local_dimensions/hubv2/AreaLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=({layerRef:r,place:e,count:o})=>(t(e,[e]),a("div",{ref:r,className:"local-dimensions-hubv2-area","aria-hidden":"true",children:a("span",{className:"local-dimensions-hubv2-areacount",children:o})}));var c=n;export{c as default};
