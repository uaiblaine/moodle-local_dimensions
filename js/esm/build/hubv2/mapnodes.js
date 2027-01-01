import{isNamedFar as p,withEnter as h}from"./graph";import{isMany as l}from"./mapsize";/**
 * The cards as React Flow takes them, from the graph's: once it measured one, or in a large map before that, with its size told. A
 * card is as large as its box, so that is what is told: the same card is another size as the map is arranged in another way, and
 * would have the old one until it is measured again.
 *
 * Of a large map the library makes only the cards in sight. One it has no measure of it makes all the same, to measure it: 2,000
 * cards that would each be there once. So each is told its size, which is its box's, and where its lines end, which is what the
 * library measures besides. Those that stay whatever is in sight (keepdrawn.ts) are said to be dragged: the library makes a card
 * that is, wherever it stands, and reads that in no other place the hub uses. It is a detail of the version that ships with the
 * plugin, which hub_workspace_contract_test.php looks for in its file. They are said to be on a small map as well: as one more
 * card makes it a large one the library chooses at once, by the cards it was told of before that.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapnodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=4,c=(e,a,n=g)=>{if(Object.is(e,a))return!0;if(n===0||typeof e!="object"||typeof a!="object"||e===null||a===null)return!1;const[t,o]=[e,a],s=Object.keys(t);return s.length===Object.keys(o).length&&s.every(r=>r in o&&c(t[r],o[r],n-1))},y=(e,a)=>{const n=new Map(a.map(o=>[o.id,o])),t=e.map(o=>{const s=n.get(o.id);return s&&c(s,o)?s:o});return t.length===a.length&&t.every((o,s)=>o===a[s])?a:t},d={size:1,off:.5},m=({width:e=0,height:a=0,data:n},t)=>{const o={y:a/2-d.off,width:d.size,height:d.size},s={...o,position:"left",x:0-d.off},r={...o,position:"right",x:e-d.off},i={...t?r:s,type:"target"};return n.kind==="more"?[i]:[i,{...t?s:r,type:"source"}]},w=(e,a,n)=>l(e.length)?e.map(t=>({...t,measured:{width:t.width,height:t.height},handles:m(t,n)})):e.map(t=>a[t.id]?{...t,measured:{width:t.width??a[t.id].width,height:t.height??a[t.id].height}}:t),u="local-dimensions-hubv2-nodefar",v=(e,a)=>a==="blocks"?e.map(n=>p(n.data)?{...n,className:u}:n):e,b=(e,{stop:a,standing:n,kept:t,fingers:o})=>e.map(s=>{const r=o.get(s.id),i=t.has(s.id)?{...s,dragging:!0,data:r?{...s.data,held:r}:s.data}:s;return s.id===a?{...h(i),domAttributes:{...i.domAttributes,tabIndex:0},data:n?{...i.data,standing:n}:i.data}:i});export{v as farNodes,y as sameNodes,w as sizedNodes,b as toldNodes};
