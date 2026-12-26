import{useEffect as T,useRef as b}from"react";import{dockCount as V}from"./bulk";import{useHeldFocus as O}from"./heldfocus";import B from"./Menu";import{useDockFit as P}from"./usedockfit";import{useRoom as F}from"./useroom";import{Fragment as R,jsx as o,jsxs as s}from"react/jsx-runtime";/**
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
 * (usedockfit.ts): four buttons one under the other would cover a phone's page. The workspace knows of that menu, as of the bar's:
 * it is one of its layers. It goes with its button, and the focus stays in the dock when the two forms change places.
 *
 * While an action is being written the others say that they do nothing, and keep the focus.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m="clear",j=(t,n)=>t.spec.danger?"btn btn-outline-danger":n===0?"btn btn-primary":"btn btn-outline-secondary",q=t=>{const{labels:n,count:_,hidden:C,actions:p,onRun:f,onClear:k,listed:h,panelid:M,onList:A,open:c,onOpen:l,more:a,rtl:L,mac:E,onRoom:D}=t,g=b(null),u=b(null);F(g,D);const i=P(u),x=O(()=>a.current??u.current?.querySelector("button")),v=b(l);v.current=l,T(()=>{if(i)return()=>v.current(!1)},[i]);const r=p.filter(e=>!e.spec.danger),y=p.filter(e=>e.spec.danger),d=(e,H)=>s("button",{type:"button",className:j(e,H),"aria-haspopup":"dialog","aria-disabled":e.state==="disabled"?!0:void 0,onClick:I=>{e.state!=="disabled"&&(I.currentTarget.focus(),f(e.spec.id))},children:[o("i",{className:`fa ${e.spec.icon} me-1`,"aria-hidden":"true"}),n[e.spec.label]]},e.spec.id),N=e=>({id:e.spec.id,label:n[e.spec.label],icon:e.spec.icon,disabled:e.state==="disabled",danger:e.spec.danger,separator:e.spec.danger});return s("div",{ref:g,className:"local-dimensions-hubv2-dock",role:"region","aria-label":n.hubv2_bulk_dock,"data-region":"bulk-dock",...x,children:[s("div",{className:"local-dimensions-hubv2-docksay",children:[o("span",{className:"local-dimensions-hubv2-dockcount","aria-live":"polite",children:V(n,_,C)}),o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip","data-action":"list-picks","aria-label":n.hubv2_bulk_list,"data-dim-tip":n.hubv2_bulk_list,"aria-expanded":h,"aria-controls":h?M:void 0,onClick:A,children:o("i",{className:"fa fa-list-ul","aria-hidden":"true"})})]}),o("div",{ref:u,className:"local-dimensions-hubv2-dockactions",children:i?s(R,{children:[r.slice(0,1).map(d),s("button",{ref:a,type:"button",className:"btn btn-outline-secondary","aria-haspopup":"menu","aria-expanded":c,onClick:()=>l(!c),children:[n.hubv2_bulk_others,o("i",{className:"fa fa-chevron-down ms-1","aria-hidden":"true"})]},"more")]}):s(R,{children:[r.map(d),o("button",{type:"button",className:"btn btn-outline-secondary",onClick:k,children:n.hubv2_bulk_clear},m),y.map(e=>d(e,r.length))]})}),i&&c&&a.current?o(B,{label:n.hubv2_bulk_dock,items:[...r.slice(1).map(N),{id:m,label:n.hubv2_bulk_clear,icon:"fa-xmark"},...y.map(N)],anchor:a.current,pane:null,rtl:L,mac:E,onRun:e=>{l(!1),a.current?.focus(),e===m?k():f(e)},onClose:e=>{l(!1),e||a.current?.focus()}}):null]})},S=t=>t.actions.length===0?null:o(q,{...t});var U=S;export{U as default};
