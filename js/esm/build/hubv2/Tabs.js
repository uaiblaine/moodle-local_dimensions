import{jsx as g,jsxs as c}from"react/jsx-runtime";/**
 * The tabs of a window, one for each list it has: one stop for the Tab key, where the arrows, Home and End go from tab to tab and
 * choose (the Design System's underline tabs, tabs.md).
 *
 * @module     local_dimensions/hubv2/Tabs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y='[role="tab"][aria-selected="true"]',K=({id:d,label:b,tabs:n,chosen:a,rtl:s,panelOf:u,onChoose:l})=>g("div",{className:"local-dimensions-hubv2-usetabs",role:"tablist","aria-label":b,onKeyDown:e=>{const o=n.findIndex(({key:p})=>p===a),t=n.length,r={Home:0,End:t-1,[s?"ArrowLeft":"ArrowRight"]:(o+1)%t,[s?"ArrowRight":"ArrowLeft"]:(o+t-1)%t}[e.key];if(r===void 0)return;e.preventDefault(),l(n[r].key);const i=e.currentTarget.querySelectorAll('[role="tab"]')[r];i.focus(),i.scrollIntoView?.({block:"nearest",inline:"nearest"})},children:n.map(({key:e,label:o,count:t})=>c("button",{type:"button",role:"tab",id:`${d}-${e}`,"aria-selected":e===a,"aria-controls":u(e),tabIndex:e===a?0:-1,className:"local-dimensions-hubv2-usetab",onClick:()=>l(e),children:[o,t===void 0?null:c("span",{className:"local-dimensions-hubv2-usetab-count",children:[" ",t]})]},e))});var v=K;export{y as CHOSEN_TAB,v as default};
