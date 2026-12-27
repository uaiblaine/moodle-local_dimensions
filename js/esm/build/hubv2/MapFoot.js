import{useLayoutEffect as L,useRef as O,useState as T}from"react";import{MiniMap as I}from"../../vendor/xyflow/xyflow.js";import x from"./Legend";import E from"./MapTools";import{Toolbar as W}from"./Toolbar";import{useRoom as F}from"./useroom";import{jsx as l,jsxs as M}from"react/jsx-runtime";/**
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
 */const z={width:140,height:96},A=400,H=e=>{const[n,r]=T(!1);return L(()=>{const o=e.current?.parentElement;if(!o)return;const a=()=>r(o.clientWidth<A);a();const i=new ResizeObserver(a);return i.observe(o),()=>i.disconnect()},[e]),n},j=e=>{const{labels:n,rtl:r,facts:o,read:a,subscribe:i,isWhole:R,onRun:h,onMinimap:d,far:s=null,line:f=null,legend:m,onRoom:P}=e,{stacked:u=!1}=o,t=e.minimap&&!u,p=O(null),g=H(p)||u,[N,b]=T(!1);F(p,P);const c=!N,y=()=>{b(c),c&&t&&d(!1)},w=v=>{if(v!=="minimap"){h(v);return}b(!1),d(!t)};return M("div",{ref:p,className:"local-dimensions-hubv2-mapfoot",children:[l(E,{labels:n,rtl:r,facts:{...o,minimap:t},read:a,subscribe:i,isWhole:R,onRun:w}),f,s&&!f?l("div",{className:"local-dimensions-hubv2-fartools",children:l(W,{labels:n,name:s.name,tools:s.tools,row:!1,menuopen:s.menuopen,rtl:r,onPress:s.onPress})}):null,t||m?M("div",{className:"local-dimensions-hubv2-mapend",children:[t?l(I,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:z}):null,m?l(x,{...m,place:"map",fold:g?{folded:c,toggle:y}:null}):null]}):null]})};var C=j;export{A as NARROW,C as default};
