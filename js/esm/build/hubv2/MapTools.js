import{Fragment as V,useRef as x,useState as F}from"react";import{mapTools as M}from"./toolgroups";import{toolbarKey as N}from"./toolbarkeys";import{useViewValue as p}from"./useviewvalue";import{jsx as a,jsxs as K}from"react/jsx-runtime";/**
 * The map's own toolbar: zoom, fit, the overview map, and with the map alone "Expand all" and "Collapse all" (toolgroups.ts says
 * what it holds). On a narrow workspace it is zoom and fit alone, and fit leads back from the whole tree.
 *
 * One Tab stop, right after the map's, with the arrows between its buttons (toolbarkeys.ts). It hears the map's view and keeps
 * the whole per cent alone, and whether that is the view of the whole tree, so a pan draws nothing here again.
 *
 * @module     local_dimensions/hubv2/MapTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=t=>Math.round(t.zoom*100),I=()=>!1,R=({labels:t,rtl:c,facts:m,read:i,subscribe:s,isWhole:u=I,onRun:b})=>{const f=p(i,s,g),v=p(i,s,u),[y,h]=F("zoomout"),r=x({}),d=M(t,{...m,percent:f,whole:v}),n=d.flat(),l=Math.max(0,n.findIndex(o=>o.id===y)),T=o=>{const e=N(n.length,l,o,c);e!==null&&(o.preventDefault(),o.stopPropagation(),r.current[n[e].id]?.focus())},w=o=>a("button",{ref:e=>{r.current[o.id]=e},type:"button",className:o.text===void 0?"local-dimensions-hubv2-iconbtn local-dimensions-tip":"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-percent local-dimensions-tip","data-tool":o.id,"data-dim-tip":o.tip,"aria-label":o.name,"aria-pressed":o.pressed,"aria-disabled":o.disabled?!0:void 0,tabIndex:n[l].id===o.id?0:-1,onFocus:()=>h(o.id),onClick:()=>{o.disabled||b(o.id)},children:o.text??a("i",{className:`fa ${o.icon}`,"aria-hidden":"true"})},o.id);return a("div",{className:"local-dimensions-hubv2-maptools",role:"toolbar","aria-label":t.hubv2_a11y_controls,onKeyDown:T,children:d.map((o,e)=>K(V,{children:[e>0?a("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,o.map(w)]},o[0].id))})};var P=R;export{P as default};
