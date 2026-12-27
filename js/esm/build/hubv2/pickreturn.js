import{ROOT as c,ancestors as w}from"./tree";/**
 * The picks brought back: after the tab was drawn again, or by the command that picks the last set again.
 *
 * What is kept of a set is each competency with its path, and how many children of each parent on it were loaded. A competency in
 * a branch the tree has not read is found by reading that branch, which stays closed: up to PARENTS_MAX of them, since each is a
 * request. One that is not where it was may have been moved by somebody: the server is asked, and only what it no longer has is
 * told to be gone.
 *
 * The last set let go in each structure lives in this page's module, for as long as the page does.
 *
 * @module     local_dimensions/hubv2/pickreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const x=20,g=50,y=(t,s)=>{const r=s.filter(a=>t.nodes[a]!==void 0).map(a=>({id:a,pathids:w(t,a)})),i={};return r.forEach(({pathids:a})=>[c,...a].forEach(m=>{i[m]=t.branches[m]?.ids.length??0})),{placed:r,loaded:i}},b=new Map,K=(t,s)=>{s.placed.length>0&&b.set(t,s)},R=t=>b.get(t)??null,k=t=>{b.delete(t)},v=async({placed:t,loaded:s},r)=>{const i=new Set,a=new Map;let m=0;const f=async n=>{const o=[c,...n].filter(e=>!i.has(e)&&r.loaded(e)<Math.max(1,s[e]??1));if(i.size+o.length>x)return!1;for(const e of o){if(e!==c&&!r.has(e))break;i.add(e),await r.read(e,Math.max(1,s[e]??1)).catch(d=>a.set(e,d))}return!0},u=[];for(const{id:n,pathids:o}of t)!r.has(n)&&!await f(o)?m++:!r.has(n)&&![c,...o].some(e=>a.has(e))&&u.push(n);let l=0;for(let n=0;n<u.length;n+=g){const o=u.slice(n,n+g),e=await r.find(o);for(const[d,h]of o.entries()){const p=e[d];p===null?l++:await f(p)?(await r.reach(p.at(-1)??c,h),l+=r.has(h)?0:1):m++}}if(a.size>0)throw[...a.values()][0];return{back:t.map(({id:n})=>n).filter(r.has),gone:l,left:m}};export{x as PARENTS_MAX,v as bring,k as forget,y as keptOf,R as lastSet,K as remember};
