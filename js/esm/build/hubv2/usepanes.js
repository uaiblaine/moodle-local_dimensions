import{useEffect as J,useLayoutEffect as W,useRef as t,useState as u}from"react";import{load as g,notifyError as C}from"./amd";import{OUTLINE_WIDTH as K,outlineBounds as Q,takeStoredWidth as V}from"./outlinewidth";import{panelDrawn as X,showsSelection as Y}from"./panelstate";import{isStacked as Z,openingWidth as $,panelBounds as ee}from"./panelwidth";import{clampWidth as S}from"./panewidth";/**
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
 */const ne=640,ue=x=>{const{saved:a,layout:h,workspace:c,sheet:z,content:I,moving:v,panes:w,fallback:y,onHide:_}=x,[N,H]=u(a.outline),[E,P]=u(a.panel),[d,p]=u(a.panelhidden),[U,q]=u(0),i=t({}),r=t(null),L=t("button"),T=t(null),O=t(null),M=t(null),m=t(null);J(()=>{g("local_dimensions/central/preferences").then(e=>{if(!e.isInitialised())return null;const n={...e.getDisplay().structure,...i.current},o=Number(n.outlinewidth),G=V(),f=i.current.outlinewidth===void 0?G:0;return P(Number(n.panelwidth)),p(n.panelhidden===!0),H(o||f),o===0&&f>0&&e.saveDisplay({structure:{outlinewidth:f}}),null}).catch(C)},[]),W(()=>{const e=w.current;if(!e)return;const n=()=>q(e.clientWidth);n();const o=new ResizeObserver(n);return o.observe(e),()=>o.disconnect()},[w]);const s=Z(c),k={stacked:s,sheet:z,hidden:d,moving:v,...I},R=X(k);W(()=>{const e=r.current;r.current=null,e!==null&&({rail:T,button:O,divider:M,name:m}[e].current??m.current??y.current)?.focus()},[R,s,y]);const l=e=>{i.current={...i.current,...e},g("local_dimensions/central/preferences").then(n=>(n.saveDisplay({structure:e}),null)).catch(C)},A=e=>{v||(L.current=e,r.current="rail",_(),d||(p(!0),l({panelhidden:!0})))},F=e=>{d&&(r.current=e?L.current:null,p(!1),l({panelhidden:!1}))},B=Q(U),b=N||K.initial,D=ee(c,h,b),j=E?S(D,E):$(c,h,b);return{stacked:s,drawn:R,describes:Y(k),outline:{width:S(B,b),bounds:()=>B,resize:(e,n)=>{H(e),n&&l({outlinewidth:e})}},panel:{width:j,shown:s?Math.min(ne,window.innerWidth):j,bounds:()=>D,resize:(e,n)=>{P(e),n&&l({panelwidth:e})}},hide:A,show:F,refs:{rail:T,button:O,divider:M,name:m}}};export{ue as usePanes};
