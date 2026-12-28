import{isWithin as r}from"./tree";/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=e=>({parentOf:n=>e.nodes[n]?.parentid??null,inside:(n,t)=>r(e,n,t)}),p=(e,n,t,o)=>{if(!e)return{place:null,head:0,lower:void 0,stays:n,pressed:{outline:!1,map:!1}};const a=t.outline?"strip":"map",i=n||!t.map?"foot":a;return{place:i,head:i==="map"?o:0,lower:i==="strip"?`${o}px`:void 0,stays:n||i==="strip",pressed:{outline:t.outline,map:t.map}}},u=e=>e?.pairs??null,d=({relates:e,status:n,known:t,waits:o,many:a})=>e&&n==="failed"?"unread":o?"waits":e&&!t?"reading":e&&a?"many":null;export{d as linkNote,p as linkView,u as pairsRead,s as placesIn};
