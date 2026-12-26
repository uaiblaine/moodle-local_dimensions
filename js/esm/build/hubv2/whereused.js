import{treeOrder as f}from"./bulk";import{EXPAND_ALL_BOUND as b,visibleCount as h}from"./expandall";import{usageOf as P}from"./insights";import{ROOT as u,ancestors as y,isWithin as I}from"./tree";/**
 * Where the competencies in use are, for "See where it is used" of a branch and of a structure.
 *
 * The usage lens marks each competency with its own use and never with that of what is below it (lenses.ts), so a closed branch
 * whose uses are all further down reads as not used. What holds them is opened, as far as the panes can take: a structure may have
 * thousands in use, and those that stay closed are marked as the person opens them.
 *
 * @module     local_dimensions/hubv2/whereused
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=20,m=50,x=10,M=(n,i)=>[i,"courses","templates","plans"].find(s=>n?.answer.usage.some(r=>r[s]>0))??null,E=async(n,i,s,r)=>{const o=r.tree(),t=f(o).filter(e=>P(s,e,i)>0&&(n===u||I(o,e,n))).map(e=>({id:e,pathids:y(o,e)})),a=s.answer.usage.filter(e=>e[i]>0&&!o.nodes[e.competencyid]).map(e=>e.competencyid).slice(0,m*x);for(;a.length>0&&t.length<d;){const e=a.splice(0,m),c=await r.read(e);e.forEach((g,l)=>{const p=c[l]?.found?c[l].pathids??[]:null;p&&(n===u||p.includes(n))&&t.push({id:g,pathids:p})})}return t.slice(0,d)},N=async(n,i,s)=>{let r=[];for(const t of[!1,!0]){const a=r.length===0?await s.insights(t):null;r=a?await E(n,i,a,s):r}r.length===0&&n!==u&&s.openBranch(n);const o=new Set;for(const{id:t,pathids:a}of r){if(h(s.tree())>=b)break;await s.open(t,a),o.add(t)}return f(s.tree()).find(t=>o.has(t))??null};export{d as OPENED,m as PLACE_BATCH,M as measureInUse,N as openUses};
