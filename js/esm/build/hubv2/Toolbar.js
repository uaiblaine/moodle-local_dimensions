import{fill as m}from"./strings";import{jsx as e,jsxs as u}from"react/jsx-runtime";/**
 * The toolbar an item carries: a card's above it, a row's at its end (itemtools.ts decides what it holds).
 *
 * For the pointer only: every button is out of the Tab order and its action is in the item's menu (Shift+F10), which
 * "More" opens. A press on it never reaches the item around it, so it neither selects the item nor counts as a
 * double click on it, and it never takes the focus: the workspace gives that to the item, which is still there when
 * the menu or the dialogue closes, as the button may not be.
 *
 * @module     local_dimensions/hubv2/Toolbar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=o=>o.stopPropagation(),E=o=>{o.preventDefault(),o.stopPropagation()},T=o=>{(o.key==="Enter"||o.key===" ")&&o.stopPropagation()},I=({labels:o,name:r,tools:a,row:y,tipbelow:v,menuopen:h,rtl:f,onPress:i})=>{const c=`local-dimensions-hubv2-iconbtn local-dimensions-tip${v?" local-dimensions-tip-bottom":""}`,k=n=>{const{id:t,icon:N,label:s}=n.spec,p=n.state==="disabled",d=e("i",{className:`fa ${N}`,"aria-hidden":"true"});return t===a.primary?u("button",{type:"button",tabIndex:-1,className:"btn btn-primary local-dimensions-hubv2-tool-primary",onClick:l=>i(t,l),children:[d,e("span",{children:o[s]})]},`${t}-primary`):e("button",{type:"button",className:c,tabIndex:-1,"aria-label":o[s],"aria-disabled":p?!0:void 0,"data-dim-tip":p&&t==="rule"?o.central_rule_nochildren:o[s],onClick:l=>i(t,l),children:d},t)};return u("div",{className:y?"local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row":"local-dimensions-hubv2-tools",role:"toolbar","aria-label":m(o.hubv2_actionsof,r),dir:f?"rtl":void 0,onMouseDown:E,onClick:b,onDoubleClick:b,onKeyDown:T,children:[a.actions.map(k),a.actions.length>2?e("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,e("button",{type:"button",className:c,tabIndex:-1,"aria-label":m(o.hubv2_actionsof,r),"data-dim-tip":o.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":h,onClick:n=>i("menu",n),children:e("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})})]})};export{I as Toolbar};
