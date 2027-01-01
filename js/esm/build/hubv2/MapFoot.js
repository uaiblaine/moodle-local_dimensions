import{useLayoutEffect as z,useRef as C,useState as c}from"react";import{MiniMap as D}from"../../vendor/xyflow/xyflow.js";import H from"./Legend";import S from"./MapNote";import _ from"./MapTools";import{fewTools as j}from"./itemtools";import{Toolbar as k}from"./Toolbar";import{CRAMPED as q,isTight as B}from"./toolgroups";import{useRoom as G}from"./useroom";import{useWords as J}from"./usewords";import{jsx as t,jsxs as y}from"react/jsx-runtime";/**
 * What stands at the map's foot: the toolbar at the start; at the end the overview map, while it is asked for, over the legend
 * of the lens.
 *
 * Outside React Flow, whose own box is written left to right whatever the page is. Where the toolbar and the legend do not fit one
 * line the legend goes over the toolbar (styles.css), so nothing here covers anything else at any width. On a narrow map the legend
 * is folded, and it and the overview map are not both open: opening one closes the other. On a narrow workspace there is no
 * overview map, the legend is folded whatever the map's width, and over the map's toolbar stands the current card's while the cards
 * are too small to carry it (toolgroups.toolsAway()); on a wide one it stands beside that toolbar, and over it only where both do
 * not fit one line. In a low window they always share one, for which both give up what they can do without (toolgroups.isTight()).
 *
 * The room it takes is told as it changes, since the map is framed over it and no card may keep the focus under it.
 *
 * @module     local_dimensions/hubv2/MapFoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const K={width:140,height:96},Q=400,U={actions:[],primary:null,replaces:!1},V=(s,n)=>{const[i,l]=c(!1),[d,f]=c(!1),[u,b]=c(!1);return z(()=>{const e=s.current?.parentElement;if(!e)return;const r=()=>{l(e.clientWidth<Q),f(B(n,e.clientWidth)),b(e.clientWidth<q)};r();const o=new ResizeObserver(r);return o.observe(e),()=>o.disconnect()},[s,n]),{narrow:i,tight:d,cramped:u}},X=s=>{const{labels:n,rtl:i,facts:l,read:d,subscribe:f,isWhole:u,onRun:b,arrange:e,onMinimap:r,far:o=null,line:h=null,note:w=null,legend:g,onRoom:L,low:v=!1}=s,{stacked:N=!1}=l,m=C(null),{cramped:I,...T}=V(m,v),W=J(m,v,l.arrange?.now??""),E=T.narrow||N,{tight:p}=T,a=s.minimap&&!N&&!p,R=o?.tools??U,[x,P]=c(!1);G(m,L);const M=!x,A=()=>{P(M),M&&a&&r(!1)},F=O=>{if(O!=="minimap"){b(O);return}P(!1),r(!a)};return y("div",{ref:m,className:"local-dimensions-hubv2-mapfoot",children:[t(_,{labels:n,rtl:i,facts:{...l,minimap:a,worded:W,tight:p,cramped:I},read:d,subscribe:f,isWhole:u,onRun:F,arrange:e}),h,o&&!h?t("div",{className:p?"local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight":"local-dimensions-hubv2-fartools",children:t(k,{labels:n,name:o.name,tools:p?j(R,!!o.opens):R,row:!1,menuopen:o.menuopen,rtl:i,onPress:o.onPress,opens:o.opens,menu:o.tools!==null})}):null,w?t(S,{note:w,gives:(T.narrow||v)&&(o!==null||!!h)}):null,a||g?y("div",{className:"local-dimensions-hubv2-mapend",children:[a?t(D,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:K}):null,g?t(H,{...g,place:"map",fold:E?{folded:M,toggle:A}:null}):null]}):null]})};var ao=X;export{Q as NARROW,ao as default};
