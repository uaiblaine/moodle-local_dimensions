import{ancestors as w,expandPath as y,insertChildren as P,settleMove as x}from"./tree";/**
 * The tree as a move leaves it, with whoever is still wanted below the one that moved.
 *
 * The branch a competency left forgets what was known below it (tree.settleMove()), since its depth, and so its taxonomy, changed.
 * One of those may be chosen for another parent by then, or wait for its own move: forgotten, it has no name, no place and no
 * parent to tell. So the branches down to it are read before anything is drawn, and it goes along in one change.
 *
 * @module     local_dimensions/hubv2/landing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=(o,m)=>{for(let n=0;n+1<o.length;n++){const a=m.get(o[n]);if(!a?.page.items.some(s=>s.id===o[n+1]))return a?.whole?null:o[n]}return null},k=async(o,m,n,a)=>{const{id:s}=m.node,r=new Map;for(;;){const i=o(),g=x(i,m),p=Object.keys(i.nodes).map(Number).filter(e=>e!==s&&!g.nodes[e]&&n(e)).map(e=>[...w(i,e),e]).filter(e=>e.includes(s)).map(e=>e.slice(e.indexOf(s))),l=p.map(e=>h(e,r)).find(e=>e!==null)??null;if(l===null){const e=p.reduce((t,b)=>y(b.slice(0,-1).reduce((u,c)=>{const f=r.get(c);return f&&u.nodes[c]?P(u,c,f.page):u},t),b.slice(0,-1)),g);return{tree:e,lost:p.map(t=>t[t.length-1]).filter(t=>!e.nodes[t])}}const d=r.get(l)?.page.items??[];try{const e=await a(l,d.length),t=[...d,...e.items];r.set(l,{page:{items:t,total:e.total},whole:e.items.length===0||t.length>=e.total})}catch{r.set(l,{page:{items:d,total:d.length},whole:!0})}}};export{k as landing};
