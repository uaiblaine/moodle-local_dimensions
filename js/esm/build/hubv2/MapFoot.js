import{useLayoutEffect as I,useRef as C,useState as c}from"react";import{MiniMap as D}from"../../vendor/xyflow/xyflow.js";import H from"./Legend";import _ from"./MapNote";import j from"./MapTools";import{fewTools as q}from"./itemtools";import{Toolbar as B}from"./Toolbar";import{CRAMPED as G,isTight as J}from"./toolgroups";import{useScantMap as K}from"./useframing";import{useRoom as Q}from"./useroom";import{useWords as U}from"./usewords";import{jsx as s,jsxs as L}from"react/jsx-runtime";/**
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
 */const V={width:140,height:96},X=400,Y={actions:[],primary:null,replaces:!1},Z=(l,n)=>{const[m,t]=c(!1),[d,f]=c(!1),[u,b]=c(!1);return I(()=>{const e=l.current?.parentElement;if(!e)return;const r=()=>{t(e.clientWidth<X),f(J(n,e.clientWidth)),b(e.clientWidth<G)};r();const o=new ResizeObserver(r);return o.observe(e),()=>o.disconnect()},[l,n]),{narrow:m,tight:d,cramped:u}},$=l=>{const{labels:n,rtl:m,facts:t,read:d,subscribe:f,isWhole:u,onRun:b,arrange:e,onMinimap:r,far:o=null,line:g=null,note:R=null,legend:h,onRoom:W,low:v=!1,folds:T}=l,{stacked:P=!1}=t,a=C(null),{cramped:E,...M}=Z(a,v),x=U(a,v,t.arrange?.now??""),A=[M.narrow,P,T].includes(!0),{tight:p}=M,F=K(a)&&t.arrange?.now==="network",i=l.minimap&&!P&&!p,O=o?.tools??Y,[S,w]=c(!1);Q(a,W),I(()=>{T&&w(!1)},[T]);const N=!S,k=()=>{w(N),N&&i&&r(!1)},z=y=>{if(y!=="minimap"){b(y);return}w(!1),r(!i)};return L("div",{ref:a,className:"local-dimensions-hubv2-mapfoot",children:[s(j,{labels:n,rtl:m,facts:{...t,minimap:i,worded:x,tight:p,cramped:E},read:d,subscribe:f,isWhole:u,onRun:z,arrange:e}),g,o&&!g?s("div",{className:p?"local-dimensions-hubv2-fartools local-dimensions-hubv2-fartools--tight":"local-dimensions-hubv2-fartools",children:s(B,{labels:n,name:o.name,tools:p?q(O,!!o.opens):O,row:!1,menuopen:o.menuopen,rtl:m,onPress:o.onPress,opens:o.opens,menu:o.tools!==null})}):null,R?s(_,{note:R,gives:(M.narrow||v)&&(o!==null||!!g),scant:F}):null,i||h?L("div",{className:"local-dimensions-hubv2-mapend",children:[i?s(D,{pannable:!0,zoomable:!0,ariaLabel:n.hubv2_minimap,style:V}):null,h?s(H,{...h,place:"map",fold:A?{folded:N,toggle:k}:null}):null]}):null]})};var co=$;export{X as NARROW,co as default};
