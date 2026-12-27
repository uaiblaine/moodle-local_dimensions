import{useLayoutEffect as w,useRef as L,useState as M}from"react";import{MiniMap as O}from"../../vendor/xyflow/xyflow.js";import I from"./Legend";import x from"./MapTools";import{Toolbar as E}from"./Toolbar";import{useRoom as W}from"./useroom";import{jsx as l,jsxs as v}from"react/jsx-runtime";/**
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
 */const F={width:140,height:96},z=400,A=e=>{const[n,r]=M(!1);return w(()=>{const o=e.current?.parentElement;if(!o)return;const a=()=>r(o.clientWidth<z);a();const i=new ResizeObserver(a);return i.observe(o),()=>i.disconnect()},[e]),n},H=e=>{const{labels:n,rtl:r,facts:o,read:a,subscribe:i,isWhole:T,onRun:h,onMinimap:f,far:s=null,legend:m,onRoom:P}=e,{stacked:d=!1}=o,t=e.minimap&&!d,p=L(null),R=A(p)||d,[g,u]=M(!1);W(p,P);const c=!g,y=()=>{u(c),c&&t&&f(!1)},N=b=>{if(b!=="minimap"){h(b);return}u(!1),f(!t)};return v("div",{ref:p,className:"local-dimensions-hubv2-mapfoot",children:[l(x,{labels:n,rtl:r,facts:{...o,minimap:t},read:a,subscribe:i,isWhole:T,onRun:N}),s?l("div",{className:"local-dimensions-hubv2-fartools",children:l(E,{labels:n,name:s.name,tools:s.tools,row:!1,menuopen:s.menuopen,rtl:r,onPress:s.onPress})}):null,t||m?v("div",{className:"local-dimensions-hubv2-mapend",children:[t?l(O,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:F}):null,m?l(I,{...m,place:"map",fold:R?{folded:c,toggle:y}:null}):null]}):null]})};var B=H;export{z as NARROW,B as default};
