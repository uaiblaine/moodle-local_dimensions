import{useEffect as $,useLayoutEffect as I,useRef as i,useState as r}from"react";import{load as C,notifyError as x}from"./amd";import{OUTLINE_WIDTH as ee,outlineBounds as ne,takeStoredWidth as te}from"./outlinewidth";import{panelDrawn as oe,showsSelection as ie}from"./panelstate";import{isStacked as se,openingWidth as le,panelBounds as re}from"./panelwidth";import{clampWidth as z}from"./panewidth";/**
 * The workspace's panes as they are drawn: how wide the outline and the panel are, whether they stand side by side, whether
 * the panel is there or its rail is, and where the focus goes as it comes and goes.
 *
 * What the viewer chose (a width, or none yet; the panel hidden) is kept apart from what is drawn, which is always worked
 * out from the choice and the room there is: a window made small for a moment changes no choice.
 *
 * The page's props give the first paint. After it the page's own store has the word (amd/src/central/preferences.js): the
 * tab may have been drawn again before the server heard of the last choice.
 *
 * A panel nobody hid nor showed may start hidden where the workspace is narrower than a width it is given (`hidesbelow`). That is
 * no choice, so nothing of it is saved, and the first one made ends it.
 *
 * On a workspace too narrow for them side by side the panel is a sheet (usesheet.ts), which none of these choices says anything of.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const ue=640,_=(s,t)=>t==="structure"?s:{isInitialised:s.isInitialised,getDisplay:()=>({structure:{outlinewidth:0,panelwidth:0,panelhidden:null,...s.getDisplay()[t]}}),saveDisplay:({structure:u})=>s.saveDisplay({[t]:u})},fe=s=>{const{saved:t,layout:u,workspace:l,sheet:N,content:U,panes:v,fallback:P,onHide:q,section:H="structure",takeStored:A=te,hidesbelow:F=0}=s,[G,k]=r(t.outline),[E,O]=r(t.panel),[J,h]=r(t.panelhidden===!0),[K,m]=r(t.panelhidden===null),f=K?l>0&&l<F:J,[Q,V]=r(0),a=i({}),c=i(null),D=i("button"),L=i(null),M=i(null),T=i(null),b=i(null);$(()=>{C("local_dimensions/central/preferences").then(e=>{const n=_(e,H);if(!n.isInitialised())return null;const o={...n.getDisplay().structure,...a.current},j=Number(o.outlinewidth),Z=A(),w=a.current.outlinewidth===void 0?Z:0;return O(Number(o.panelwidth)),h(o.panelhidden===!0),m(o.panelhidden===null),k(j||w),j===0&&w>0&&n.saveDisplay({structure:{outlinewidth:w}}),null}).catch(x)},[]),I(()=>{const e=v.current;if(!e)return;const n=()=>V(e.clientWidth);n();const o=new ResizeObserver(n);return o.observe(e),()=>o.disconnect()},[v]);const d=se(l),S={stacked:d,sheet:N,hidden:f,...U},R=oe(S);I(()=>{const e=c.current;c.current=null,e!==null&&({rail:L,button:M,divider:T,name:b}[e].current??b.current??P.current)?.focus()},[R,d,P]);const p=e=>{a.current={...a.current,...e},C("local_dimensions/central/preferences").then(n=>(_(n,H).saveDisplay({structure:e}),null)).catch(x)},X=e=>{D.current=e,c.current="rail",q(),f||(h(!0),m(!1),p({panelhidden:!0}))},Y=e=>{f&&(c.current=e?D.current:null,h(!1),m(!1),p({panelhidden:!1}))},W=ne(Q),y=G||ee.initial,g=re(l,u,y),B=E?z(g,E):le(l,u,y);return{stacked:d,drawn:R,describes:ie(S),outline:{width:z(W,y),bounds:()=>W,resize:(e,n)=>{k(e),n&&p({outlinewidth:e})}},panel:{width:B,shown:d?Math.min(ue,window.innerWidth):B,bounds:()=>g,resize:(e,n)=>{O(e),n&&p({panelwidth:e})}},hide:X,show:Y,refs:{rail:L,button:M,divider:T,name:b}}};export{fe as usePanes};
