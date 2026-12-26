import{useId as u,useState as c}from"react";import{preview as h}from"./bulk";import{fill as p}from"./strings";import{jsx as o,jsxs as t}from"react/jsx-runtime";/**
 * The names of the competencies a window for several acts on: the first five, and a button that opens the rest in a box that
 * scrolls.
 *
 * Every name can be read before the press. One that no pane shows, since its branch is closed, says so, and those come first in the
 * box: they are the ones a person may have forgotten.
 *
 * @module     local_dimensions/hubv2/PickedNames
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=({labels:s,rows:l})=>o("ul",{className:"local-dimensions-hubv2-bulknames",children:l.map(e=>t("li",{children:[o("bdi",{children:e.name}),e.shown?null:o("span",{className:"local-dimensions-hubv2-bulknames-out",children:` \xB7 ${s.hubv2_bulk_outofsight}`})]},e.id))}),f=({labels:s,rows:l})=>{const[e,d]=c(!1),a=u(),{shown:i,more:r}=h(l),m=l.slice(i.length);return t("div",{className:"local-dimensions-hubv2-bulknamed",children:[o(b,{labels:s,rows:i}),r>0?t("button",{type:"button",id:`${a}-more`,className:"btn btn-link btn-sm local-dimensions-hubv2-bulkmore","aria-expanded":e,"aria-controls":e?`${a}-rest`:void 0,onClick:()=>d(!e),children:[p(s.hubv2_bulk_more,String(r)),o("i",{className:`fa ${e?"fa-chevron-up":"fa-chevron-down"} ms-1`,"aria-hidden":"true"})]}):null,e?o("div",{id:`${a}-rest`,className:"local-dimensions-hubv2-bulkrest",role:"group","aria-labelledby":`${a}-more`,tabIndex:0,children:o(b,{labels:s,rows:[...m.filter(n=>!n.shown),...m.filter(n=>n.shown)]})}):null]})};var k=f;export{k as default};
