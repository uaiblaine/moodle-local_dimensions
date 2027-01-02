import m from"./CompetencyPanel";import{drawnDetail as r}from"./store";import b,{HeadButtons as u}from"./TemplatePanel";import{useLost as p}from"./Work";import{Fragment as g,jsx as e,jsxs as i}from"react/jsx-runtime";/**
 * The panel of the Learning plans tab, at the workspace's side or in a narrow page's sheet: the template that is drawn in the
 * middle, or the competency chosen there. And the rail that is left of it once it is hidden.
 *
 * It describes and holds no action on what it describes: the row, the title and their menus act.
 *
 * What is unfolded, and which list of uses is open, are the workspace's and stay from one template to the next: comparing them is
 * what for.
 *
 * @module     local_dimensions/plans/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h="local-dimensions-plans-panel",P=({labels:a,buttonRef:l,onShow:n})=>e("div",{className:"local-dimensions-hubv2-rail",children:e("button",{ref:l,type:"button","data-action":"show-panel",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":a.hubv2_panel_show,"data-dim-tip":a.hubv2_panel_show,onClick:n,children:e("i",{className:"fa fa-angles-left local-dimensions-hubv2-chevron","aria-hidden":"true"})})}),v=a=>{const{labels:l,state:n,nameRef:s}=a;return i(g,{children:[e("div",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined",children:i("div",{className:"local-dimensions-hubv2-head-top",children:[e("h3",{ref:s,tabIndex:-1,className:"local-dimensions-hubv2-kicker local-dimensions-plans-kicker",children:l.hubplans_about}),e(u,{...a})]})}),n.detail.status==="reading"||n.list.status==="reading"?i("div",{className:"local-dimensions-plans-panelsk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[e("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),e("span",{className:"local-dimensions-sk-block"}),e("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"})]}):null]})},f=a=>{const{labels:l,state:n}=a,s=r(n),d=p(n),o=s&&!(s.waiting&&d)?s.detail:null,t=o?.competencies.findIndex(({id:c})=>c===n.competency)??-1;return i("aside",{id:h,className:"local-dimensions-hubv2-panel","data-region":"panel","aria-label":o?.competencies[t]?.shortname??o?.template.shortname??l.hubplans_about,children:[o&&t>=0?e(m,{...a,detail:o,at:t}):null,o&&t<0?e(b,{...a,detail:o,usable:!s?.waiting}):null,o?null:e(v,{...a})]})};var w=f;export{h as PANEL_ID,P as Rail,w as default};
