import{isWithin as a}from"./tree";/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=e=>({parentOf:t=>e.nodes[t]?.parentid??null,inside:(t,n)=>a(e,t,n)}),u=(e,t,n,o)=>{if(!e)return{place:null,head:0,lower:void 0,stays:t,pressed:{outline:!1,map:!1}};const i=n.outline?"strip":"map",r=t||!n.map?"foot":i;return{place:r,head:r==="map"?o:0,lower:r==="strip"?`${o}px`:void 0,stays:t||r==="strip",pressed:{outline:n.outline,map:n.map}}},m=9,d=(e,t)=>t===0?e:{...e,y:e.y-t,height:e.height+t},f=(e,t)=>t?"marks":e?"pairs":null,c=({place:e,pressed:t},n,o)=>e===null||(e==="foot"?o:n)<=0?null:e==="map"||e==="foot"&&t.map?"map":"beside",b=(e,t)=>!!e&&!!t&&e.top<t.bottom&&e.bottom>t.top&&e.left<t.right&&e.right>t.left,y=e=>e?.pairs??null,x=({relates:e,status:t,known:n,waits:o,many:i,board:r=!1})=>e&&t==="failed"?"unread":o?"waits":e&&!n?"reading":e&&i?r?"board":"many":null;export{m as SIGN_STANDS,b as liesOn,x as linkNote,u as linkView,f as meansIn,y as pairsRead,p as placesIn,c as standsAt,d as withOver};
