import{BAR_TIP as r}from"./barfit";import{Fragment as w,jsx as t,jsxs as d}from"react/jsx-runtime";/**
 * The switch between the workspace's views, in its bar: the tree, the map or both.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. A narrow workspace shows one pane at a time,
 * so it has the two cells alone, with their words and no icon.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=[{view:"outline",label:"managecompetencies_view_outline",icon:"fa-folder-tree"},{view:"map",label:"managecompetencies_view_map",icon:"fa-sitemap"},{view:"both",label:"managecompetencies_view_both",icon:"fa-table-columns"}],p=({labels:i,layout:n,stacked:a=!1,onView:s,onAgain:c})=>t("div",{className:"local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views",role:"group","aria-label":i.managecompetencies_view,children:m.filter(({view:e})=>!a||e!=="both").map(({view:e,label:o,icon:l})=>t("button",{type:"button",className:`${a?"":`${r} `}local-dimensions-central-viewswitch-cell`,"data-view":e,"data-dim-tip":a?void 0:i[o],"aria-label":i[o],"aria-pressed":e===n,onClick:()=>e===n?c?.(e):s(e),children:a?i[o]:d(w,{children:[t("i",{className:`fa ${l}`,"aria-hidden":"true"}),t("span",{className:"local-dimensions-hubv2-bar-viewword",children:i[o]})]})},e))});var v=p;export{v as default};
