import{currentFirst as p,pairName as o,pairOf as u,relatedOf as c}from"./relationlines";/**
 * The relations made in this visit, the newest first, so that a wrong one is undone some pairs later: with their branches closed
 * nothing on the map tells one from another. They are kept with the names they were made with, and in memory alone.
 *
 * One is in it when the write itself made it: of a pair that was there, or that nobody answered for, nothing says whose it is. What
 * was undone goes, wherever it was undone, and comes back when that is undone too. What was read since it was made wins over it: a
 * pair a colleague undid is none any more, though this visit made it, and a press on the two relates them anew.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/madepairs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=(e,r,i=null)=>{const t=new Set(r.map(a=>o(...a))),n=e.filter(({pair:a})=>i!==null&&!a.includes(i)||t.has(o(...a)));return n.length===e.length?e:n},h=(e,{a:r,b:i,names:t={}},n)=>{const{kind:a}=n;if(a==="gone")return e.filter(({pair:s})=>!s.some(f=>n.gone.includes(f)));const l="after"in n?d(e,n.after.map(s=>u(r,s.id)),r):e,m=l.filter(({pair:s})=>o(...s)!==o(r,i));return a==="made"&&n.undo?[{pair:u(r,i),names:t},...m]:(a==="undone"||a==="notthere")&&m.length!==l.length?m:l},M=(e,r,i)=>{const[t,n]=p(r,i);return{a:t,b:n,on:!1,names:e.find(a=>o(...a.pair)===o(...r))?.names}},R=(e,r,i)=>new Set([...c(e,r),...i.map(({pair:t})=>t).filter(t=>t.includes(e)).map(([t,n])=>t===e?n:t)]);export{h as madeAfter,d as madeSince,R as partnersOf,M as undoOf};
