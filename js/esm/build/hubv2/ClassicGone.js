import{useState as r}from"react";import{load as d,notifyError as f}from"./amd";import{jsx as e,jsxs as u}from"react/jsx-runtime";/**
 * One line for whoever had the classic view on when it went: that it is gone, and where its things are.
 *
 * The upgrade leaves a mark in the person's own preference (local\legacy_repair::forget_classic_hub()), and closing the line
 * takes it away, through the page's store. The page may be drawn again before that write is answered, with the mark still in
 * what it was drawn from, so that it was closed is kept for the visit too.
 *
 * @module     local_dimensions/hubv2/ClassicGone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let t=!1;const h=()=>{t=!1},p=({labels:o,told:s,onClosed:a})=>{const[l,n]=r(()=>s&&!t);if(!l)return null;const i=()=>{t=!0,n(!1),a(),d("local_dimensions/central/preferences").then(c=>c.saveDisplay({classicgone:!1})).catch(f)};return u("div",{className:"local-dimensions-hubv2-gone","data-region":"classic-gone",children:[e("i",{className:"fa fa-circle-info","aria-hidden":"true"}),e("p",{role:"status",children:o.hubv2_classicgone}),e("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":o["core:closebuttontitle"],title:o["core:closebuttontitle"],onClick:i,children:e("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})};var v=p;export{v as default,h as forgetClosed};
