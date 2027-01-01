import{isWithin as a}from"./tree";/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=e=>({parentOf:n=>e.nodes[n]?.parentid??null,inside:(n,t)=>a(e,n,t)}),u=(e,n,t,r)=>{if(!e)return{place:null,head:0,lower:void 0,stays:n,pressed:{outline:!1,map:!1}};const i=t.outline?"strip":"map",o=n||!t.map?"foot":i;return{place:o,head:o==="map"?r:0,lower:o==="strip"?`${r}px`:void 0,stays:n||o==="strip",pressed:{outline:t.outline,map:t.map}}},d=9,m=(e,n)=>n===0?e:{...e,y:e.y-n,height:e.height+n},c=({place:e,head:n,pressed:t},r,i)=>(e==="foot"&&t.map?r:n)<=0?null:i?"marks":"pairs",f=e=>e?.pairs??null,y=({relates:e,status:n,known:t,waits:r,many:i,board:o=!1})=>e&&n==="failed"?"unread":r?"waits":e&&!t?"reading":e&&i?o?"board":"many":null;export{d as SIGN_STANDS,c as liesOver,y as linkNote,u as linkView,f as pairsRead,p as placesIn,m as withOver};
