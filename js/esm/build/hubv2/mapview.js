import{FRAMEWORK_ID as l,competencyKey as a,competencyOf as m}from"./graph";import{ROOT as p,visibleItems as i}from"./tree";/**
 * What the map shows: how it is arranged, and from which competency down; which items that is; and where somebody is taken who is
 * led to one that has no card there.
 *
 * The map's list is its own and not what the tree has open. In Columns the two are the same. On the board every branch that was
 * read is drawn, whatever the tree beside has open, so nothing closes there and the tree is never opened for it. The map's walk,
 * its cards, its lines and its picking by area all read this list.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/mapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=["columns","board"],M=n=>s.includes(n),y=(n,{arrangement:o,only:e},t)=>({root:e===null?l:a(e),items:i(n,{from:e??p,...o==="board"?{all:!0,lost:t}:{}})}),b=({root:n,items:o},e)=>e===p?n===l:m(n)===e||o.some(t=>t.kind==="competency"&&t.id===e),u=[n=>n.only===null?null:{...n,only:null}],V=(n,o)=>{let e=n;for(;e!==null&&!o(e);){const t=e;e=u.map(r=>r(t)).find(r=>r!==null)??null}return e};export{s as ARRANGEMENTS,b as hasCard,M as isArrangement,y as mapItems,V as viewFor};
