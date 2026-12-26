import{useEffect as d,useRef as y}from"react";import{load as r,notifyError as n}from"./amd";import{noteFocus as w,placeInBar as h,takeFocus as k}from"./barfocus";import{focusIsFree as x,hold as P,take as g}from"./carry";import{escapeHtml as v}from"./html";import{isRefusal as C}from"./moves";import{track as s}from"./pending";import{fill as b}from"./strings";/**
 * Goes somewhere else from the workspace: to another structure, to another context, or to the same structure as the server now
 * has it. Each draws the tab again, once nothing is open that the drawing would throw away.
 *
 * What asked for it has the focus again afterwards: the button of the bar is noted right before the tab is drawn (barfocus.ts),
 * and the workspace that comes takes the note. When the drawing fails everything stays as it was, the page's script included
 * (amd/src/central/structure.js and context.js write a new place down only with the answer): what was noted for a workspace
 * that never came is let go of, the reason is said, and the button has the focus, unless the person has gone on.
 *
 * @module     local_dimensions/hubv2/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S=(a,l,u)=>{const i=y(null);d(()=>{i.current=a.current?.closest("[data-tab-content]")??null},[a]);const p=e=>{k(),g(0),e!==null&&x(document.activeElement,a.current)&&l[e].current?.focus()},m=async(e,t,o)=>{(await r("local_dimensions/central/structure")).whenNothingIsOpen(()=>{const c=e();c!==null&&w(c),s("place",t()).catch(f=>(p(c),o(f)))})};return{show:(e,t={})=>{const o=i.current;o&&s("place",m(()=>(t.keep&&P(t.keep()),t.from??h(l)),async()=>(await r("local_dimensions/central/structure")).showFramework(o,e),n)).catch(n)},goTo:e=>{const t=e.type==="coursecat"?e.category:null;s("place",m(()=>"context",async()=>(await r("local_dimensions/central/context")).showContext(e.type,t),async o=>t!==null&&C(o)?(await r("local_dimensions/central/toast")).add(v(b(u.hubv2_context_refused,t.ownname)),{type:"warning"}):n(o))).catch(n)}}};export{S as usePlaces};
