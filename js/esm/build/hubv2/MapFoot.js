import{useLayoutEffect as F,useRef as z,useState as a}from"react";import{MiniMap as C}from"../../vendor/xyflow/xyflow.js";import H from"./Legend";import S from"./MapNote";import _ from"./MapTools";import{fewTools as j}from"./itemtools";import{Toolbar as k}from"./Toolbar";import{CRAMPED as q,isTight as B}from"./toolgroups";import{useRoom as G}from"./useroom";import{jsx as t,jsxs as y}from"react/jsx-runtime";/**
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
 */const J={width:140,height:96},K=400,Q=580,U={actions:[],primary:null,replaces:!1},V=(s,e)=>{const[i,m]=a(!1),[d,f]=a(!1),[u,b]=a(!1),[h,p]=a(!1);return F(()=>{const o=s.current?.parentElement;if(!o)return;const n=()=>{m(o.clientWidth<K),f(!e&&o.clientWidth>=Q),b(B(e,o.clientWidth)),p(o.clientWidth<q)};n();const l=new ResizeObserver(n);return l.observe(o),()=>l.disconnect()},[s,e]),{narrow:i,worded:d,tight:u,cramped:h}},X=s=>{const{labels:e,rtl:i,facts:m,read:d,subscribe:f,isWhole:u,onRun:b,arrange:h,onMinimap:p,far:o=null,line:n=null,note:l=null,legend:g,onRoom:L,low:w=!1}=s,{stacked:R=!1}=m,v=z(null),{worded:W,cramped:I,...T}=V(v,w),E=T.narrow||R,{tight:c}=T,r=s.minimap&&!R&&!c,N=o?.tools??U,[x,P]=a(!1);G(v,L);const M=!x,D=()=>{P(M),M&&r&&p(!1)},A=O=>{if(O!=="minimap"){b(O);return}P(!1),p(!r)};return y("div",{ref:v,className:"local-dimensions-hubv2-mapfoot",children:[t(_,{labels:e,rtl:i,facts:{...m,minimap:r,worded:W,tight:c,cramped:I},read:d,subscribe:f,isWhole:u,onRun:A,arrange:h}),n,o&&!n?t("div",{className:c?"local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight":"local-dimensions-hubv2-fartools",children:t(k,{labels:e,name:o.name,tools:c?j(N,!!o.opens):N,row:!1,menuopen:o.menuopen,rtl:i,onPress:o.onPress,opens:o.opens,menu:o.tools!==null})}):null,l?t(S,{note:l,gives:(T.narrow||w)&&(o!==null||!!n)}):null,r||g?y("div",{className:"local-dimensions-hubv2-mapend",children:[r?t(C,{pannable:!0,zoomable:!0,ariaLabel:e.hubv2_minimap,style:J}):null,g?t(H,{...g,place:"map",fold:E?{folded:M,toggle:D}:null}):null]}):null]})};var ro=X;export{K as NARROW,Q as WORDED,ro as default};
