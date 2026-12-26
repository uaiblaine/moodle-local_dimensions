import{useEffect as v,useRef as d}from"react";import{load as s,notifyError as c}from"./amd";import{noteFocus as k,placeInBar as b,takeFocus as P}from"./barfocus";import{focusIsFree as g,hold as x,take as C}from"./carry";import{escapeHtml as B}from"./html";import{isRefusal as L}from"./moves";import{track as u}from"./pending";import{fill as E}from"./strings";/**
 * Goes somewhere else from the workspace: to another structure, to another context, or to the same structure as the server now
 * has it. Each draws the tab again, once nothing is open that the drawing would throw away.
 *
 * What asked for it has the focus again afterwards: the button of the bar is noted right before the tab is drawn (barfocus.ts),
 * and the workspace that comes takes the note. When the drawing fails everything stays as it was, the page's script included
 * (amd/src/central/structure.js and context.js write a new place down only with the answer): what was noted for a workspace
 * that never came is let go of, the reason is said, and the button has the focus, unless the person has gone on.
 *
 * An answer to something asked before may lead elsewhere too: a structure that is gone, or was deleted, gives its place to
 * another. It leads nowhere once the person has asked for a place of their own (leaving()), which it would take them out of.
 *
 * @module     local_dimensions/hubv2/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const q=(a,m,w)=>{const p=d(null);v(()=>{p.current=a.current?.closest("[data-tab-content]")??null},[a]);const l=d(null),i=()=>{const e=Symbol("place");return l.current=e,()=>{l.current===e&&(l.current=null)}},y=e=>{P(),C(0),e!==null&&g(document.activeElement,a.current)&&m[e].current?.focus()},f=async(e,t,n,o)=>{(await s("local_dimensions/central/structure").catch(r=>{throw o?.(),r})).whenNothingIsOpen(()=>{const r=e();r!==null&&k(r),u("place",t()).then(()=>o?.(),h=>(o?.(),y(r),n(h))).catch(c)})};return{show:(e,t={})=>{const n=p.current;if(!n)return;const o=t.led?null:i();u("place",f(()=>(t.keep&&x(t.keep()),t.from??b(m)),async()=>(await s("local_dimensions/central/structure")).showFramework(n,e),c,o)).catch(c)},goTo:e=>{const t=e.type==="coursecat"?e.category:null,n=i();u("place",f(()=>"context",async()=>(await s("local_dimensions/central/context")).showContext(e.type,t),async o=>t!==null&&L(o)?(await s("local_dimensions/central/toast")).add(B(E(w.hubv2_context_refused,t.ownname)),{type:"warning"}):c(o),n)).catch(c)},toList:e=>{const t=i();return e().finally(t)},leaving:()=>l.current!==null||!a.current?.isConnected}};export{q as usePlaces};
