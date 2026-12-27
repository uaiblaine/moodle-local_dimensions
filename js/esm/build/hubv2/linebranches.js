import{EXPAND_ALL_BOUND as m,visibleCount as f}from"./expandall";import{OPENED as l}from"./whereused";/**
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=async(p,o)=>{const n=p.slice(0,l),t=new Map(n.flat().map(e=>[e,o.above(e)])),i=[...t].filter(([,e])=>e===null).map(([e])=>e);if(i.length>0){const e=await o.read(i);i.forEach((s,r)=>t.set(s,e[r]?.found?e[r].pathids??[]:null))}for(const[e,s]of n.entries()){if(f(o.tree())>=m)return e;for(const r of s){const a=t.get(r);a&&await o.open(r,a)}}return n.length};export{d as openEnds};
