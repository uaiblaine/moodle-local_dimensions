import{useEffect as F,useRef as f}from"react";import{dockCount as $}from"./bulk";import{useHeldFocus as j}from"./heldfocus";import q from"./Menu";import{useDockFit as S}from"./usedockfit";import{useRoom as z}from"./useroom";import{Fragment as M,jsx as o,jsxs as l}from"react/jsx-runtime";/**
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
 * On a narrow workspace it is one line at the window's foot, in the peek's place: the count, the list's button, and one whose menu
 * has every action. While competencies are picked by pressing them it is there with none picked too, and says how, with the
 * button that ends that; the words change in the same live region.
 *
 * While an action is being written the others say that they do nothing, and keep the focus.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k="clear",G=(a,n)=>a.spec.danger?"btn btn-outline-danger":n===0?"btn btn-primary":"btn btn-outline-secondary",J=a=>{const{labels:n,count:h,hidden:A,actions:v,onRun:y,onClear:d,listed:g,panelid:L,onList:E,open:b,onOpen:i,more:s,rtl:D,mac:x,stacked:t=!1,onRoom:H}=a,_=f(null),m=f(null);z(_,H);const I=S(m,!t),c=h===0,u=(t||I)&&!c,T=j(()=>s.current??m.current?.querySelector("button")),N=f(i);N.current=i,F(()=>{if(u)return()=>N.current(!1)},[u]);const r=v.filter(e=>!e.spec.danger),R=v.filter(e=>e.spec.danger),p=(e,B)=>l("button",{type:"button",className:G(e,B),"aria-haspopup":"dialog","aria-disabled":e.state==="disabled"?!0:void 0,onClick:P=>{e.state!=="disabled"&&(P.currentTarget.focus(),y(e.spec.id))},children:[o("i",{className:`fa ${e.spec.icon} me-1`,"aria-hidden":"true"}),n[e.spec.label]]},e.spec.id),C=e=>({id:e.spec.id,label:n[e.spec.label],icon:e.spec.icon,disabled:e.state==="disabled",danger:e.spec.danger,separator:e.spec.danger}),V=t?r:r.slice(1),O=()=>c?o("button",{type:"button","data-action":"end-picking",className:"btn btn-outline-secondary",onClick:d,children:n.hubv2_several_done},"done"):u?l(M,{children:[t?null:r.slice(0,1).map(p),l("button",{ref:s,type:"button","aria-haspopup":"menu","aria-expanded":b,className:t?"btn btn-primary":"btn btn-outline-secondary",onClick:()=>i(!b),children:[t?n["core:actions"]:n.hubv2_bulk_others,o("i",{className:`fa ${t?"fa-chevron-up":"fa-chevron-down"} ms-1`,"aria-hidden":"true"})]},"more")]}):l(M,{children:[r.map(p),o("button",{type:"button",className:"btn btn-outline-secondary",onClick:d,children:n.hubv2_bulk_clear},k),R.map(e=>p(e,r.length))]});return l("div",{ref:_,role:"region","aria-label":n.hubv2_bulk_dock,className:t?"local-dimensions-hubv2-dock local-dimensions-hubv2-dock--line":"local-dimensions-hubv2-dock","data-region":"bulk-dock",...T,children:[l("div",{className:"local-dimensions-hubv2-docksay",children:[o("span",{className:c?"local-dimensions-hubv2-dockcount local-dimensions-hubv2-dockask":"local-dimensions-hubv2-dockcount","aria-live":"polite",children:c?n.hubv2_several_none:$(n,h,A)}),c?null:o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip","data-action":"list-picks","aria-label":n.hubv2_bulk_list,"data-dim-tip":n.hubv2_bulk_list,"aria-expanded":g,"aria-controls":g?L:void 0,onClick:E,children:o("i",{className:"fa fa-list-ul","aria-hidden":"true"})})]}),o("div",{ref:m,className:"local-dimensions-hubv2-dockactions",children:O()}),u&&b&&s.current?o(q,{label:n.hubv2_bulk_dock,items:[...V.map(C),{id:k,label:n.hubv2_bulk_clear,icon:"fa-xmark"},...R.map(C)],anchor:s.current,pane:null,rtl:D,mac:x,onRun:e=>{i(!1),s.current?.focus(),e===k?d():y(e)},onClose:e=>{i(!1),e||s.current?.focus()}}):null]})},K=a=>a.actions.length===0&&!a.mode?null:o(J,{...a});var w=K;export{w as default};
