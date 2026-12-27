import{fill as p}from"./strings";/**
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. What acts on the tree is here only while the
 * tree, whose head has the same buttons, is not drawn.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s={min:.2,max:1.5},b=(o,t)=>{const{percent:n,minimap:i,area:e,alone:l,expand:d,collapse:u}=t,x=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:d},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:u}].filter(({state:a})=>l&&a!=="hidden").map(({state:a,...r})=>({...r,tip:r.name,disabled:a==="disabled"})),f=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:p(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:n<=s.min*100},{id:"percent",text:`${n}%`,name:p(o.hubv2_zoomnow,String(n)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:p(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:n>=s.max*100}],h=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:i},...e?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!e.usable,pressed:e.on}]:[]];return[f,h,x].filter(a=>a.length>0)},m=32,c=8,_=(o,t=null)=>{const n=t?Math.max(0,Math.min(1,(t.width-m-c)/Math.max(1,t.cards+t.over))):0,i=`${Math.max(m,Math.ceil((t?.over??0)*n)+c)}px`,e=`${m}px`;return{padding:{top:"56px",right:t?.rtl?e:i,bottom:`${o+m}px`,left:t?.rtl?i:e},maxZoom:1}};export{s as ZOOM,_ as fitOptions,b as mapTools};
