import{fill as u}from"./strings";import{ROOT as m}from"./tree";/**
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
 */const p=e=>({mode:{kind:"simulate",marks:e,last:null},does:{does:"simulating"}}),o=(e,r,{completed:n})=>{const{marks:s}=e;if(r===m)return{mode:e,does:{does:"unmarked",why:"structure",id:r}};const t=!s.includes(r);if(t&&n?.(r,s))return{mode:e,does:{does:"unmarked",why:"already",id:r}};const a={id:r,on:t};return{mode:{...e,marks:t?[...s,r]:s.filter(l=>l!==r),last:a},does:{does:"marked",mark:a}}},k=(e,r,n)=>{switch(r.act){case"press":return o(e,r.id,n);case"clear":return e.marks.length===0?{mode:e,does:null}:{mode:{...e,marks:[],last:null},does:{does:"cleared"}};case"gone":{const s=r.ids??[],t=e.marks.filter(a=>!s.includes(a));return{mode:t.length===e.marks.length?e:{...e,marks:t,last:e.last&&s.includes(e.last.id)?null:e.last},does:null}}case"back":case"end":return{mode:null,does:{does:"simulated"}};default:return{mode:e,does:null}}},i={structure:"hubv2_sim_structure",already:"hubv2_sim_already"},y=(e,r,n)=>u(e[i[r]],n);export{p as simBegun,k as simStep,y as unmarkedFor};
