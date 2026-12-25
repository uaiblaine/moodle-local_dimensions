/**
 * A place among siblings, and core's calls that reach it.
 *
 * Core has no "put it at place N". Its services give a new parent, which puts the competency after the children it has,
 * and move it one place up or down. A move of one competency is therefore its new parent, when that changes, and then
 * one call a place; a move of several is each of them at the end of the new parent, one after another.
 *
 * Every place here counts from 0 among the siblings WITHOUT the competency that moves, so it reads the same whether it is
 * one of them already or not. Siblings are held as far as they were read, which may be a part in the middle.
 *
 * Pure: Jest pins it against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/movesteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=50,s=100,p=12,b={at:{},total:0},m=(r,e,t)=>({at:{...r.at,...Object.fromEntries(t.items.map((n,o)=>[e+o,n.id]))},total:t.total}),u=(r,e)=>{const t=Object.entries(r.at).find(([,n])=>n===e);return t?Number(t[0]):-1},i=(r,e)=>{const t=[];for(let n=0;n<e.total;n++){const o=t[t.length-1];e.at[n]===void 0&&(o&&o.from+o.count===n&&o.count<100?o.count++:t.push({parent:r,from:n,count:1}))}return t},c=(r,e)=>{const t=u(r,e);if(t<0)return r;const n=Object.entries(r.at).filter(([,o])=>o!==e).map(([o,a])=>[Number(o)>t?Number(o)-1:Number(o),a]);return{at:Object.fromEntries(n),total:r.total-1}},f=(r,e,t)=>{const n=u(e,t),o=e.at[n-1],a=e.at[n+1];return n<0||n>0&&o===void 0||n+1<e.total&&a===void 0?null:{parent:r,index:n,after:o??null,before:a??null,total:e.total}},d=(r,e)=>{const t=r.parent!==e.parent,n=t?e.others:r.index,o=Math.abs(n-e.position),a={kind:n>e.position?"up":"down"};return[...t?[{kind:"parent",parent:e.parent}]:[],...Array.from({length:o},()=>a)]},x=r=>Array.from({length:Math.ceil(r.length/50)},(e,t)=>r.slice(t*50,(t+1)*50)),S=r=>({parent:r,position:"last",after:null,before:null});export{p as AROUND,l as CALLS_PER_REQUEST,b as NOBODY,s as PAGE_MAX,S as atTheEnd,i as gaps,u as indexIn,x as requestsOf,f as standIn,d as stepsTo,m as withPage,c as withoutMoving};
