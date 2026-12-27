import{EXPAND_ALL_BOUND as c,visibleCount as b}from"./expandall";import{drawnSet as w}from"./lenses";import{readEnds as P}from"./lineends";import{OPENED as y}from"./whereused";/**
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and of several no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=(t,r)=>t.length>1&&b(r)>=c,A=async(t,r)=>{const i=t.slice(0,y),a=new Map(i.flat().map(e=>[e,r.above(e)])),s=[...a].filter(([,e])=>e===null).map(([e])=>e);if(s.length>0){const e=await r.read(s);s.forEach((n,o)=>a.set(n,e[o]?.found?e[o].pathids??[]:null))}const p=[];for(const e of i){if(g(t,r.tree()))break;p.push(e);for(const n of e){const o=a.get(n);o&&await r.open(n,o)}}const d=[...new Set(p.flat())].filter(e=>r.tree().nodes[e]===void 0),{found:m,gone:f,unread:l}=await P(d,r.witness(),r.read);for(const[e,{pathids:n}]of m)await r.open(e,n??[]);const u=w(r.tree());return{opened:i.filter(e=>e.every(n=>u.has(n))).length,gone:f,unread:l}};export{g as isFull,A as openEnds};
