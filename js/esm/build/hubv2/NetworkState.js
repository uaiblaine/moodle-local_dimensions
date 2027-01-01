import{jsx as e,jsxs as i}from"react/jsx-runtime";/**
 * What stands in the middle of the map where the network of relations has no card: that nobody is related, with the way to relate
 * two; that the relations are being read; or that they could not be, with what asks again. In the last two nobody says "none".
 *
 * What is waited for is drawn once the wait is long enough to be told of (useslowly.ts), and said by the workspace.
 *
 * @module     local_dimensions/hubv2/NetworkState
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m={lost:["local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","fa fa-triangle-exclamation"],none:["local-dimensions-hubv2-oempty-icon","fa fa-circle-nodes"]},u=({labels:a,stage:t,words:n,onRelate:l,onRetry:r,place:s})=>{if(t==="reading")return n===""?null:e("div",{className:"local-dimensions-hubv2-networkstate","data-region":"network-state","data-stage":t,"aria-hidden":"true",children:i("div",{className:"local-dimensions-hubv2-oempty",children:[e("span",{className:"spinner-border"}),e("p",{className:"local-dimensions-hubv2-oempty-text",children:n})]})});const[c,d]=m[t],o=t==="none"?l:r;return e("div",{className:"local-dimensions-hubv2-networkstate","data-region":"network-state","data-stage":t,children:i("div",{className:"local-dimensions-hubv2-oempty",children:[e("span",{className:c,"aria-hidden":"true",children:e("i",{className:d})}),e("p",{className:"local-dimensions-hubv2-oempty-title",tabIndex:-1,ref:o?void 0:s,children:n}),o?e("button",{type:"button",className:t==="none"?"btn btn-primary":"btn btn-outline-secondary",ref:s,onClick:o,children:t==="none"?a.hubv2_network_relate:a.hubv2_insights_retry}):null]})})};var p=u;export{p as default};
