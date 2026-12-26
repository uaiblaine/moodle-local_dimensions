import{useRef as u,useState as I}from"react";import{dockCount as T}from"./bulk";import V from"./Menu";import{useDockFit as H}from"./usedockfit";import{useRoom as B}from"./useroom";import{Fragment as N,jsx as o,jsxs as a}from"react/jsx-runtime";/**
 * The bulk dock: the count of the competencies picked and the actions over them (the fleet Design System's data
 * report, "Bulk dock", D133 to D135).
 *
 * Drawn by the workspace after its panes while something is picked, and only for a manager (the registry's `bulk`
 * scope); sticky 12 px above the viewport's bottom while the panes scroll, never fixed. Its count comes first, in a
 * polite live region, saying how many picks sit in closed branches when some do, with the button that lists them in the panel,
 * always drawn, so that it never goes from under the focus; then the actions as core's buttons,
 * the main one the only solid fill, "Clear selection", and the destructive one last, outlined. It takes no focus
 * when it appears and follows the panes in the Tab order. An action needing more input opens a dialogue; the dock never
 * grows fields.
 *
 * Where the actions have no room on one line they are two, the main one and "More", whose menu has the others in the same order
 * (usedockfit.ts): four buttons one under the other would cover a phone's page.
 *
 * While an action is being written the others say that they do nothing, and keep the focus.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y="clear",P=(t,n)=>t.spec.danger?"btn btn-outline-danger":n===0?"btn btn-primary":"btn btn-outline-secondary",F=t=>{const{labels:n,count:_,hidden:R,actions:d,onRun:b,onClear:m,listed:p,panelid:C,onList:M,rtl:A,mac:L,onRoom:D}=t,f=u(null),k=u(null),s=u(null),[l,c]=I(!1);B(f,D);const h=H(k),i=d.filter(e=>!e.spec.danger),g=d.filter(e=>e.spec.danger),r=(e,E)=>a("button",{type:"button",className:P(e,E),"aria-haspopup":"dialog","aria-disabled":e.state==="disabled"?!0:void 0,onClick:x=>{e.state!=="disabled"&&(x.currentTarget.focus(),b(e.spec.id))},children:[o("i",{className:`fa ${e.spec.icon} me-1`,"aria-hidden":"true"}),n[e.spec.label]]},e.spec.id),v=e=>({id:e.spec.id,label:n[e.spec.label],icon:e.spec.icon,disabled:e.state==="disabled",danger:e.spec.danger,separator:e.spec.danger});return a("div",{ref:f,className:"local-dimensions-hubv2-dock",role:"region","aria-label":n.hubv2_bulk_dock,"data-region":"bulk-dock",children:[a("div",{className:"local-dimensions-hubv2-docksay",children:[o("span",{className:"local-dimensions-hubv2-dockcount","aria-live":"polite",children:T(n,_,R)}),o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip","data-action":"list-picks","aria-label":n.hubv2_bulk_list,"data-dim-tip":n.hubv2_bulk_list,"aria-expanded":p,"aria-controls":p?C:void 0,onClick:M,children:o("i",{className:"fa fa-list-ul","aria-hidden":"true"})})]}),o("div",{ref:k,className:"local-dimensions-hubv2-dockactions",children:h?a(N,{children:[i.slice(0,1).map(r),a("button",{ref:s,type:"button",className:"btn btn-outline-secondary","aria-haspopup":"menu","aria-expanded":l,onClick:()=>c(!l),children:[n.hubv2_bulk_others,o("i",{className:"fa fa-chevron-down ms-1","aria-hidden":"true"})]})]}):a(N,{children:[i.map(r),o("button",{type:"button",className:"btn btn-outline-secondary",onClick:m,children:n.hubv2_bulk_clear}),g.map(e=>r(e,i.length))]})}),h&&l&&s.current?o(V,{label:n.hubv2_bulk_dock,items:[...i.slice(1).map(v),{id:y,label:n.hubv2_bulk_clear,icon:"fa-xmark"},...g.map(v)],anchor:s.current,pane:null,rtl:A,mac:L,onRun:e=>{c(!1),s.current?.focus(),e===y?m():b(e)},onClose:e=>{c(!1),e||s.current?.focus()}}):null]})},O=t=>t.actions.length===0?null:o(F,{...t});var J=O;export{J as default};
