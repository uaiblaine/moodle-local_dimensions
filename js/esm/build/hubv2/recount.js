import{insertChildren as s,isBranchOld as l,putFresh as p}from"./tree";/**
 * Puts a competency as it was just read, with its branch. One with more children than its branch has, or fewer, has them read
 * first, and both are put at once: a rule may be of all of them, and between the two it would be judged by the new number with the
 * children of the old one.
 *
 * While they are read nothing is put, and an answer that is to be judged with them waits (after()). Where they cannot
 * be read the competency is put all the same, and its branch is stale from then on (tree.Branch).
 *
 * @module     local_dimensions/hubv2/recount
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=(t,e,r)=>{const n=t.nodes[e.id];if(!n)return t;const u=(n.readat??0)>(e.readat??0)?t:p(t,e);return r?s(u,e.id,r):u},P=()=>{const t=new Set;return{put:(e,{treeRef:r,commit:n,read:u})=>{if(!e.haschildren||!l(r.current,e))return n(o=>p(o,e)),null;const i=u(e.id).then(o=>n(d=>c(d,e,o)),o=>{throw n(d=>c(d,e,null)),o}),a=i.catch(()=>{}).then(()=>t.delete(a));return t.add(a),i},after:async e=>{const r=await e;return await Promise.all([...t]),r}}};export{P as recounter};
