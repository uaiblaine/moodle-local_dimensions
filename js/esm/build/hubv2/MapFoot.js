import{useLayoutEffect as W,useRef as I,useState as f}from"react";import{MiniMap as x}from"../../vendor/xyflow/xyflow.js";import E from"./Legend";import D from"./MapTools";import{Toolbar as F}from"./Toolbar";import{useRoom as z}from"./useroom";import{jsx as r,jsxs as w}from"react/jsx-runtime";/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit
 * one line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the
 * legend is folded, and it and the overview map are not both open: opening one closes the other. On a narrow workspace there is no
 * overview map, the legend is folded whatever the map's width, and over the map's toolbar stands the current card's while the cards
 * are too small to carry it (toolgroups.toolsAway()).
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A={width:140,height:96},H=400,j=480,k=n=>{const[t,a]=f(!1),[o,p]=f(!1);return W(()=>{const e=n.current?.parentElement;if(!e)return;const i=()=>{a(e.clientWidth<H),p(e.clientWidth>=j)};i();const m=new ResizeObserver(i);return m.observe(e),()=>m.disconnect()},[n]),{narrow:t,worded:o}},S=n=>{const{labels:t,rtl:a,facts:o,read:p,subscribe:e,isWhole:i,onRun:m,onMinimap:b,far:l=null,line:v=null,legend:d,onRoom:P}=n,{stacked:M=!1}=o,s=n.minimap&&!M,c=I(null),R=k(c),g=R.narrow||M,N=o.relate?{...o.relate,worded:R.worded}:null,[y,T]=f(!1);z(c,P);const u=!y,L=()=>{T(u),u&&s&&b(!1)},O=h=>{if(h!=="minimap"){m(h);return}T(!1),b(!s)};return w("div",{ref:c,className:"local-dimensions-hubv2-mapfoot",children:[r(D,{labels:t,rtl:a,facts:{...o,minimap:s,relate:N},read:p,subscribe:e,isWhole:i,onRun:O}),v,l&&!v?r("div",{className:"local-dimensions-hubv2-fartools",children:r(F,{labels:t,name:l.name,tools:l.tools,row:!1,menuopen:l.menuopen,rtl:a,onPress:l.onPress})}):null,s||d?w("div",{className:"local-dimensions-hubv2-mapend",children:[s?r(x,{pannable:!0,zoomable:!0,ariaLabel:t.hubv2_minimap,style:A}):null,d?r(E,{...d,place:"map",fold:g?{folded:u,toggle:L}:null}):null]}):null]})};var K=S;export{H as NARROW,j as WORDED,K as default};
