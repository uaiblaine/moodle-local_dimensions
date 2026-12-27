import{currentFirst as p,pairName as o,pairOf as u,relatedOf as f}from"./relationlines";/**
 * The relations made in this visit, the newest first, so that a wrong one is undone some pairs later: with their branches closed
 * nothing on the map tells one from another. They are kept with the names they were made with, and in memory alone.
 *
 * One is in it when the write itself made it: of a pair that was there, or that nobody answered for, nothing says whose it is. What
 * was undone goes, wherever it was undone, and comes back when that is undone too.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/madepairs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=(e,{a:n,b:a,names:t={}},r)=>{const{kind:i}=r;if(i==="gone")return e.filter(({pair:l})=>!l.some(m=>r.gone.includes(m)));const s=e.filter(({pair:l})=>o(...l)!==o(n,a));return i==="made"&&r.undo?[{pair:u(n,a),names:t},...s]:(i==="undone"||i==="notthere")&&s.length!==e.length?s:e},P=(e,n,a)=>{const[t,r]=p(n,a);return{a:t,b:r,on:!1,names:e.find(i=>o(...i.pair)===o(...n))?.names}},R=(e,n,a)=>new Set([...f(e,n),...a.map(({pair:t})=>t).filter(t=>t.includes(e)).map(([t,r])=>t===e?r:t)]);export{d as madeAfter,R as partnersOf,P as undoOf};
