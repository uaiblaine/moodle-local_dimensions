import{insertChildren as p,isBranchOld as m,putFresh as i}from"./tree";/**
 * Puts a competency as it was just read, with its branch. One with more children than its branch has, or fewer, has them read
 * first, and both are put at once: a rule may be of all of them, and between the two it would be judged by the new number with the
 * children of the old one.
 *
 * While they are read nothing is put, and an answer that is to be judged with them waits (after()). Where they cannot
 * be read the competency is put all the same, and its branch is stale from then on (tree.Branch).
 *
 * An answer about a branch that somebody else has put meanwhile says nothing of it any more: which of the two is the newer one is
 * not known. The competency is judged by what is there then, and its children are read once more where that is not all of them.
 *
 * @module     local_dimensions/hubv2/recount
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P=(e,t,r)=>{const n=e.nodes[t.id];if(!n)return e;const o=(n.readat??0)>(t.readat??0)?e:i(e,t);return r?p(o,t.id,r):o},d=async(e,t)=>{const{treeRef:r,commit:n,read:o}=t,c=r.current.branches[e.id];let u=null;try{u=await o(e.id)}finally{const s=r.current.branches[e.id]===c?u:null;n(l=>P(l,e,s))}const a=r.current.nodes[e.id];a&&r.current.branches[e.id]?.stale&&await d(a,t)},y=()=>{const e=new Set;return{put:(t,{treeRef:r,commit:n,read:o})=>{if(!t.haschildren||!m(r.current,t))return n(a=>i(a,t)),null;const c=d(t,{treeRef:r,commit:n,read:o}),u=c.catch(()=>{}).then(()=>e.delete(u));return e.add(u),c},after:async t=>{const r=await t;return await Promise.all([...e]),r}}};export{y as recounter};
