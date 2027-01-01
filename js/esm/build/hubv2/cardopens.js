import{opensOnCard as i}from"./cardstep";import{cardCount as l}from"./graph";import{fill as u,fillCount as m}from"./strings";/**
 * The button that opens or closes a card's children: what it is called, which way it points, and where it stands. On a board
 * nothing closes, so one is there only for children that are not read, which come under it.
 *
 * It is on the card for as long as it can be pressed there (cardstep.opensOnCard()), and the current card's is in the toolbar at
 * the map's foot from then on.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardopens
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=(o,e)=>o!==e?"fa-chevron-left":"fa-chevron-right",f="fa-chevron-down",d=({node:o,place:e,unread:n,expanded:r})=>o.haschildren&&(e===void 0||n===!0&&!r),h=(o,{node:e,expanded:n,childcount:r})=>{const t=l(e,r),p=u(o[n?"hubv2_collapse":"hubv2_expand"],e.shortname);return t===null?p:`${p}, ${m(o,"hubv2_children",t)}`},v=(o,e,n,r)=>{const{step:t,coarse:p,rtl:s,onrow:c=!1,busy:a}=n;return!e||!d(e)||a||(e.place==="row"?c:i(t,p))?null:{label:h(o,e),count:l(e.node,e.childcount),expanded:e.expanded,icon:e.place===void 0?b(e.expanded,s):f,run:()=>r(e.node.id)}};export{f as CHEVRON_UNDER,b as chevron,v as farOpens,d as isOpenable,h as opensLabel};
