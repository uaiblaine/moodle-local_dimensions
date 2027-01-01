import{ROOT as u,childrenOf as f,visibleItems as c}from"./tree";/**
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
 */const S=25,y=(n,h,a,s)=>{const o=c(n,{all:!0}).flatMap(e=>e.kind==="competency"?[e]:[]),l=[{id:u,depth:0},...o.filter(({id:e})=>n.nodes[e].haschildren)].filter(({id:e})=>!s.has(e)).map(({id:e,depth:t})=>({id:e,depth:t,read:n.branches[e]?.ids.length??0,total:f(n,e)})).filter(({id:e,read:t,total:r})=>n.branches[e]===void 0||r!==null&&t<r);if(l.length===0)return{pages:[],held:!1};const d=Math.min(...l.map(({depth:e})=>e)),p=l.filter(({depth:e})=>e===d).map(e=>({...e,total:e.total||e.read+a}));return o.length+p.reduce((e,{read:t,total:r})=>e+r-t,0)>h?{pages:[],held:!0}:{pages:p.flatMap(({id:e,read:t,total:r})=>Array.from({length:Math.ceil((r-t)/a)},(b,m)=>({parent:e,from:t+m*a}))),held:!1}};export{S as PAGES_A_REQUEST,y as boardStep};
