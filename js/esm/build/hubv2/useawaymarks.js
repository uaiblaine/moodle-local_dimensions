import{useEffect as g,useRef as h}from"react";import{ROOT as k}from"./tree";/**
 * Asks what became of the competencies that are marked and not in the tree any more, while a rule is simulated: a mark goes with a
 * competency that is gone for good, whatever took it out of the tree, and stays with one that was only moved (Z9 of S10).
 *
 * Each is asked about once, as it is found missing. One that is still somewhere is asked about again once the branch the server
 * told it in is read whole and does not have it. A question nobody answers changes nothing, and is asked again as the tree changes.
 *
 * @module     local_dimensions/hubv2/useawaymarks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=(s,e)=>{if(!e)return e===void 0;const r=s.branches[e.parent];return r!==void 0&&r!==e.branch&&r.ids.length>=r.total},T=[],M=(s,e,r)=>{const u=s?.marks??T,p=h(new Map),c=h({tree:e,host:r});c.current={tree:e,host:r},g(()=>{const t=p.current,f=u.filter(n=>!e.nodes[n]);[...t.keys()].filter(n=>!f.includes(n)).forEach(n=>t.delete(n));const o=f.filter(n=>w(e,t.get(n)));o.length!==0&&(o.forEach(n=>t.set(n,null)),c.current.host.find(o).then(n=>{const{tree:b,host:{gone:y}}=c.current;o.forEach((a,i)=>{const l=n[i];if(l&&t.has(a)){const m=l[l.length-1]??k;t.set(a,{parent:m,branch:b.branches[m]})}});const d=o.filter((a,i)=>n[i]===null);return d.length>0&&y(d),null}).catch(()=>o.forEach(n=>t.delete(n))))},[u,e])};export{M as useAwayMarks};
