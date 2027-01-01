import{memo as s}from"react";import{EdgeLabelRenderer as p}from"../../vendor/xyflow/xyflow.js";import{isHexColour as f}from"./html";import{LAYERS as l}from"./maplayers";import{jsx as o}from"react/jsx-runtime";/**
 * The frames of the board, one round each domain, under all that is drawn on the map.
 *
 * They are drawing alone: who is under whom is said in each card's name. A frame has its domain's colour, where somebody chose one,
 * and else the quiet line of every edge.
 *
 * @module     local_dimensions/hubv2/BoardFrames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n="--local-dimensions-hubv2-frame",c=({frames:a})=>o(p,{children:a.map(({key:e,x:m,y:t,width:d,height:i,colour:r})=>o("div",{className:"local-dimensions-hubv2-boardframe","data-frame":e,"aria-hidden":"true",style:{left:m,top:t,width:d,height:i,zIndex:l.frames,...f(r)?{[n]:r}:{}}},e))});var S=s(c);export{S as default};
