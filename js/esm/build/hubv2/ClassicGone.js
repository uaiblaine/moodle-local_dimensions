import{useState as d}from"react";import{load as f,notifyError as p}from"./amd";import{jsx as o,jsxs as m}from"react/jsx-runtime";/**
 * One line for whoever had the classic view on when it went: that it is gone, and where its things are. The actions of a
 * competency are named only to whoever manages the structure shown: for a reader the menu it speaks of does not open.
 *
 * The upgrade leaves a mark in the person's own preference (local\legacy_repair::forget_classic_hub()), and closing the line
 * takes it away, through the page's store. The page may be drawn again before that write is answered, with the mark still in
 * what it was drawn from, so that it was closed is kept for the visit too.
 *
 * @module     local_dimensions/hubv2/ClassicGone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let s=!1;const v=()=>{s=!1},u=({labels:e,told:t,canmanage:a,onClosed:n})=>{const[l,i]=d(()=>t&&!s);if(!l)return null;const c=()=>{s=!0,i(!1),n(),f("local_dimensions/central/preferences").then(r=>r.saveDisplay({classicgone:!1})).catch(p)};return m("div",{className:"local-dimensions-hubv2-gone","data-region":"classic-gone",children:[o("i",{className:"fa fa-circle-info","aria-hidden":"true"}),o("p",{role:"status",children:a?e.hubv2_classicgone:e.hubv2_classicgone_reader}),o("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":e["core:closebuttontitle"],title:e["core:closebuttontitle"],onClick:c,children:o("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var g=u;export{g as default,v as forgetClosed};
