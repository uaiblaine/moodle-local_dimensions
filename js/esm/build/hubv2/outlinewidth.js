/**
 * The outline's width in the Both layout, and what of a row's toolbar has room beside its name.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n={initial:360,minimum:200,maximum:560,step:24},m=320,p=240,i=82,l=10,w=64,r={whole:1,narrow:.625},R={width:0,narrow:!1,coarse:!1},a="local_dimensions_hubv2_outline_width",d=o=>({...n,room:Math.max(0,o-m)}),c=(o,e)=>Math.max(0,o-2)*(e?r.narrow:r.whole),s=(o,e)=>{const t=e?40:28;return 6+{more:t,three:t*3+4,all:112+t*3+15}[o]},u=(o,e,t)=>o.width-i+(e===1?l:0)-c(e,o.narrow)*16-s(t,o.coarse),x=(o,e)=>o.width===0?"all":["all","three"].find(t=>u(o,e,t)>=w&&o.width-16-s(t,o.coarse)>=o.width/2)??"more",h=()=>{try{const o=Number(window.localStorage.getItem(a));return window.localStorage.removeItem(a),Number.isInteger(o)&&o>=n.minimum&&o<=n.maximum?o:0}catch{return 0}};export{l as BAND_FRAME,m as MAP_RESERVE,w as NAME_LEAST,n as OUTLINE_WIDTH,i as ROW_FRAME,a as STORAGE_KEY,R as UNMEASURED,p as WHOLE_TOOLBAR,c as indentOf,u as nameRoom,d as outlineBounds,x as rowTools,h as takeStoredWidth,s as toolsWidth};
