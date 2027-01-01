import{FRAMEWORK_ID as p,competencyKey as u,competencyOf as c}from"./graph";import{ROOT as l,ancestors as i,visibleItems as y}from"./tree";/**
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
 */const A=["columns","board"],h=e=>A.includes(e),f=(e,{arrangement:t,only:n},r)=>({root:n===null?p:u(n),items:y(e,{from:n??l,...t==="board"?{all:!0,lost:r}:{},...n!==null&&t!=="board"&&r?.has(n)?{lost:new Set([n])}:{}})}),O=({root:e,items:t},n)=>n===l?e===p:c(e)===n||t.some(r=>r.kind==="competency"&&r.id===n),V=({arrangement:e,only:t})=>t===null?e:`${e}:${t}`,g=(e,t)=>t===null?0:i(e,t).length+1,k=(e,t,{kept:n,shows:r})=>{const[o,s]=[e.arrangement==="network",e.only!==null],a=o&&e.centre!==void 0?{...e,centre:t}:e;return[[!0,{view:e,why:[]}],[a!==e,{view:a,why:[]}],[s,{view:{...a,only:null},why:["branch"]}],[o,{view:{arrangement:n,only:e.only},why:["network"]}],[o&&s,{view:{arrangement:n,only:null},why:["branch","network"]}]].find(([m,w])=>m&&r(w.view))?.[1]??null};export{A as ARRANGEMENTS,O as hasCard,h as isArrangement,f as mapItems,V as shapeOf,g as topLevel,k as viewFor};
