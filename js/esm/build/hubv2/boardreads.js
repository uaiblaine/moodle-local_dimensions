import{ROOT as s,ancestors as b,childrenOf as f,visibleItems as g}from"./tree";/**
 * What of the structure the board reads next.
 *
 * A board says which domain is thin, so it is read a level at a time and never half of one: a level is asked for when all of it
 * fits under the bound with what is read already, and not at all where it does not. How many children each has is known before
 * they are read, so nothing is asked to find out. What does not fit is read a branch at a time, by whoever asks for it on the
 * board.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardreads
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=25,T=(n,d,l,u,r=s)=>{if(r!==s&&!n.nodes[r]?.haschildren)return{pages:[],held:!1};const p=g(n,{from:r,all:!0}).flatMap(e=>e.kind==="competency"?[e]:[]),c=r===s?0:b(n,r).length+1,o=[{id:r,depth:c},...p.filter(({id:e})=>n.nodes[e].haschildren)].filter(({id:e})=>!u.has(e)).map(({id:e,depth:t})=>({id:e,depth:t,read:n.branches[e]?.ids.length??0,total:f(n,e)})).filter(({id:e,read:t,total:a})=>n.branches[e]===void 0||a!==null&&t<a);if(o.length===0)return{pages:[],held:!1};const i=Math.min(...o.map(({depth:e})=>e)),h=o.filter(({depth:e})=>e===i).map(e=>({...e,total:e.total||e.read+l}));return p.length+h.reduce((e,{read:t,total:a})=>e+a-t,0)>d?{pages:[],held:!0}:{pages:h.flatMap(({id:e,read:t,total:a})=>Array.from({length:Math.ceil((a-t)/l)},(y,m)=>({parent:e,from:t+m*l}))),held:!1}};export{M as PAGES_A_REQUEST,T as boardStep};
