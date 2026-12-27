import{isGone as c,isRefusal as p,reasonOf as w}from"./moves";import{fill as h,fillObject as _}from"./strings";/**
 * What became of a relation that was asked for, or to be undone, and whether it is this workspace's to undo.
 *
 * Core answers a pair it has just related and one that was related already with the same `true`, so an Undo offered on that answer
 * could take a colleague's relation away. The list is read right before the write and right after it, in the one request: what
 * they say is what is told, and only a change seen between the two is offered back. A reading that comes later says what is
 * stored and nothing of who did it, so it offers none.
 *
 * The three answers are looked at one by one. The write that was answered is done, whatever becomes of the reading after it: a
 * refusal of that one is no refusal of the relation.
 *
 * Pure but for what it is lent to ask the server with: Jest runs it over the copy of core (fakecore.ts).
 *
 * @module     local_dimensions/hubv2/relations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k="invalidpersistenterror",d=(e,t)=>e.some(r=>r.id===t),y=({b:e,on:t},r,n)=>{const[o,s]=[d(r,e),d(n,e)];return s!==t?{kind:t?"unmade":"still",undo:!1,after:n}:o===t?{kind:t?"already":"notthere",undo:!1,after:n}:{kind:t?"made":"undone",undo:!0,after:n}},R=async({a:e,b:t},r)=>{const n=await r.nodes([e,t]).then(s=>s.map(i=>i.found),()=>[]),o=n.length===2&&n[0]!==n[1]?[n[0]?t:e]:[];return o.length>0?{kind:"gone",gone:o}:{kind:"refused",reason:""}},v=async(e,t,r)=>c(t)?R(e,r):{kind:"refused",reason:t.errorcode===k?"":w(t)},u=async(e,t,r=!1)=>{let n;try{n=await t.list(e.a)}catch(s){return c(s)?R(e,t):{kind:"unknown"}}return d(n,e.b)===e.on?{kind:e.on?"made":"undone",undo:!1,after:n}:e.on?{kind:r?"unmade":"lost",undo:!1,after:n}:{kind:"still",undo:!1,after:n}},x=async(e,t)=>{let r;try{r=await t.write(e)}catch{return u(e,t)}const[n,o,s]=r;if(n.status==="fulfilled"&&o.status==="fulfilled")return s.status==="fulfilled"?y(e,n.value,s.value):u(e,t,!0);const{reason:i}=[n,o].find(a=>a.status==="rejected");return p(i)?v(e,i,t):u(e,t)},P={made:["hubv2_rel_made",!1],undone:["hubv2_rel_undone",!1],already:["hubv2_rel_already",!1],notthere:["hubv2_rel_notthere",!1],unmade:["hubv2_rel_notmade",!0],still:["hubv2_rel_still",!0],lost:["hubv2_rel_lost",!0],unknown:["hubv2_rel_unknown",!0]},I=(e,{a:t,b:r,on:n},o,s)=>{const i=l=>_(e[l],{a:s(t),b:s(r)});if(o.kind==="gone"){const l=h(e.hubv2_move_gone,s(o.gone[0]));return{text:l,said:l,failed:!0,whole:!0}}if(o.kind==="refused"){const l=o.reason===""?"":` ${h(e.hubv2_move_reason,o.reason)}`,f=i(n?"hubv2_rel_notmade":"hubv2_rel_notundone")+l;return{text:f,said:f,failed:!0,whole:!0}}const[a,b]=P[o.kind],m=i(a);return{text:m,said:m,failed:b,whole:!0}};export{u as readRelation,I as relationWords,x as runRelation};
