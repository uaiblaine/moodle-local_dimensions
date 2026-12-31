import{opensOnCard as a}from"./cardstep";import{cardCount as s}from"./graph";import{fill as i,fillCount as m}from"./strings";/**
 * The button that opens or closes a card's children: what it is called, which way it points, and where it stands.
 *
 * It is on the card for as long as it can be pressed there (cardstep.opensOnCard()), and the current card's is in the toolbar at
 * the map's foot from then on.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardopens
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=(o,e)=>o!==e?"fa-chevron-left":"fa-chevron-right",b=(o,{node:e,expanded:t,childcount:p})=>{const n=s(e,p),r=i(o[t?"hubv2_collapse":"hubv2_expand"],e.shortname);return n===null?r:`${r}, ${m(o,"hubv2_children",n)}`},y=(o,e,t,p)=>{const{step:n,coarse:r,rtl:l,busy:c}=t;return!e||!e.node.haschildren||c||a(n,r)?null:{label:b(o,e),count:s(e.node,e.childcount),expanded:e.expanded,icon:u(e.expanded,l),run:()=>p(e.node.id)}};export{u as chevron,y as farOpens,b as opensLabel};
