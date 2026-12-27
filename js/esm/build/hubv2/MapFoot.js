import{useLayoutEffect as L,useRef as P,useState as b}from"react";import{MiniMap as w}from"../../vendor/xyflow/xyflow.js";import y from"./Legend";import O from"./MapTools";import{useRoom as x}from"./useroom";import{jsx as m,jsxs as u}from"react/jsx-runtime";/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit
 * one line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the
 * legend is folded, and it and the overview map are not both open: opening one closes the other.
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E={width:140,height:96},I=400,F=e=>{const[n,a]=b(!1);return L(()=>{const o=e.current?.parentElement;if(!o)return;const t=()=>a(o.clientWidth<I);t();const r=new ResizeObserver(t);return r.observe(o),()=>r.disconnect()},[e]),n},z=e=>{const{labels:n,rtl:a,facts:o,read:t,subscribe:r,onRun:v,minimap:s,onMinimap:c,legend:l,onRoom:M,over:R}=e,i=P(null),g=F(i),[h,d]=b(!1);x(i,M);const p=!h,N=()=>{d(p),p&&c(!1)},T=f=>{if(f!=="minimap"){v(f);return}d(!1),c(!s)};return u("div",{ref:i,className:"local-dimensions-hubv2-mapfoot",children:[m(O,{labels:n,rtl:a,facts:{...o,minimap:s},read:t,subscribe:r,onRun:T}),s||l?u("div",{className:"local-dimensions-hubv2-mapend",children:[s?m(w,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:E}):null,l?m(y,{...l,place:"map",fold:g?{folded:p,toggle:N}:null}):null]}):null,R]})};var S=z;export{I as NARROW,S as default};
