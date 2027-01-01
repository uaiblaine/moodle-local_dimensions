import{fill as m}from"./strings";import{ROOT as u}from"./tree";/**
 * The mode in which a press marks a competency as if somebody had been rated proficient there: what each act does to the marks.
 *
 * It is one of what a press can mean besides selecting (linkmode.pressStep()), and the only one that pairs nobody: it has marks and
 * no first. Whoever sees the structure may mark, since nothing is written. Any competency takes a mark, with a rule or without, but
 * the one its own rule completes at that moment, where a mark would change nothing and silence would look like a fault.
 *
 * What follows from the marks is worked out from them at each drawing (simulation.ts), and never kept here.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=e=>({mode:{kind:"simulate",marks:e,last:null},does:{does:"simulating"}}),o=(e,r,{completed:s})=>{const{marks:t}=e;if(r===u)return{mode:e,does:{does:"unmarked",why:"structure",id:r}};const n=!t.includes(r);if(n&&s?.(r,t))return{mode:e,does:{does:"unmarked",why:"already",id:r}};const a={id:r,on:n};return{mode:{...e,marks:n?[...t,r]:t.filter(l=>l!==r),last:a},does:{does:"marked",mark:a}}},S=(e,r,s)=>{switch(r.act){case"press":return o(e,r.id,s);case"clear":return e.marks.length===0?{mode:e,does:null}:{mode:{...e,marks:[],last:null},does:{does:"cleared"}};case"gone":{const t=r.ids??[],n=e.marks.filter(a=>!t.includes(a));return{mode:n.length===e.marks.length?e:{...e,marks:n,last:n.length===0?null:e.last},does:null}}case"back":case"end":return{mode:null,does:{does:"simulated"}};default:return{mode:e,does:null}}},k=({marks:e},{id:r,why:s},{completed:t})=>s==="structure"||t?.(r,e)===!0,i={structure:"hubv2_sim_structure",already:"hubv2_sim_already"},y=(e,r,s)=>m(e[i[r]],s);export{p as simBegun,S as simStep,k as stillUnmarked,y as unmarkedFor};
