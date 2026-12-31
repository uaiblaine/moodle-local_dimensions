import{isNamedFar as p,withEnter as m}from"./graph";import{isMany as h}from"./mapsize";/**
 * The cards as React Flow takes them, from the graph's: with the size it measured, or in a large map with one told beforehand.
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
 */const d={size:1,off:.5},c=({width:a=0,height:s=0,data:e},t)=>{const n={y:s/2-d.off,width:d.size,height:d.size},o={...n,position:"left",x:0-d.off},i={...n,position:"right",x:a-d.off},r={...t?i:o,type:"target"};return e.kind==="more"?[r]:[r,{...t?o:i,type:"source"}]},N=(a,s,e)=>h(a.length)?a.map(t=>({...t,measured:{width:t.width,height:t.height},handles:c(t,e)})):a.map(t=>s[t.id]?{...t,measured:s[t.id]}:t),f="local-dimensions-hubv2-nodefar",y=(a,s)=>s==="blocks"?a.map(e=>p(e.data)?{...e,className:f}:e):a,u=(a,{stop:s,standing:e,kept:t,fingers:n})=>a.map(o=>{const i=n.get(o.id),r=t.has(o.id)?{...o,dragging:!0,data:i?{...o.data,held:i}:o.data}:o;return o.id===s?{...m(r),domAttributes:{...r.domAttributes,tabIndex:0},data:e?{...r.data,standing:e}:r.data}:r});export{y as farNodes,N as sizedNodes,u as toldNodes};
