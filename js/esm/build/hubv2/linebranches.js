import{EXPAND_ALL_BOUND as c}from"./expandall";import{readEnds as w}from"./lineends";import{OPENED as b}from"./whereused";/**
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and of several no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y=(t,n)=>t.length>1&&n>=c,E=async(t,n)=>{const a=t.slice(0,b),s=new Map(a.flat().map(e=>[e,n.above(e)])),i=[...s].filter(([,e])=>e===null).map(([e])=>e);if(i.length>0){const e=await n.read(i);i.forEach((r,o)=>s.set(r,e[o]?.found?e[o].pathids??[]:null))}const p=[];for(const e of a){if(y(t,n.shown().size))break;p.push(e);for(const r of e){const o=s.get(r);o&&await n.open(r,o)}}const d=[...new Set(p.flat())].filter(e=>n.tree().nodes[e]===void 0),{found:m,gone:f,unread:l}=await w(d,n.witness(),n.read);for(const[e,{pathids:r}]of m)await n.open(e,r??[]);const u=n.shown();return{opened:a.filter(e=>e.every(r=>u.has(r))).length,gone:f,unread:l}};export{y as isFull,E as openEnds};
