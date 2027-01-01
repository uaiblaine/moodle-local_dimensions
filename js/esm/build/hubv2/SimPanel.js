import{signOf as l}from"./simmarks";import c from"./SimSign";import{itsWords as r,plain as u}from"./simwords";import{jsx as i,jsxs as m}from"react/jsx-runtime";/**
 * What a simulation makes of the competency the panel describes, right under how it is completed: whether it is proficient in it
 * and by whom, how far its rule is, and, where the chain stops there, what shows what would come after.
 *
 * It is no live region: what a press led to was said as it was pressed.
 *
 * @module     local_dimensions/hubv2/SimPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p={marked:"hubv2_sim_factmarked",byrule:"hubv2_sim_isdone",stops:"hubv2_sim_factnot",lacks:"hubv2_sim_factnot",open:"hubv2_sim_factnot"},d=({labels:s,id:n,simulated:{sim:a,nameOf:e}})=>{const[t,o]=[l(a,n),a.standingOf(n)];return m("section",{className:"local-dimensions-hubv2-sec","data-region":"simulation",children:[i("h4",{className:"local-dimensions-hubv2-sectitle",children:s.hubv2_sim_here}),m("p",{className:"local-dimensions-hubv2-mainfact local-dimensions-hubv2-simfact",children:[i(c,{sign:t}),i("span",{children:s[p[t]]})]}),o?i("p",{className:"local-dimensions-hubv2-subfact",dir:"auto",children:u(r(s,o,e))}):null,t==="stops"?i("p",{className:"local-dimensions-hubv2-subfact",children:s.hubv2_sim_hint}):null]})};var _=d;export{_ as default};
