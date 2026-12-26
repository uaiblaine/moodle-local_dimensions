import{contrastRatio as s,normalise as p,ratioText as g,verdictOf as y}from"./contrast";import{fillObject as v}from"./strings";/**
 * A competency's appearance as the panel's folded row says it: how readable its two colours are together, the one colour
 * it has, or its tags and type; and what the row lists when it is opened, only what is set.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearance
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k="customfield_local_dimensions_custombgcolor",_=(t,e)=>{const r=p(e.bgcolor),a=p(e.textcolor),c=r&&a?s(r,a):null,n=c===null?"":v(t.hubv2_appearance_contrast,{verdict:t[`contrast_${y(c)}`],ratio:g(c,2,t["core_langconfig:decsep"])}),u=[{key:"background",label:t.custombgcolor,value:r,colour:r},{key:"text",label:t.customtextcolor,value:a,colour:a},{key:"contrast",label:t.contrast_ratio,value:n,colour:""},{key:"tag1",label:t.hubv2_tag1,value:e.tag1,colour:""},{key:"tag2",label:t.hubv2_tag2,value:e.tag2,colour:""},{key:"type",label:t.hubv2_type,value:e.type,colour:""}].filter(o=>o.value!==""),i=u.filter(o=>o.key==="tag1"||o.key==="tag2"||o.key==="type"),l=r||a;return{value:n||l||i.map(o=>o.value).join(", "),code:n===""&&l!=="",colour:l,lines:u}};export{k as FORM_SECTION,_ as appearanceOf};
