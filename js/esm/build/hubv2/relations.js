import{isGone as g,isRefusal as k,reasonOf as v}from"./moves";import{fill as w,fillObject as c}from"./strings";/**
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
 */const P="invalidpersistenterror",f=(e,n)=>e.some(o=>o.id===n),x=({b:e,on:n},o,t)=>{const[r,s]=[f(o,e),f(t,e)];return s!==n?{kind:n?"unmade":"still",undo:!1,after:t}:r===n?{kind:n?"already":"notthere",undo:!1,after:t}:{kind:n?"made":"undone",undo:!0,after:t}},y=async({a:e,b:n},o)=>{const t=await o.nodes([e,n]).then(s=>s.map(a=>a.found),()=>[]),r=t.length===2&&t[0]!==t[1]?[t[0]?n:e]:[];return r.length>0?{kind:"gone",gone:r}:{kind:"refused",reason:""}},A=async(e,n,o)=>g(n)?y(e,o):{kind:"refused",reason:n.errorcode===P?"":v(n)},m=async(e,n,o=!1)=>{let t;try{t=await n.list(e.a)}catch(s){return g(s)?y(e,n):{kind:"unknown"}}return f(t,e.b)===e.on?{kind:e.on?"made":"undone",undo:!1,after:t}:e.on?{kind:o?"unmade":"lost",undo:!1,after:t}:{kind:"still",undo:!1,after:t}},D=async(e,n)=>{let o;try{o=await n.write(e)}catch{return m(e,n)}const[t,r,s]=o;if(t.status==="fulfilled"&&r.status==="fulfilled")return s.status==="fulfilled"?x(e,t.value,s.value):m(e,n,!0);const{reason:a}=[t,r].find(i=>i.status==="rejected");return k(a)?A(e,a,n):m(e,n)},E={made:["hubv2_rel_made",!1],undone:["hubv2_rel_undone",!1],already:["hubv2_rel_already",!1],notthere:["hubv2_rel_notthere",!1],unmade:["hubv2_rel_notmade",!0],still:["hubv2_rel_still",!0],lost:["hubv2_rel_lost",!0],unknown:["hubv2_rel_unknown",!0]},I=(e,n)=>({...e,names:Object.fromEntries([e.a,e.b].map(o=>[o,n(o)||(e.names?.[o]??"")]))}),S=(e,{a:n,b:o,on:t,names:r},s)=>s?c(e[t?"hubv2_rel_making":"hubv2_rel_undoing"],{a:r[n],b:r[o]}):e["core:loading"],[u,d]=["",""],N=(e,n,o)=>c(e,{a:u,b:d}).split(new RegExp(`([${u}${d}])`)).filter(t=>t!=="").map(t=>({text:{[u]:n,[d]:o}[t]??t,name:t===u||t===d})),T=(e,n,o,t)=>{const{a:r,b:s,on:a}=n,{names:i}=I(n,t),R=l=>c(e[l],{a:i[r],b:i[s]});if(o.kind==="gone"){const l=w(e.hubv2_move_gone,i[o.gone[0]]);return{text:l,said:l,failed:!0,whole:!0}}if(o.kind==="refused"){const l=o.reason===""?"":` ${w(e.hubv2_move_reason,o.reason)}`,_=R(a?"hubv2_rel_notmade":"hubv2_rel_notundone")+l;return{text:_,said:_,failed:!0,whole:!0}}const[h,b]=E[o.kind],p=R(h);return{text:p,said:p,failed:b,whole:!0,...b?{}:{parts:N(e[h],i[r],i[s])}}};export{m as readRelation,S as relationWait,T as relationWords,D as runRelation,I as withNames};
