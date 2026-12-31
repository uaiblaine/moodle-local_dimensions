import{useLayoutEffect as I,useRef as W,useState as f}from"react";import{MiniMap as x}from"../../vendor/xyflow/xyflow.js";import E from"./Legend";import D from"./MapTools";import{Toolbar as F}from"./Toolbar";import{useRoom as z}from"./useroom";import{jsx as r,jsxs as w}from"react/jsx-runtime";/**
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
 */const A={width:140,height:96},H=400,S=480,_={actions:[],primary:null,replaces:!1},j=l=>{const[s,a]=f(!1),[e,p]=f(!1);return I(()=>{const n=l.current?.parentElement;if(!n)return;const i=()=>{a(n.clientWidth<H),p(n.clientWidth>=S)};i();const m=new ResizeObserver(i);return m.observe(n),()=>m.disconnect()},[l]),{narrow:s,worded:e}},k=l=>{const{labels:s,rtl:a,facts:e,read:p,subscribe:n,isWhole:i,onRun:m,onMinimap:b,far:o=null,line:v=null,legend:c,onRoom:O}=l,{stacked:T=!1}=e,t=l.minimap&&!T,d=W(null),M=j(d),P=M.narrow||T,g=e.relate?{...e.relate,worded:M.worded}:null,[N,R]=f(!1);z(d,O);const u=!N,y=()=>{R(u),u&&t&&b(!1)},L=h=>{if(h!=="minimap"){m(h);return}R(!1),b(!t)};return w("div",{ref:d,className:"local-dimensions-hubv2-mapfoot",children:[r(D,{labels:s,rtl:a,facts:{...e,minimap:t,relate:g},read:p,subscribe:n,isWhole:i,onRun:L}),v,o&&!v?r("div",{className:"local-dimensions-hubv2-fartools",children:r(F,{labels:s,name:o.name,tools:o.tools??_,row:!1,menuopen:o.menuopen,rtl:a,onPress:o.onPress,opens:o.opens,menu:o.tools!==null})}):null,t||c?w("div",{className:"local-dimensions-hubv2-mapend",children:[t?r(x,{pannable:!0,zoomable:!0,ariaLabel:s.hubv2_minimap,style:A}):null,c?r(E,{...c,place:"map",fold:P?{folded:u,toggle:y}:null}):null]}):null]})};var Q=k;export{H as NARROW,S as WORDED,Q as default};
