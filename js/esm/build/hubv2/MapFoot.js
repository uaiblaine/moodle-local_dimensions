import{useLayoutEffect as k,useRef as z,useState as c}from"react";import{MiniMap as C}from"../../vendor/xyflow/xyflow.js";import D from"./Legend";import H from"./MapNote";import _ from"./MapTools";import{fewTools as j}from"./itemtools";import{Toolbar as q}from"./Toolbar";import{CRAMPED as B,isTight as G}from"./toolgroups";import{useScantMap as J}from"./useframing";import{useRoom as K}from"./useroom";import{useWords as Q}from"./usewords";import{jsx as s,jsxs as y}from"react/jsx-runtime";/**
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
 */const U={width:140,height:96},V=400,X={actions:[],primary:null,replaces:!1},Y=(l,n)=>{const[m,t]=c(!1),[d,f]=c(!1),[u,b]=c(!1);return k(()=>{const e=l.current?.parentElement;if(!e)return;const r=()=>{t(e.clientWidth<V),f(G(n,e.clientWidth)),b(e.clientWidth<B)};r();const o=new ResizeObserver(r);return o.observe(e),()=>o.disconnect()},[l,n]),{narrow:m,tight:d,cramped:u}},Z=l=>{const{labels:n,rtl:m,facts:t,read:d,subscribe:f,isWhole:u,onRun:b,arrange:e,onMinimap:r,far:o=null,line:g=null,note:w=null,legend:h,onRoom:L,low:v=!1}=l,{stacked:N=!1}=t,a=z(null),{cramped:I,...T}=Y(a,v),W=Q(a,v,t.arrange?.now??""),E=T.narrow||N,{tight:p}=T,x=J(a)&&t.arrange?.now==="network",i=l.minimap&&!N&&!p,R=o?.tools??X,[A,P]=c(!1);K(a,L);const M=!A,F=()=>{P(M),M&&i&&r(!1)},S=O=>{if(O!=="minimap"){b(O);return}P(!1),r(!i)};return y("div",{ref:a,className:"local-dimensions-hubv2-mapfoot",children:[s(_,{labels:n,rtl:m,facts:{...t,minimap:i,worded:W,tight:p,cramped:I},read:d,subscribe:f,isWhole:u,onRun:S,arrange:e}),g,o&&!g?s("div",{className:p?"local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight":"local-dimensions-hubv2-fartools",children:s(q,{labels:n,name:o.name,tools:p?j(R,!!o.opens):R,row:!1,menuopen:o.menuopen,rtl:m,onPress:o.onPress,opens:o.opens,menu:o.tools!==null})}):null,w?s(H,{note:w,gives:(T.narrow||v)&&(o!==null||!!g),scant:x}):null,i||h?y("div",{className:"local-dimensions-hubv2-mapend",children:[i?s(C,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:U}):null,h?s(D,{...h,place:"map",fold:E?{folded:M,toggle:F}:null}):null]}):null]})};var po=Z;export{V as NARROW,po as default};
