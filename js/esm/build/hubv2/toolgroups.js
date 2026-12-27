import{fill as u}from"./strings";/**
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
 */const x={min:.2,max:1.5},z=.75,S="(max-height: 30rem)",k=(o,t)=>o&&!t?60:0,T=(o,t)=>t&&o<z,M=(o,t,e)=>T(o,t)?0:(e?48:32)/o,A=(o,t)=>{const{percent:e,minimap:c,area:i,relate:a,alone:s,stacked:r,whole:m,expand:p,collapse:d}=t,_=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:p},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:d}].filter(({state:n})=>s&&n!=="hidden").map(({state:n,...l})=>({...l,tip:l.name,disabled:n==="disabled"})),b=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:u(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:e<=x.min*100},{id:"percent",text:`${e}%`,name:u(o.hubv2_zoomnow,String(e)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:u(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:e>=x.max*100}],f=i?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!i.usable,pressed:i.on}]:[],h=a?[{id:"relate",icon:"fa-share-nodes",name:o.hubv2_relate,tip:o.hubv2_relate,word:a.worded&&!r?o.hubv2_relate_short:void 0,disabled:!a.usable,pressed:a.on}]:[];if(r){const n=m?o.hubv2_fitback:o.hubv2_fitview;return[[...b.filter(({id:l})=>l!=="percent"),{id:"fit",icon:m?"fa-crosshairs":"fa-maximize",name:n,tip:n,disabled:!1},...f,...h]]}const w=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:c},...f];return[b,w,_,h].filter(n=>n.length>0)},g=32,v=8,y=24,E=(o,t=null,e=g,c=0)=>{const{width:i,cards:a,over:s,rtl:r}=t??{width:0,cards:0,over:0,rtl:!1},m=Math.max(0,Math.min(1,(i-e-v)/Math.max(1,a+s))),p=`${Math.max(e,Math.ceil(s*m)+v)}px`,d=`${e}px`;return{padding:{top:`${e+y+c}px`,right:r?d:p,bottom:`${o+e}px`,left:r?p:d},maxZoom:1}};export{S as LOW_PAGE,z as TOOLS_ZOOM,x as ZOOM,k as farRoom,E as fitOptions,A as mapTools,M as toolbarRoom,T as toolsAway};
