import{useEffect as k,useId as K,useRef as y,useState as o}from"react";import{rowIndent as S}from"./outlinerows";import{jsx as t,jsxs as c}from"react/jsx-runtime";/**
 * The outline's inline editor: a row with a name and an ID number for a new competency, or the name
 * alone to rename one in place (owner's decision H5: fast authoring in the outline only).
 *
 * A form in all but the element: Tab and Shift+Tab move through its fields and its two buttons, Enter
 * in a field saves, Escape cancels and the workspace gives the focus back to the row. The row sits in the
 * tree's list as a presentational item holding a labelled group, so the tree's keys (which act on
 * treeitems only) leave its fields alone. What the server refuses (an ID number already taken, a
 * missing right) is said under the fields, tied to them by aria-describedby and announced, and the
 * editor stays open with what was typed.
 *
 * @module     local_dimensions/hubv2/Editor
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const _=h=>{const{labels:r,mode:u,label:E,level:N,narrow:L,initialname:w,initialidnumber:C,onSave:I,onCancel:m}=h,[a,x]=o(w),[i,D]=o(C),[n,b]=o(""),[p,l]=o(!1),s=y(null),d=y(!0),f=`${K()}-error`;k(()=>(s.current?.focus(),s.current?.select(),()=>{d.current=!1}),[]);const v=()=>{if(!p){if(a.trim()===""||u==="create"&&i.trim()===""){b(r["core:required"]);return}l(!0),I(a.trim(),i.trim()).then(e=>(d.current&&(l(!1),b(e??"")),null)).catch(()=>{d.current&&l(!1)})}},P=e=>{if(e.key==="Escape"){e.preventDefault(),e.stopPropagation(),m();return}e.key==="Enter"&&e.target instanceof HTMLInputElement&&(e.preventDefault(),e.stopPropagation(),v())},g=n?f:void 0;return c("li",{role:"none",className:"local-dimensions-hubv2-oeditor",style:{paddingInlineStart:S(N,L)},children:[c("div",{role:"group","aria-label":E,className:"local-dimensions-hubv2-oeditor-group",onKeyDown:P,children:[t("span",{className:"local-dimensions-hubv2-otoggle","aria-hidden":"true"}),t("input",{ref:s,type:"text",className:"form-control form-control-sm local-dimensions-hubv2-oeditor-name","aria-label":r.hubv2_editor_name,placeholder:r.hubv2_editor_name,"aria-invalid":n?!0:void 0,"aria-describedby":g,maxLength:100,value:a,onChange:e=>x(e.target.value)}),u==="create"?t("input",{type:"text",className:"form-control form-control-sm local-dimensions-hubv2-oeditor-id","aria-label":r["core:idnumber"],placeholder:r["core:idnumber"],"aria-invalid":n?!0:void 0,"aria-describedby":g,maxLength:100,value:i,onChange:e=>D(e.target.value)}):null,c("div",{className:"local-dimensions-hubv2-oeditor-ways",children:[t("button",{type:"button",className:"btn btn-sm btn-primary",disabled:p,onClick:v,children:r["core:save"]}),t("button",{type:"button",className:"btn btn-sm btn-secondary",onClick:m,children:r["core:cancel"]})]})]}),t("p",{id:f,className:"local-dimensions-hubv2-oeditor-error",role:"alert",children:n})]})};var T=_;export{T as default};
