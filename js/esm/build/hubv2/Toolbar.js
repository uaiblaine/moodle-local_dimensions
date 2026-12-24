import{fill as u}from"./strings";import{jsx as e,jsxs as b}from"react/jsx-runtime";/**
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
 */const m=o=>o.stopPropagation(),g=o=>{o.preventDefault(),o.stopPropagation()},I=o=>{(o.key==="Enter"||o.key===" ")&&o.stopPropagation()},T=(o,n)=>o==="addchild"?" local-dimensions-hubv2-tool-second":n>1?" local-dimensions-hubv2-tool-extra":"",x=({labels:o,name:n,tools:i,row:y,tipbelow:v,menuopen:h,rtl:f,onPress:s})=>{const c=`local-dimensions-hubv2-iconbtn local-dimensions-tip${v?" local-dimensions-tip-bottom":""}`,k=(a,N)=>{const{id:t,icon:E,label:r}=a.spec,d=a.state==="disabled",p=e("i",{className:`fa ${E}`,"aria-hidden":"true"});return t===i.primary?b("button",{type:"button",tabIndex:-1,className:"btn btn-primary local-dimensions-hubv2-tool-primary",onClick:l=>s(t,l),children:[p,e("span",{children:o[r]})]},`${t}-primary`):e("button",{type:"button",className:`${c}${T(t,N)}`,tabIndex:-1,"aria-label":o[r],"aria-disabled":d?!0:void 0,"data-dim-tip":d&&t==="rule"?o.central_rule_nochildren:o[r],onClick:l=>s(t,l),children:p},t)};return b("div",{className:y?"local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row":"local-dimensions-hubv2-tools",role:"toolbar","aria-label":u(o.hubv2_actionsof,n),dir:f?"rtl":void 0,onMouseDown:g,onClick:m,onDoubleClick:m,onKeyDown:I,children:[i.actions.map(k),i.actions.length>2?e("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,e("button",{type:"button",className:c,tabIndex:-1,"aria-label":u(o.hubv2_actionsof,n),"data-dim-tip":o.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":h,onClick:a=>s("menu",a),children:e("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})})]})};export{x as Toolbar};
