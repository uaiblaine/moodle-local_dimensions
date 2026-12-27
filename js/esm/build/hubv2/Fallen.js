import{jsx as e,jsxs as n}from"react/jsx-runtime";/**
 * What is said in the workspace's place when it did not come or can be drawn no more, with the one button that has it again.
 *
 * @module     local_dimensions/hubv2/Fallen
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=({title:o,text:t,button:l,busy:a=!1,buttonRef:s,onPress:i})=>n("div",{className:"local-dimensions-hubv2-oempty","data-region":"hub-fallen",children:[e("span",{className:"local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","aria-hidden":"true",children:e("i",{className:"fa fa-triangle-exclamation"})}),n("div",{role:"alert",className:"local-dimensions-hubv2-emptysaid",children:[e("p",{className:"local-dimensions-hubv2-oempty-title",children:o}),t?e("p",{className:"local-dimensions-hubv2-oempty-text",children:t}):null]}),n("button",{ref:s,type:"button",className:"btn btn-outline-secondary","aria-disabled":a?!0:void 0,onClick:()=>a?void 0:i(),children:[a?e("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):e("i",{className:"fa fa-rotate me-1","aria-hidden":"true"}),l]})]});var r=d;export{r as default};
