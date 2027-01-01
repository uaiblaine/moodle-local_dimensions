import{competencyOf as y}from"./graph";/**
 * Picking by area on the map: which press begins a rectangle, how far it goes before it is one, and which cards it touches.
 *
 * The rectangle is the plugin's. React Flow's own unselects the current card first, which here would move what the panel
 * describes, and reports each card it catches as selected.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/areapick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=({pointer:t,button:o,shift:e,other:n,tool:a,may:r,onmap:m})=>r&&m&&t!=="touch"&&o===0&&!n&&(a||e),x=(t,o)=>({x:Math.min(t.x,o.x),y:Math.min(t.y,o.y),width:Math.abs(o.x-t.x),height:Math.abs(o.y-t.y)}),M=(t,o)=>({x:Math.min(Math.max(t.x,o.left),o.right),y:Math.min(Math.max(t.y,o.top),o.bottom)}),g=(t,o,e)=>{const[n,a]=[(t.x-e.x)/e.zoom,(t.y-e.y)/e.zoom],[r,m]=[n+t.width/e.zoom,a+t.height/e.zoom];return Object.entries(o).flatMap(([b,{x:h,y:i,width:c,height:l}])=>{const s=y(b);return s!==null&&h<=r&&h+c>=n&&i<=m&&i+l>=a?[s]:[]})};export{g as caught,M as heldTo,x as rectOf,u as startsArea};
