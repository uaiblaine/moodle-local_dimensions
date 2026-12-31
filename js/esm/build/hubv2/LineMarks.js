import{useEffect as u}from"react";import{EdgeLabelRenderer as f}from"../../vendor/xyflow/xyflow.js";import{useLinePointer as h}from"./uselinepointer";import{jsx as l,jsxs as k}from"react/jsx-runtime";/**
 * What shows which two cards a line joins: the one under the pointer and the one whose toolbar is open are drawn once more, wider,
 * with an edge round each of their cards, over the other lines and under the cards. The stylesheet draws the rest faint.
 *
 * It is a layer of its own, and what it shows changes nothing else: with the edges or the cards drawn anew for it, a pointer that
 * crosses a large map would take the browser with it.
 *
 * @module     local_dimensions/hubv2/LineMarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=4,g=12+i,d=["data-line","data-line-over","data-line-open"],R=({line:o,on:s,boxes:t})=>k("g",{className:`local-dimensions-hubv2-linemark${s?" local-dimensions-hubv2-linemark--on":""}${o.away?" local-dimensions-hubv2-linemark--away":""}`,children:[l("path",{d:o.curve.path}),[...new Set([o.from,o.to])].filter(r=>t[r]).map(r=>l("rect",{x:t[r].x-i,y:t[r].y-i,width:t[r].width+2*i,height:t[r].height+2*i,rx:g},r))]}),b=({canvas:o,boxes:s,open:t,...r})=>{const c=h(o,r),n=[t,c===t?null:c].flatMap(e=>e===null?[]:r.lines.filter(a=>a.key===e)),m=[n.length>0,n.some(({key:e})=>e===c),n.some(({key:e})=>e===t)].join();return u(()=>{const e=o.current;return m.split(",").forEach((a,p)=>e?.toggleAttribute(d[p],a==="true")),()=>d.forEach(a=>e?.removeAttribute(a))},[o,m]),n.length===0?null:l(f,{children:l("svg",{className:"local-dimensions-hubv2-linemarks","aria-hidden":"true",children:n.map(e=>l(R,{line:e,on:e.key===t,boxes:s},e.key))})})};var E=b;export{E as default};
