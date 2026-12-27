import{fill as p}from"./strings";/**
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
 */const c={min:.2,max:1.5},v=.75,z="(max-height: 30rem)",g=(o,e)=>o&&!e?60:0,_=(o,e)=>e&&o<v,T=(o,e,n)=>_(o,e)?0:(n?48:32)/o,O=(o,e)=>{const{percent:n,minimap:l,area:a,alone:d,stacked:b,whole:m,expand:u,collapse:f}=e,x=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:u},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:f}].filter(({state:t})=>d&&t!=="hidden").map(({state:t,...i})=>({...i,tip:i.name,disabled:t==="disabled"})),r=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:p(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:n<=c.min*100},{id:"percent",text:`${n}%`,name:p(o.hubv2_zoomnow,String(n)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:p(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:n>=c.max*100}],s=a?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!a.usable,pressed:a.on}]:[];if(b){const t=m?o.hubv2_fitback:o.hubv2_fitview;return[[...r.filter(({id:i})=>i!=="percent"),{id:"fit",icon:m?"fa-crosshairs":"fa-maximize",name:t,tip:t,disabled:!1},...s]]}const h=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:l},...s];return[r,h,x].filter(t=>t.length>0)},y=(o,e=32)=>({padding:{top:`${e+24}px`,right:`${e}px`,bottom:`${o+e}px`,left:`${e}px`},maxZoom:1});export{z as LOW_PAGE,v as TOOLS_ZOOM,c as ZOOM,g as farRoom,y as fitOptions,O as mapTools,T as toolbarRoom,_ as toolsAway};
