import{useMemo as y,useRef as f}from"react";import{levelTerm as v}from"./columns";import{fill as N}from"./strings";import{Fragment as h,jsx as e,jsxs as m}from"react/jsx-runtime";/**
 * A structure with no competency: what to start with, for whoever may, and how. It stands in the tree under the structure's row,
 * and on the map alone under its card, where the tree's root and the panel stay as they are.
 *
 * The import makes a structure or updates the one with the file's ID number, and never fills "this one": it is offered in its own
 * words, beside the way that does.
 *
 * @module     local_dimensions/hubv2/EmptyStructure
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=({labels:t,term:r,onAdd:o,onImport:n})=>m("div",{className:"local-dimensions-hubv2-oempty","data-region":"structure-empty",children:[e("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:e("i",{className:"fa fa-folder-tree"})}),e("p",{className:"local-dimensions-hubv2-oempty-title",children:t.hubv2_empty_title}),o?m(h,{children:[e("p",{className:"local-dimensions-hubv2-oempty-text",children:N(t.hubv2_empty_start,r)}),m("button",{type:"button",className:"btn btn-primary",onClick:o,children:[e("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),t.managecompetencies_addcompetency]})]}):null,o&&n?e("button",{type:"button",className:"btn btn-link btn-sm local-dimensions-hubv2-emptyimport",onClick:n,children:t.hubv2_structures_import}):null]}),_=t=>{const{labels:r,framework:o,count:n,placing:s,canimport:l,intree:p}=t,a=f(t);a.current=t;const{taxonomies:i,taxonomyfallback:u,canmanage:c}=o;return y(()=>{const b=n>0?null:e(d,{labels:r,term:v(i,u,1),onAdd:c&&!s?()=>a.current.run("addtop"):null,onImport:l?()=>a.current.run("fwimport"):null});return p?{tree:b,map:null}:{tree:null,map:b}},[r,i,u,c,n,s,l,p])};var x=d;export{x as default,_ as useEmptiness};
