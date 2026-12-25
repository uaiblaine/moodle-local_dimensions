import{Fragment as h,useEffect as w,useRef as F,useState as u}from"react";import{mapTools as M}from"./toolgroups";import{toolbarKey as x}from"./toolbarkeys";import{jsx as s,jsxs as g}from"react/jsx-runtime";/**
 * The map's own toolbar: zoom, fit, the overview map, and with the map alone "Expand all" and "Collapse all" (toolgroups.ts says
 * what it holds).
 *
 * One Tab stop, right after the map's, with the arrows between its buttons (toolbarkeys.ts). It hears the map's view and keeps
 * the whole per cent alone, so a pan draws nothing here again.
 *
 * @module     local_dimensions/hubv2/MapTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const N=(o,n)=>{const[r,d]=u(()=>Math.round(o().zoom*100));return w(()=>{const i=p=>d(Math.round(p.zoom*100));return i(o()),n(i)},[o,n]),r},V=({labels:o,rtl:n,facts:r,read:d,subscribe:i,onRun:p})=>{const b=N(d,i),[f,v]=u("zoomout"),l=F({}),c=M(o,{...r,percent:b}),a=c.flat(),m=Math.max(0,a.findIndex(e=>e.id===f)),y=e=>{const t=x(a.length,m,e,n);t!==null&&(e.preventDefault(),e.stopPropagation(),l.current[a[t].id]?.focus())},T=e=>s("button",{ref:t=>{l.current[e.id]=t},type:"button",className:e.text===void 0?"local-dimensions-hubv2-iconbtn local-dimensions-tip":"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-percent local-dimensions-tip","data-tool":e.id,"data-dim-tip":e.tip,"aria-label":e.name,"aria-pressed":e.pressed,"aria-disabled":e.disabled?!0:void 0,tabIndex:a[m].id===e.id?0:-1,onFocus:()=>v(e.id),onClick:()=>{e.disabled||p(e.id)},children:e.text??s("i",{className:`fa ${e.icon}`,"aria-hidden":"true"})},e.id);return s("div",{className:"local-dimensions-hubv2-maptools",role:"toolbar","aria-label":o.hubv2_a11y_controls,onKeyDown:y,children:c.map((e,t)=>g(h,{children:[t>0?s("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,e.map(T)]},e[0].id))})};var k=V;export{k as default};
