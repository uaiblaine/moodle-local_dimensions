import{isGone as R,isRefusal as _,reasonOf as y}from"./moves";import{fill as h,fillObject as k}from"./strings";/**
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
 */const v="invalidpersistenterror",d=(e,n)=>e.some(t=>t.id===n),P=({b:e,on:n},t,o)=>{const[r,s]=[d(t,e),d(o,e)];return s!==n?{kind:n?"unmade":"still",undo:!1,after:o}:r===n?{kind:n?"already":"notthere",undo:!1,after:o}:{kind:n?"made":"undone",undo:!0,after:o}},b=async({a:e,b:n},t)=>{const o=await t.nodes([e,n]).then(s=>s.map(i=>i.found),()=>[]),r=o.length===2&&o[0]!==o[1]?[o[0]?n:e]:[];return r.length>0?{kind:"gone",gone:r}:{kind:"refused",reason:""}},g=async(e,n,t)=>R(n)?b(e,t):{kind:"refused",reason:n.errorcode===v?"":y(n)},u=async(e,n,t=!1)=>{let o;try{o=await n.list(e.a)}catch(s){return R(s)?b(e,n):{kind:"unknown"}}return d(o,e.b)===e.on?{kind:e.on?"made":"undone",undo:!1,after:o}:e.on?{kind:t?"unmade":"lost",undo:!1,after:o}:{kind:"still",undo:!1,after:o}},N=async(e,n)=>{let t;try{t=await n.write(e)}catch{return u(e,n)}const[o,r,s]=t;if(o.status==="fulfilled"&&r.status==="fulfilled")return s.status==="fulfilled"?P(e,o.value,s.value):u(e,n,!0);const{reason:i}=[o,r].find(l=>l.status==="rejected");return _(i)?g(e,i,n):u(e,n)},A={made:["hubv2_rel_made",!1],undone:["hubv2_rel_undone",!1],already:["hubv2_rel_already",!1],notthere:["hubv2_rel_notthere",!1],unmade:["hubv2_rel_notmade",!0],still:["hubv2_rel_still",!0],lost:["hubv2_rel_lost",!0],unknown:["hubv2_rel_unknown",!0]},x=(e,n)=>({...e,names:Object.fromEntries([e.a,e.b].map(t=>[t,n(t)||(e.names?.[t]??"")]))}),O=(e,n,t,o)=>{const{a:r,b:s,on:i}=n,{names:l}=x(n,o),m=a=>k(e[a],{a:l[r],b:l[s]});if(t.kind==="gone"){const a=h(e.hubv2_move_gone,l[t.gone[0]]);return{text:a,said:a,failed:!0,whole:!0}}if(t.kind==="refused"){const a=t.reason===""?"":` ${h(e.hubv2_move_reason,t.reason)}`,c=m(i?"hubv2_rel_notmade":"hubv2_rel_notundone")+a;return{text:c,said:c,failed:!0,whole:!0}}const[p,w]=A[t.kind],f=m(p);return{text:f,said:f,failed:w,whole:!0}};export{u as readRelation,O as relationWords,N as runRelation,x as withNames};
