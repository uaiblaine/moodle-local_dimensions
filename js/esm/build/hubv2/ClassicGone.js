import{useState as f}from"react";import{load as m,notifyError as p}from"./amd";import{jsx as e,jsxs as h}from"react/jsx-runtime";/**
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
 */let t=!1;const y=()=>{t=!1},b=({labels:o,told:a,canmanage:s,touch:n,onClosed:c})=>{const[l,i]=f(()=>a&&!t);if(!l)return null;const r=()=>{t=!0,i(!1),c(),m("local_dimensions/central/preferences").then(u=>u.saveDisplay({classicgone:!1})).catch(p)},d=n?o.hubv2_classicgone_touch:o.hubv2_classicgone;return h("div",{className:"local-dimensions-hubv2-gone","data-region":"classic-gone",children:[e("i",{className:"fa fa-circle-info","aria-hidden":"true"}),e("p",{role:"status",children:s?d:o.hubv2_classicgone_reader}),e("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":o["core:closebuttontitle"],title:o["core:closebuttontitle"],onClick:r,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var C=b;export{C as default,y as forgetClosed};
