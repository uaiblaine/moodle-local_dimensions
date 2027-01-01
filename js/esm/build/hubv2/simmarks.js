import{MARK_CLASSES as b,MARK_REACH as _,childLine as h,givenWords as g}from"./lenses";import{cardWords as y,isLacking as L,stateWords as v}from"./simwords";import{fill as O,fillObject as w}from"./strings";import{ROOT as c}from"./tree";/**
 * What each item shows while a rule is simulated, in the place of what the rules lens says of it: a sign (SimSign.tsx), a look, and
 * how far its own rule is; what the legend counts; and what a press on it does, by the pointer.
 *
 * What a child gives is read from the rule its parent is judged by (simulation.partOf()) and not from the lens's answer: with two
 * readings a card could say three points where its parent counted two.
 *
 * The chain stops at a parent only once something of it is done: one that is set to do nothing stops it from the start, but there
 * is no chain there yet.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=n=>new Set(n.touched.filter(e=>n.standingOf(e)?.stops)),f=(n,e,t)=>{if(n.marked.has(t))return"marked";if(n.byrule.has(t))return"byrule";const o=n.standingOf(t),r=o!==null&&L(o)?"lacks":"open";return e?"stops":r},P=(n,e)=>f(n,n.touched.includes(e)&&n.standingOf(e)?.stops===!0,e),x=(n,e,t)=>n==="marked"||n==="byrule"?"done":n==="stops"?"stops":e?e.state==="never"?"cannotfire":"ruled":t?"counted":"quiet",p={marked:"hubv2_sim_ismarked",byrule:"hubv2_sim_isdone",stops:"hubv2_sim_stopshere",lacks:"",open:""},M=({labels:n,nameOf:e,parentOf:t},{points:o,required:r},i)=>{const s=e(t(i)??c);return o===null?O(n.hubv2_lens_rule_countedsaid,s):w(n.hubv2_lens_rule_childsaid,{points:h(n,{points:o,required:r}),name:s})},A=(n,e,t,o)=>{const{labels:r}=n,[i,s,u]=[e.standingOf(o),e.partOf(o),f(e,t,o)],l=x(u,i,s),a=i&&y(r,i),m=s&&g(r,s.points===null?void 0:{points:s.points,required:s.required},i!==null),d=[...a?.line??[],...m?.line??[]].join(" \xB7 "),S=p[u]===""?[]:[r[p[u]]];return{className:b[l],reach:_[l],icon:"",line:d,full:[...a?.line??[],...m?.full??[]].join(" \xB7 "),said:[...S,...i?v(r,i):[],...s?[M(n,s,o)]:[]].join(", "),meta:{text:a?a.lead:d,icon:"",dashed:!1,sign:u,kept:a?.kept??""},...i?{ruled:!0}:{}}},j=(n,e,t)=>{const o=k(e);return new Map(t.map(r=>[r,A(n,e,o.has(r),r)]))},q=(n,e)=>n.isDone(e)&&n.partOf(e)!==null,z=(n,e)=>[["marked",n.hubv2_sim_entry_marked,e.marked.size],["byrule",n.hubv2_sim_entry_byrule,e.byrule.size],["stops",n.hubv2_sim_entry_stops,k(e).size]].map(([t,o,r])=>({key:t,swatch:"",reach:0,line:null,label:o,count:r,row:null,sign:t})),K=(n,{marked:e,byrule:t})=>{const o={look:"refused",words:n.hubv2_sim_structure,said:n.hubv2_sim_structure},r={look:"open",words:n.hubv2_sim_press,said:""},i={look:"told",words:n.hubv2_sim_unpress,said:""},s={look:"told",words:n.hubv2_sim_already,said:""};return u=>u===c?o:e.has(u)?i:t.has(u)?s:r};export{q as flowsUp,P as signOf,z as simEntries,K as simLooks,j as simMarks,k as stopsIn};
