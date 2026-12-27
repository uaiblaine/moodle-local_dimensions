import{useEffect as f}from"react";import{EdgeLabelRenderer as h}from"../../vendor/xyflow/xyflow.js";import{CARD as d}from"./graph";import{useLinePointer as g}from"./uselinepointer";import{jsx as l,jsxs as R}from"react/jsx-runtime";/**
 * What shows which two cards a line joins: the one under the pointer and the one whose toolbar is open are drawn once more, wider,
 * with an edge round each of their cards, over the other lines and under the cards. The stylesheet draws the rest faint.
 *
 * It is a layer of its own, and what it shows changes nothing else: with the edges or the cards drawn anew for it, a pointer that
 * crosses a large map would take the browser with it.
 *
 * @module     local_dimensions/hubv2/LineMarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=4,b=12+a,p=["data-line","data-line-over","data-line-open"],y=({line:t,on:s,positions:o})=>R("g",{className:`local-dimensions-hubv2-linemark${s?" local-dimensions-hubv2-linemark--on":""}${t.away?" local-dimensions-hubv2-linemark--away":""}`,children:[l("path",{d:t.curve.path}),[...new Set([t.from,t.to])].filter(r=>o[r]).map(r=>l("rect",{x:o[r].x-a,y:o[r].y-a,width:d.width+2*a,height:d.height+2*a,rx:b},r))]}),k=({canvas:t,positions:s,open:o,...r})=>{const m=g(t,r),n=[o,m===o?null:m].flatMap(e=>e===null?[]:r.lines.filter(i=>i.key===e)),c=[n.length>0,n.some(({key:e})=>e===m),n.some(({key:e})=>e===o)].join();return f(()=>{const e=t.current;return c.split(",").forEach((i,u)=>e?.toggleAttribute(p[u],i==="true")),()=>p.forEach(i=>e?.removeAttribute(i))},[t,c]),n.length===0?null:l(h,{children:l("svg",{className:"local-dimensions-hubv2-linemarks","aria-hidden":"true",children:n.map(e=>l(y,{line:e,on:e.key===o,positions:s},e.key))})})};var M=k;export{M as default};
