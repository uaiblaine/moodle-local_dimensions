import{BAR_TIP as c}from"./barfit";import{jsx as t,jsxs as p}from"react/jsx-runtime";/**
 * The switch between the workspace's views, in its bar: the tree, the map or both, and in classic mode the classic list too.
 *
 * The Design System's segmented control as a view switch: one pressed cell of a few. It has the classes and the attributes of
 * the switch the page draws over the classic list (templates/central/structure.mustache), but none of its
 * `data-action="switch-view"`: the page's script binds every button that carries it, and a press here would act twice.
 *
 * @module     local_dimensions/hubv2/ViewSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=[{view:"list",label:"managecompetencies_view_list",icon:"fa-list"},{view:"outline",label:"managecompetencies_view_outline",icon:"fa-folder-tree"},{view:"map",label:"managecompetencies_view_map",icon:"fa-sitemap"},{view:"both",label:"managecompetencies_view_both",icon:"fa-table-columns"}],r=({labels:i,layout:o,classic:s,onView:n})=>t("div",{className:"local-dimensions-central-viewswitch local-dimensions-hubv2-bar-views",role:"group","aria-label":i.managecompetencies_view,children:m.filter(({view:e})=>s||e!=="list").map(({view:e,label:a,icon:l})=>p("button",{type:"button",className:`${c} local-dimensions-central-viewswitch-cell`,"data-view":e,"data-dim-tip":i[a],"aria-label":i[a],"aria-pressed":e===o,onClick:()=>e===o?void 0:n(e),children:[t("i",{className:`fa ${l}`,"aria-hidden":"true"}),t("span",{className:"local-dimensions-hubv2-bar-viewword",children:i[a]})]},e))});var d=r;export{d as default};
