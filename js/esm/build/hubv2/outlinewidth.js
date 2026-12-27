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
 */const n={initial:360,minimum:200,maximum:560,step:24},m=320,R=240,i=82,w=10,c=18,u=64,s={whole:1,narrow:.625},d={width:0,narrow:!1,coarse:!1},a="local_dimensions_hubv2_outline_width",b=o=>({...n,room:Math.max(0,o-m)}),p=(o,e)=>Math.max(0,o-2)*(e?s.narrow:s.whole),l=(o,e)=>{const t=e?44:28;return 6+{more:t,two:t*2+2,three:t*3+4,all:112+t*3+15}[o]},x=(o,e,t)=>o.width-i+(o.boxless?c:0)+(e===1?w:0)-p(e,o.narrow)*16-l(t,o.coarse),h=(o,e)=>o.width===0?"all":(o.stacked?["two"]:["all","three"]).find(r=>x(o,e,r)>=u&&o.width-16-l(r,o.coarse)>=o.width/2)??"more",E=()=>{try{const o=Number(window.localStorage.getItem(a));return window.localStorage.removeItem(a),Number.isInteger(o)&&o>=n.minimum&&o<=n.maximum?o:0}catch{return 0}};export{w as BAND_FRAME,c as BOX_FRAME,m as MAP_RESERVE,u as NAME_LEAST,n as OUTLINE_WIDTH,i as ROW_FRAME,a as STORAGE_KEY,d as UNMEASURED,R as WHOLE_TOOLBAR,p as indentOf,x as nameRoom,b as outlineBounds,h as rowTools,E as takeStoredWidth,l as toolsWidth};
