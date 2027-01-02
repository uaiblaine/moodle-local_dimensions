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
 */const n={initial:360,minimum:200,maximum:560,step:24},i=320,R=240,l=82,m=10,w=18,c=64,s={whole:1,narrow:.625},d={width:0,narrow:!1,coarse:!1},u="local_dimensions_hubv2_outline_width",b=o=>({...n,room:Math.max(0,o-i)}),p=(o,e)=>Math.max(0,o-2)*(e?s.narrow:s.whole),a=(o,e)=>{const t=e?44:28;return 6+{more:t,two:t*2+2,three:t*3+4,all:112+t*3+15}[o]},x=(o,e,t)=>o.width-l+(o.boxless?w:0)+(e===1?m:0)-p(e,o.narrow)*16-a(t,o.coarse),h=(o,e)=>o.width===0?"all":(o.stacked?["two"]:["all","three"]).find(r=>x(o,e,r)>=c&&o.width-16-a(r,o.coarse)>=o.width/2)??"more",E=(o=u)=>{try{const e=Number(window.localStorage.getItem(o));return window.localStorage.removeItem(o),Number.isInteger(e)&&e>=n.minimum&&e<=n.maximum?e:0}catch{return 0}};export{m as BAND_FRAME,w as BOX_FRAME,i as MAP_RESERVE,c as NAME_LEAST,n as OUTLINE_WIDTH,l as ROW_FRAME,u as STORAGE_KEY,d as UNMEASURED,R as WHOLE_TOOLBAR,p as indentOf,x as nameRoom,b as outlineBounds,h as rowTools,E as takeStoredWidth,a as toolsWidth};
