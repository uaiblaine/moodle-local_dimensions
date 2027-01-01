import{jsx as l,jsxs as y}from"react/jsx-runtime";/**
 * What linking two does, as a choice of one: they are related, or the first is given another parent (linkmode.ts). The Design
 * System's segmented control, with one Tab stop and the arrows, which choose as they go, as those of a radio group do.
 *
 * A kind that is no choice of the person's here has no segment; one that is new gets its row in KINDS.
 *
 * @module     local_dimensions/hubv2/LinkKinds
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=[{kind:"relate",label:"hubv2_relate_short",icon:"fa-share-nodes"},{kind:"parent",label:"hubv2_reparent",icon:"fa-sitemap"}],p={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1},b=({labels:a,rtl:d,kind:o,onKind:e})=>{const s=i=>{const r=p[i.key];if(!r||i.altKey||i.ctrlKey||i.metaKey||i.shiftKey)return;i.preventDefault(),i.stopPropagation();const c=d&&(i.key==="ArrowLeft"||i.key==="ArrowRight")?0-r:r,t=(n.findIndex(k=>k.kind===o)+c+n.length)%n.length;i.currentTarget.querySelectorAll('[role="radio"]')[t].focus(),e(n[t].kind)};return l("div",{role:"radiogroup","aria-label":a.hubv2_link_kinds,"data-region":"link-kinds",className:"local-dimensions-central-viewswitch local-dimensions-hubv2-linkkinds",onKeyDown:s,children:n.map(i=>y("button",{type:"button",role:"radio","aria-checked":i.kind===o,tabIndex:i.kind===o?0:-1,"data-kind":i.kind,className:"local-dimensions-central-viewswitch-cell",onClick:()=>e(i.kind),children:[l("i",{className:`fa ${i.icon}`,"aria-hidden":"true"}),a[i.label]]},i.kind))})};var K=b;export{K as default};
