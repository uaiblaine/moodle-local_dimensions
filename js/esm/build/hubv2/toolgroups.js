import{fill as d}from"./strings";/**
 * What the map's toolbar holds, in groups, and how the map is framed over what stands at its foot.
 *
 * A group with nothing to offer is left out, and nobody draws a separator for it. What acts on the tree is here only while the
 * tree, whose head has the same buttons, is not drawn.
 *
 * On a narrow workspace it is three buttons a finger can press, and the area's where there is a mouse: a pinch alone would shut out
 * who has one finger. What else a wide one has is in the view options, or has no room there.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolgroups
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f={min:.2,max:1.5},_=.75,y="(max-height: 30rem)",O=(o,t)=>o&&!t?60:0,w=(o,t)=>t&&o<_,S=(o,t,e)=>w(o,t)?0:(e?48:32)/o,M=(o,t)=>{const{percent:e,minimap:l,area:a,alone:i,stacked:m,whole:p,expand:s,collapse:r}=t,h=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:s},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:r}].filter(({state:n})=>i&&n!=="hidden").map(({state:n,...c})=>({...c,tip:c.name,disabled:n==="disabled"})),b=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:d(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:e<=f.min*100},{id:"percent",text:`${e}%`,name:d(o.hubv2_zoomnow,String(e)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:d(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:e>=f.max*100}],u=a?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!a.usable,pressed:a.on}]:[];if(m){const n=p?o.hubv2_fitback:o.hubv2_fitview;return[[...b.filter(({id:c})=>c!=="percent"),{id:"fit",icon:p?"fa-crosshairs":"fa-maximize",name:n,tip:n,disabled:!1},...u]]}const v=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:l},...u];return[b,v,h].filter(n=>n.length>0)},z=32,x=8,T=24,k=(o,t=null,e=z)=>{const{width:l,cards:a,over:i,rtl:m}=t??{width:0,cards:0,over:0,rtl:!1},p=Math.max(0,Math.min(1,(l-e-x)/Math.max(1,a+i))),s=`${Math.max(e,Math.ceil(i*p)+x)}px`,r=`${e}px`;return{padding:{top:`${e+T}px`,right:m?r:s,bottom:`${o+e}px`,left:m?s:r},maxZoom:1}};export{y as LOW_PAGE,_ as TOOLS_ZOOM,f as ZOOM,O as farRoom,k as fitOptions,M as mapTools,S as toolbarRoom,w as toolsAway};
