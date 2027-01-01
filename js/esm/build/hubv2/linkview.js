import{isWithin as r}from"./tree";/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=e=>({parentOf:n=>e.nodes[n]?.parentid??null,inside:(n,o)=>r(e,n,o)}),d=(e,n,o,a)=>{if(!e)return{place:null,head:0,lower:void 0,stays:n,pressed:{outline:!1,map:!1}};const i=o.outline?"strip":"map",t=n||!o.map?"foot":i;return{place:t,head:t==="map"?a:0,lower:t==="strip"?`${a}px`:void 0,stays:n||t==="strip",pressed:{outline:o.outline,map:o.map}}},u=e=>e?.pairs??null,m=({relates:e,status:n,known:o,waits:a,many:i,board:t=!1})=>e&&n==="failed"?"unread":a?"waits":e&&!o?"reading":e&&i?t?"board":"many":null;export{m as linkNote,d as linkView,u as pairsRead,p as placesIn};
