import{useEffect as G,useLayoutEffect as j,useRef as t,useState as u}from"react";import{load as W,notifyError as C}from"./amd";import{OUTLINE_WIDTH as J,outlineBounds as K,takeStoredWidth as Q}from"./outlinewidth";import{panelDrawn as V,showsSelection as X}from"./panelstate";import{isStacked as Y,openingWidth as Z,panelBounds as $}from"./panelwidth";import{clampWidth as S}from"./panewidth";/**
 * The workspace's panes as they are drawn: how wide the outline and the panel are, whether they stand side by side, whether
 * the panel is there or its rail is, and where the focus goes as it comes and goes.
 *
 * What the viewer chose (a width, or none yet; the panel hidden) is kept apart from what is drawn, which is always worked
 * out from the choice and the room there is: a window made small for a moment changes no choice.
 *
 * The page's props give the first paint. After it the page's own store has the word (amd/src/central/preferences.js): the
 * tab may have been drawn again before the server heard of the last choice.
 *
 * On a workspace too narrow for them side by side the panel is a sheet (usesheet.ts), which none of these choices says anything of.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const ee=640,le=g=>{const{saved:a,layout:h,workspace:c,sheet:x,content:z,panes:w,fallback:v,onHide:I}=g,[_,y]=u(a.outline),[H,E]=u(a.panel),[d,p]=u(a.panelhidden),[N,U]=u(0),i=t({}),r=t(null),P=t("button"),L=t(null),T=t(null),O=t(null),m=t(null);G(()=>{W("local_dimensions/central/preferences").then(e=>{if(!e.isInitialised())return null;const n={...e.getDisplay().structure,...i.current},o=Number(n.outlinewidth),F=Q(),f=i.current.outlinewidth===void 0?F:0;return E(Number(n.panelwidth)),p(n.panelhidden===!0),y(o||f),o===0&&f>0&&e.saveDisplay({structure:{outlinewidth:f}}),null}).catch(C)},[]),j(()=>{const e=w.current;if(!e)return;const n=()=>U(e.clientWidth);n();const o=new ResizeObserver(n);return o.observe(e),()=>o.disconnect()},[w]);const s=Y(c),M={stacked:s,sheet:x,hidden:d,...z},k=V(M);j(()=>{const e=r.current;r.current=null,e!==null&&({rail:L,button:T,divider:O,name:m}[e].current??m.current??v.current)?.focus()},[k,s,v]);const l=e=>{i.current={...i.current,...e},W("local_dimensions/central/preferences").then(n=>(n.saveDisplay({structure:e}),null)).catch(C)},q=e=>{P.current=e,r.current="rail",I(),d||(p(!0),l({panelhidden:!0}))},A=e=>{d&&(r.current=e?P.current:null,p(!1),l({panelhidden:!1}))},R=K(N),b=_||J.initial,B=$(c,h,b),D=H?S(B,H):Z(c,h,b);return{stacked:s,drawn:k,describes:X(M),outline:{width:S(R,b),bounds:()=>R,resize:(e,n)=>{y(e),n&&l({outlinewidth:e})}},panel:{width:D,shown:s?Math.min(ee,window.innerWidth):D,bounds:()=>B,resize:(e,n)=>{E(e),n&&l({panelwidth:e})}},hide:q,show:A,refs:{rail:L,button:T,divider:O,name:m}}};export{le as usePanes};
