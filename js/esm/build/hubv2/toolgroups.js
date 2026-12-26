import{fill as n}from"./strings";/**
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
 */const p={min:.2,max:1.5},b=(o,m)=>{const{percent:i,minimap:s,area:t,alone:d,expand:r,collapse:c}=m,l=[{id:"expandall",icon:"fa-angles-down",name:o.managecompetencies_expandall,state:r},{id:"collapseall",icon:"fa-angles-up",name:o.managecompetencies_collapseall,state:c}].filter(({state:e})=>d&&e!=="hidden").map(({state:e,...a})=>({...a,tip:a.name,disabled:e==="disabled"})),u=[{id:"zoomout",icon:"fa-minus",name:o.hubv2_zoomout,tip:n(o.hubv2_zoomtip,o.hubv2_zoomout),disabled:i<=p.min*100},{id:"percent",text:`${i}%`,name:n(o.hubv2_zoomnow,String(i)),tip:o.hubv2_zoomreset,disabled:!1},{id:"zoomin",icon:"fa-plus",name:o.hubv2_zoomin,tip:n(o.hubv2_zoomtip,o.hubv2_zoomin),disabled:i>=p.max*100}],f=[{id:"fit",icon:"fa-maximize",name:o.hubv2_fitview,tip:o.hubv2_fitview,disabled:!1},{id:"minimap",icon:"fa-map",name:o.hubv2_minimap,tip:o.hubv2_minimap,disabled:!1,pressed:s},...t?[{id:"pickarea",icon:"fa-object-group",name:o.hubv2_area,tip:o.hubv2_area,disabled:!t.usable,pressed:t.on}]:[]];return[u,f,l].filter(e=>e.length>0)},h=o=>({padding:{top:"56px",right:"32px",bottom:`${o+32}px`,left:"32px"},maxZoom:1});export{p as ZOOM,h as fitOptions,b as mapTools};
