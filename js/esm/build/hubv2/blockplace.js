import{atTheEnd as c}from"./movesteps";/**
 * Where a block of competencies goes when several are moved to one place, and how many of core's calls that takes.
 *
 * They land one after another, in the tree's order: the first at the place asked for and each next one right after the one before
 * it, which holds though somebody else changes the branch meanwhile (moves.resolvePlace()). The places are counted without any of
 * the ones that move, wherever they stand. At the end those that are under the parent already stay where they are; at a place none
 * does, or the block would be broken.
 *
 * Core has no "put it at place N" (movesteps.ts), so a place far from the end of a long branch costs a call for each step, for each
 * of them. That is the one limit a position for several has.
 *
 * Pure: Jest pins the number of calls against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/blockplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=50,b=500,i=(t,o)=>o.reduce((r,m)=>m<=r?r+1:r,t),x=(t,o,r)=>{const m=new Set(t.own.map(({id:e})=>e));if(r==="last")return o.filter(e=>!m.has(e)).length;const s=Array.from({length:t.total},()=>0);t.own.forEach(({id:e,index:n})=>{s[n]=e});let l=r===0?-1:i(r-1,t.own.map(({index:e})=>e).sort((e,n)=>e-n)),u=0;return o.forEach(e=>{const n=s.indexOf(e);n>=0&&(s.splice(n,1),l-=n<=l?1:0);const a=n>=0?n:s.length;l++,u+=Math.abs(a-l)+(n>=0?0:1),s.splice(l,0,e)}),u},h=(t,o,r)=>t.position==="last"?c(t.parent):o===null?t:{...t,position:t.position+r,after:o};export{b as CALLS_MAX,f as CALLS_SLOW,i as among,x as blockCalls,h as nextPlace};
