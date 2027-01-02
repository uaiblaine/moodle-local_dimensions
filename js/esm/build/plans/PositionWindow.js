import{useId as h,useState as c}from"react";import{fill as v}from"../hubv2/strings";import w from"../hubv2/Window";import{spotAt as N}from"./order";import{Fragment as g,jsx as e,jsxs as r}from"react/jsx-runtime";/**
 * "Change position…": the place a competency is to have in the plan, chosen from a list of them all.
 *
 * Each place is named by who has it, and the number chosen is the number it gets. The list is the one that was drawn as the window
 * opened: what somebody changed since is for the server to settle, by the two neighbours of the place.
 *
 * @module     local_dimensions/plans/PositionWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const _=({labels:t,competencies:d,id:l,onMove:u,onClose:i,onLostFocus:b})=>{const m=h(),[s]=c(d),p=s.findIndex(o=>o.id===l),[a,f]=c(p),y=()=>{const o=N(s.map(n=>n.id),l,a);i(),o&&u(o)};return r(w,{labels:t,title:v(t.hubplans_position_title,s[p]?.shortname??""),busy:!1,fits:!0,width:"small",onDismiss:i,onLostFocus:b,foot:r(g,{children:[e("button",{type:"button",className:"btn btn-outline-secondary",onClick:i,children:t["core:cancel"]}),e("button",{type:"button",className:"btn btn-primary",disabled:a===p,onClick:y,children:t.hubplans_position_go})]}),children:[e("label",{className:"local-dimensions-hubv2-dialog-label",htmlFor:m,children:t.hubplans_position_field}),e("select",{id:m,className:"form-select w-100",value:a,onChange:o=>f(Number(o.target.value)),children:s.map((o,n)=>e("option",{value:n,children:`${n+1}. ${o.shortname}`},o.id))})]})};var k=_;export{k as default};
