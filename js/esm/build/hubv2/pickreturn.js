import{ROOT as c,ancestors as g}from"./tree";/**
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
 */const x=20,f=50,w=(e,o)=>{const r=o.filter(a=>e.nodes[a]!==void 0).map(a=>({id:a,pathids:g(e,a)})),i={};return r.forEach(({pathids:a})=>[c,...a].forEach(m=>{i[m]=e.branches[m]?.ids.length??0})),{placed:r,loaded:i}},p=new Map,y=(e,o)=>{o.placed.length>0&&p.set(e,o)},K=e=>p.get(e)??null,R=e=>{p.delete(e)},T=async({placed:e,loaded:o},r)=>{const i=new Set;let a=0;const m=async t=>{const s=[c,...t].filter(n=>!i.has(n)&&r.loaded(n)<Math.max(1,o[n]??1));if(i.size+s.length>x)return!1;for(const n of s){if(n!==c&&!r.has(n))break;i.add(n),await r.read(n,Math.max(1,o[n]??1))}return!0},l=[];for(const{id:t,pathids:s}of e)!r.has(t)&&!await m(s)?a++:r.has(t)||l.push(t);let u=0;for(let t=0;t<l.length;t+=f){const s=l.slice(t,t+f),n=await r.find(s);for(const[h,b]of s.entries()){const d=n[h];d===null?u++:await m(d)?(await r.reach(d.at(-1)??c,b),u+=r.has(b)?0:1):a++}}return{back:e.map(({id:t})=>t).filter(r.has),gone:u,left:a}};export{x as PARENTS_MAX,T as bring,R as forget,w as keptOf,K as lastSet,y as remember};
