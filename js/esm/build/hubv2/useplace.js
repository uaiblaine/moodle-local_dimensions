import{useEffect as b,useRef as w}from"react";import{load as i,notifyError as a}from"./amd";import{noteFocus as k,placeInBar as C,takeFocus as x}from"./barfocus";import{focusIsFree as P,hold as B,take as E}from"./carry";import{escapeHtml as O}from"./html";import{isRefusal as T}from"./moves";import{track as u}from"./pending";import{fill as _}from"./strings";import{announceDrawing as L}from"./untold";/**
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
 */const G=(r,m,y,h)=>{const p=w(null);b(()=>{p.current=r.current?.closest("[data-tab-content]")??null},[r]);const l=w(null),f=()=>{const e=Symbol("place");return l.current=e,h?.(),()=>{l.current===e&&(l.current=null)}},g=e=>{x(),E(0),e!==null&&P(document.activeElement,r.current)&&m[e].current?.focus()},d=async(e,t,o,n)=>{const s=L(()=>r.current?.isConnected===!0);(await i("local_dimensions/central/structure").catch(c=>{throw n?.(),s.end(),c})).whenNothingIsOpen(()=>{s.begin();const c=e();c!==null&&k(c),u("place",t()).then(()=>n?.(),v=>(n?.(),g(c),o(v))).catch(a).then(s.end,s.end)})};return{show:(e,t={})=>{const o=p.current;if(!o)return;const n=t.led?null:f();u("place",d(()=>(t.keep&&B(t.keep()),t.from??C(m)),async()=>(await i("local_dimensions/central/structure")).showFramework(o,e),a,n)).catch(a)},goTo:e=>{const t=e.type==="coursecat"?e.category:null,o=f();u("place",d(()=>"context",async()=>(await i("local_dimensions/central/context")).showContext(e.type,t),async n=>t!==null&&T(n)?(await i("local_dimensions/central/toast")).add(O(_(y.hubv2_context_refused,t.ownname)),{type:"warning"}):a(n),o)).catch(a)},leaving:()=>l.current!==null||!r.current?.isConnected}};export{G as usePlaces};
