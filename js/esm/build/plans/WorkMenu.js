import{useEffect as M}from"react";import W from"../hubv2/Menu";import{fill as h}from"../hubv2/strings";import{competencyItem as R,menuItems as v,templateItem as S}from"./commands";import{drawnDetail as I}from"./store";import{jsx as g}from"react/jsx-runtime";/**
 * The menu of the open template, from its title, or of one of its competencies, from its row or from a narrow page's foot.
 *
 * It closes once what it is of is no longer there, or another template is open, and gives the focus back to the row, or to what it
 * hangs from where that is no row.
 *
 * @module     local_dimensions/plans/WorkMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const P=({labels:c,state:d,menu:t,stop:u,by:y,rtl:k,mac:b,actions:l,onClose:n})=>{const m=I(d),e=m&&!m.waiting?m.detail:null,A=t?.kind==="competency"?e?.competencies.find(({id:o})=>o===t.id):void 0,r=t?.kind==="template"&&e?.template.id===t.id?e.template:A,s=t!==null&&r===void 0;if(M(()=>{s&&n()},[s,n]),!t||!e||!r)return null;const{kind:a,id:p,anchor:i,at:w}=t,f=()=>{(a==="template"||!i.closest('[role="treeitem"]')||!u.focus(p))&&i.focus()};return g(W,{label:h(c.hubv2_actionsof,r.shortname),name:"plans-work",anchor:i,at:w,pane:null,rtl:k,mac:b,items:v(c,a==="template"?S(e.template,e):R(e,p,y)),onClose:o=>{n(),o||f()},onRun:o=>{n(),f(),a==="template"?l.template(o,p):l.competency(o,p)}})};var C=P;export{C as default};
