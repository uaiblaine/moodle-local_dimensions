import{stepFinding as m}from"./findings";import{ROOT as a,ancestors as h,isWithin as u}from"./tree";/**
 * The walk of the findings while one branch stands alone on the map: those of the branch first, in their order, and then the next
 * of the others, which leads out of it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchfindings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=(r,{competencyid:e,branchid:f},n,i)=>{if(e===a)return!1;if(r.nodes[e])return u(r,e,n);const s=h(r,n)[0]??n;return f!==s?!1:n===s?!0:i(e)?.includes(n)??null},d=(r,e,f,n)=>{const i=m(r,e,f);if(i===null||n.size===0||n.size===r)return i;const s=Array.from({length:r},(t,o)=>(i+(f?o:r-o))%r);return e===null||!e.on||!n.has(e.at)?s.find(t=>n.has(t))??i:s.filter(t=>f?t>e.at:t<e.at).find(t=>n.has(t))??s.find(t=>!n.has(t))??i};export{b as isInBranch,d as stepInBranch};
