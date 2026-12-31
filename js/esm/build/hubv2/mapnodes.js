import{isNamedFar as h,withEnter as p}from"./graph";import{isMany as g}from"./mapsize";/**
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
 */const d={size:1,off:.5},m=({width:a=0,height:o=0,data:e},t)=>{const n={y:o/2-d.off,width:d.size,height:d.size},s={...n,position:"left",x:0-d.off},r={...n,position:"right",x:a-d.off},i={...t?r:s,type:"target"};return e.kind==="more"?[i]:[i,{...t?s:r,type:"source"}]},N=(a,o,e)=>g(a.length)?a.map(t=>({...t,measured:{width:t.width,height:t.height},handles:m(t,e)})):a.map(t=>o[t.id]?{...t,measured:{width:t.width??o[t.id].width,height:t.height??o[t.id].height}}:t),c="local-dimensions-hubv2-nodefar",y=(a,o)=>o==="blocks"?a.map(e=>h(e.data)?{...e,className:c}:e):a,u=(a,{stop:o,standing:e,kept:t,fingers:n})=>a.map(s=>{const r=n.get(s.id),i=t.has(s.id)?{...s,dragging:!0,data:r?{...s.data,held:r}:s.data}:s;return s.id===o?{...p(i),domAttributes:{...i.domAttributes,tabIndex:0},data:e?{...i.data,standing:e}:i.data}:i});export{y as farNodes,N as sizedNodes,u as toldNodes};
