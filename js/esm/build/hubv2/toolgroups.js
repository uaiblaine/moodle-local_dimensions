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
 */const _={min:.2,max:1.5},z=.75,T=.5,A="(max-height: 30rem)",v={coarse:60,fine:42},E=(o,t,e=!0)=>!o||t?0:e?v.coarse:v.fine,g=(o,t)=>o||t?z:T,y=(o,t,e,a=!1)=>a||o<g(t,e),I=(o,t,e,a=!1)=>y(o,t,e,a)?0:(e?48:32)/o,L=(o,t)=>{const{percent:e,minimap:a,area:r,relate:i,alone:c,stacked:s,whole:m,expand:b,collapse:l}=t,p=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:b},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:l}].filter(({state:n})=>c&&n!=="hidden").map(({state:n,...d})=>({...d,tip:d.name,disabled:n==="disabled"})),f=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:u(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:e<=_.min*100},{id:"percent",text:`${e}%`,name:u(o.hubv2_zoomnow,String(e)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:u(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:e>=_.max*100}],h=r?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!r.usable,pressed:r.on}]:[],x=i?[{id:"relate",icon:"fa-share-nodes",name:o.hubv2_relate,tip:o.hubv2_relate,word:i.worded&&!s?o.hubv2_relate_short:void 0,disabled:!i.usable,pressed:i.on}]:[];if(s){const n=m?o.hubv2_fitback:o.hubv2_fitview;return[[...f.filter(({id:d})=>d!=="percent"),{id:"fit",icon:m?"fa-crosshairs":"fa-maximize",name:n,tip:n,disabled:!1},...h,...x]]}const O=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:a},...h];return[f,O,p,x].filter(n=>n.length>0)},M=32,w=8,S=24,F=(o,t=null,e=M,a=0,r=!0)=>{const{width:i,cards:c,over:s,rtl:m}=t??{width:0,cards:0,over:0,rtl:!1},b=Math.max(0,Math.min(1,(i-e-w)/Math.max(1,c+s))),l=`${Math.max(e,Math.ceil(s*b)+w)}px`,p=`${e}px`;return{padding:{top:`${e+(r?S:0)+a}px`,right:m?p:l,bottom:`${o+e}px`,left:m?l:p},maxZoom:1}};export{A as LOW_PAGE,z as TOOLS_ZOOM,T as TOOLS_ZOOM_WIDE,_ as ZOOM,E as farRoom,F as fitOptions,L as mapTools,I as toolbarRoom,y as toolsAway,g as toolsZoom};
