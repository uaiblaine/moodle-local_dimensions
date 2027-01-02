import{jsx as t}from"react/jsx-runtime";/**
 * The switch between the plan's order and the structures, over the competencies of a template: the Design System's segmented
 * control as a view switch, one pressed cell of two. Its thumb slides under the one that is pressed.
 *
 * @module     local_dimensions/plans/OrderSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=[{by:"plan",label:"hubplans_order_plan"},{by:"structure",label:"hubplans_order_structure"}],b=({labels:e,by:o,onBy:r})=>t("div",{className:"local-dimensions-central-viewswitch local-dimensions-plans-order",role:"group","aria-label":e.hubplans_order,"data-by":o,children:s.map(a=>t("button",{type:"button",className:"local-dimensions-central-viewswitch-cell","data-by":a.by,"data-word":e[a.label],"aria-pressed":a.by===o,onClick:()=>r(a.by),children:e[a.label]},a.by))});var l=b;export{l as default};
