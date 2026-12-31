import{memo as d}from"react";import{EdgeLabelRenderer as l}from"../../vendor/xyflow/xyflow.js";import{LAYERS as t}from"./maplayers";import{jsx as e,jsxs as n}from"react/jsx-runtime";/**
 * The relations' lines while there are too many for each to be an element: one path for all of them, under the lines that keep
 * their own look (relationlines.ts says which) and over the tree's. Those that lead to what is not drawn are a second one, since
 * they are fainter.
 *
 * A press on one is found by its place, as on any other, so nothing is lost with the elements.
 *
 * @module     local_dimensions/hubv2/LineCrowd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a={zIndex:t.crowd},i=({drawn:o,away:r})=>e(l,{children:n("svg",{className:"local-dimensions-hubv2-linecrowd",style:a,"data-region":"line-crowd","aria-hidden":"true",children:[o?e("path",{d:o}):null,r?e("path",{className:"local-dimensions-hubv2-linecrowd-away",d:r}):null]})});var p=d(i);export{p as default};
