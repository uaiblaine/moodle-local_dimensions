import{partsOf as y}from"./move";import{isGone as p,isRefusal as g,reasonOf as k}from"./moves";import{fill as b,fillObject as _}from"./strings";/**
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
 */const v="invalidpersistenterror",d=(e,n)=>e.some(t=>t.id===n),P=({b:e,on:n},t,o)=>{const[r,s]=[d(t,e),d(o,e)];return s!==n?{kind:n?"unmade":"still",undo:!1,after:o}:r===n?{kind:n?"already":"notthere",undo:!1,after:o}:{kind:n?"made":"undone",undo:!0,after:o}},w=async({a:e,b:n},t)=>{const o=await t.nodes([e,n]).then(s=>s.map(a=>a.found),()=>[]),r=o.length===2&&o[0]!==o[1]?[o[0]?n:e]:[];return r.length>0?{kind:"gone",gone:r}:{kind:"refused",reason:""}},A=async(e,n,t)=>p(n)?w(e,t):{kind:"refused",reason:n.errorcode===v?"":k(n)},u=async(e,n,t=!1)=>{let o;try{o=await n.list(e.a)}catch(s){return p(s)?w(e,n):{kind:"unknown"}}return d(o,e.b)===e.on?{kind:e.on?"made":"undone",undo:!1,after:o}:e.on?{kind:t?"unmade":"lost",undo:!1,after:o}:{kind:"still",undo:!1,after:o}},D=async(e,n)=>{let t;try{t=await n.write(e)}catch{return u(e,n)}const[o,r,s]=t;if(o.status==="fulfilled"&&r.status==="fulfilled")return s.status==="fulfilled"?P(e,o.value,s.value):u(e,n,!0);const{reason:a}=[o,r].find(i=>i.status==="rejected");return g(a)?A(e,a,n):u(e,n)},x={made:["hubv2_rel_made",!1],undone:["hubv2_rel_undone",!1],already:["hubv2_rel_already",!1],notthere:["hubv2_rel_notthere",!1],unmade:["hubv2_rel_notmade",!0],still:["hubv2_rel_still",!0],lost:["hubv2_rel_lost",!0],unknown:["hubv2_rel_unknown",!0]},E=(e,n)=>({...e,names:Object.fromEntries([e.a,e.b].map(t=>[t,n(t)||(e.names?.[t]??"")]))}),W=(e,{a:n,b:t,on:o,names:r},s)=>s?_(e[o?"hubv2_rel_making":"hubv2_rel_undoing"],{a:r[n],b:r[t]}):e["core:loading"],S=(e,n,t,o)=>{const{a:r,b:s,on:a}=n,{names:i}=E(n,o),m=l=>_(e[l],{a:i[r],b:i[s]});if(t.kind==="gone"){const l=b(e.hubv2_move_gone,i[t.gone[0]]);return{text:l,said:l,failed:!0,whole:!0}}if(t.kind==="refused"){const l=t.reason===""?"":` ${b(e.hubv2_move_reason,t.reason)}`,R=m(a?"hubv2_rel_notmade":"hubv2_rel_notundone")+l;return{text:R,said:R,failed:!0,whole:!0}}const[f,c]=x[t.kind],h=m(f);return{text:h,said:h,failed:c,whole:!0,...c?{}:{parts:y(e[f],{a:i[r],b:i[s]})}}};export{u as readRelation,W as relationWait,S as relationWords,D as runRelation,E as withNames};
