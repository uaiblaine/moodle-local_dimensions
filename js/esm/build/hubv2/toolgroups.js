import{fill as e}from"./strings";/**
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
 */const a={min:.2,max:1.5},u=(o,m)=>{const{percent:t,minimap:p,alone:s,expand:d,collapse:l}=m,r=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:d},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:l}].filter(({state:i})=>s&&i!=="hidden").map(({state:i,...n})=>({...n,tip:n.name,disabled:i==="disabled"})),c=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:e(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:t<=a.min*100},{id:"percent",text:`${t}%`,name:e(o.hubv2_zoomnow,String(t)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:e(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:t>=a.max*100}],f=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:p}];return[c,f,r].filter(i=>i.length>0)},b=o=>({padding:{top:"56px",right:"32px",bottom:`${o+32}px`,left:"32px"},maxZoom:1});export{a as ZOOM,b as fitOptions,u as mapTools};
