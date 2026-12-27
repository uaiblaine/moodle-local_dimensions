/**
 * What of the workspace is another while a press links two (uselinkmode.ts): where what says so stands and what of the page it
 * takes, what there is to know of the lines, and in which panes a press is one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=(e,n)=>e!==null||n,i=(e,n,t,o)=>{if(!e)return{place:null,head:0,lower:void 0,stays:n,pressed:{outline:!1,map:!1}};const l=t.outline?"strip":"map",a=n||!t.map?"foot":l;return{place:a,head:a==="map"?o:0,lower:a==="strip"?`${o}px`:void 0,stays:n||a==="strip",pressed:{outline:t.outline,map:t.map}}},s=e=>e?.pairs??null,p=({status:e,known:n,waits:t,many:o})=>e==="failed"?"unread":t?"waits":n?o?"many":null:"reading";export{r as isPressTaken,p as linkNote,i as linkView,s as pairsRead};
