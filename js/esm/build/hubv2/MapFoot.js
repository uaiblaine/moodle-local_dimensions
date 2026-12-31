import{useLayoutEffect as I,useRef as W,useState as f}from"react";import{MiniMap as x}from"../../vendor/xyflow/xyflow.js";import E from"./Legend";import D from"./MapTools";import{Toolbar as F}from"./Toolbar";import{useRoom as z}from"./useroom";import{jsx as t,jsxs as g}from"react/jsx-runtime";/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit one
 * line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the legend
 * is folded, and it and the overview map are not both open: opening one closes the other. On a narrow workspace there is no
 * overview map, the legend is folded whatever the map's width, and over the map's toolbar stands the current card's while the cards
 * are too small to carry it (toolgroups.toolsAway()); on a wide one it stands beside that toolbar, and over it only where both do
 * not fit one line.
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A={width:140,height:96},H=400,S=480,_={actions:[],primary:null,replaces:!1},j=o=>{const[s,a]=f(!1),[n,p]=f(!1);return I(()=>{const l=o.current?.parentElement;if(!l)return;const i=()=>{a(l.clientWidth<H),p(l.clientWidth>=S)};i();const m=new ResizeObserver(i);return m.observe(l),()=>m.disconnect()},[o]),{narrow:s,worded:n}},k=o=>{const{labels:s,rtl:a,facts:n,read:p,subscribe:l,isWhole:i,onRun:m,onMinimap:b,far:e=null,line:v=null,legend:c,onRoom:w}=o,{stacked:T=!1}=n,r=o.minimap&&!T,d=W(null),M=j(d),O=M.narrow||T,P=n.relate?{...n.relate,worded:M.worded}:null,[N,h]=f(!1);z(d,w);const u=!N,y=()=>{h(u),u&&r&&b(!1)},L=R=>{if(R!=="minimap"){m(R);return}h(!1),b(!r)};return g("div",{ref:d,className:"local-dimensions-hubv2-mapfoot",children:[t(D,{labels:s,rtl:a,facts:{...n,minimap:r,relate:P},read:p,subscribe:l,isWhole:i,onRun:L}),v,e&&!v?t("div",{className:"local-dimensions-hubv2-fartools",children:t(F,{labels:s,name:e.name,tools:e.tools??_,row:!1,menuopen:e.menuopen,rtl:a,onPress:e.onPress,opens:e.opens,menu:e.tools!==null})}):null,o.note?t("p",{className:"local-dimensions-hubv2-mapnote","data-region":"map-note",children:o.note}):null,r||c?g("div",{className:"local-dimensions-hubv2-mapend",children:[r?t(x,{pannable:!0,zoomable:!0,ariaLabel:s.hubv2_minimap,style:A}):null,c?t(E,{...c,place:"map",fold:O?{folded:u,toggle:y}:null}):null]}):null]})};var Q=k;export{H as NARROW,S as WORDED,Q as default};
