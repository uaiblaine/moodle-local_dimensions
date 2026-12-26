import{BAR_TIP as c}from"./barfit";import{jsx as o,jsxs as r}from"react/jsx-runtime";/**
 * The switch between the workspace's views, in its bar: the tree, the map or both.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=[{view:"outline",label:"managecompetencies_view_outline",icon:"fa-folder-tree"},{view:"map",label:"managecompetencies_view_map",icon:"fa-sitemap"},{view:"both",label:"managecompetencies_view_both",icon:"fa-table-columns"}],m=({labels:a,layout:t,onView:n})=>o("div",{className:"local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views",role:"group","aria-label":a.managecompetencies_view,children:l.map(({view:e,label:i,icon:s})=>r("button",{type:"button",className:`${c} local-dimensions-central-viewswitch-cell`,"data-view":e,"data-dim-tip":a[i],"aria-label":a[i],"aria-pressed":e===t,onClick:()=>e===t?void 0:n(e),children:[o("i",{className:`fa ${s}`,"aria-hidden":"true"}),o("span",{className:"local-dimensions-hubv2-bar-viewword",children:a[i]})]},e))});var d=m;export{d as default};
