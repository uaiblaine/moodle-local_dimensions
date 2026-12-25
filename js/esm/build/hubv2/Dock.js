import{useRef as f}from"react";import{dockCount as h}from"./bulk";import{useRoom as v}from"./useroom";import{jsx as e,jsxs as a}from"react/jsx-runtime";/**
 * The bulk dock: the count of the competencies picked and the actions over them (the fleet Design System's data
 * report, "Bulk dock", D133 to D135).
 *
 * Drawn by the workspace after its panes while something is picked, and only for a manager (the registry's `bulk`
 * scope); sticky 12 px above the viewport's bottom while the panes scroll, never fixed. Its count comes first, in a
 * polite live region, saying how many picks sit in closed branches when some do; then the actions as core's buttons,
 * the main one the only solid fill, "Clear selection", and the destructive one last, outlined. It takes no focus
 * when it appears and follows the panes in the Tab order. An action needing more input opens a dialogue
 * (BulkDialogs.tsx); the dock never grows fields.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y=(n,t)=>n.spec.danger?"btn btn-outline-danger":t===0?"btn btn-primary":"btn btn-outline-secondary",N=n=>{const{labels:t,count:l,hidden:d,actions:i,onRun:u,onClear:b,onRoom:m}=n,s=f(null);v(s,m);const c=i.filter(o=>!o.spec.danger),p=i.filter(o=>o.spec.danger),r=(o,k)=>a("button",{type:"button",className:y(o,k),"aria-haspopup":"dialog",disabled:o.state==="disabled",onClick:g=>u(o.spec.id,g.currentTarget),children:[e("i",{className:`fa ${o.spec.icon} me-1`,"aria-hidden":"true"}),t[o.spec.label]]},o.spec.id);return a("div",{ref:s,className:"local-dimensions-hubv2-dock",role:"region","aria-label":t.hubv2_bulk_dock,"data-region":"bulk-dock",children:[e("span",{className:"local-dimensions-hubv2-dockcount","aria-live":"polite",children:h(t,l,d)}),a("div",{className:"local-dimensions-hubv2-dockactions",children:[c.map(r),e("button",{type:"button",className:"btn btn-outline-secondary",onClick:b,children:t.hubv2_bulk_clear}),p.map(o=>r(o,c.length))]})]})},R=n=>n.actions.length===0?null:e(N,{...n});var E=R;export{E as default};
