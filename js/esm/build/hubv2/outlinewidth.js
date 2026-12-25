/**
 * The outline's width in the Both layout, and the width under which its rows shrink their toolbar.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const e={initial:264,minimum:200,maximum:560,step:24},r=320,i=e.initial-e.step,m=72,t="local_dimensions_hubv2_outline_width",a=o=>({...e,room:Math.max(0,o-r)}),s=(o,n)=>o>0&&Math.round(o)<i+(n?m:0),u=()=>{try{const o=Number(window.localStorage.getItem(t));return window.localStorage.removeItem(t),Number.isInteger(o)&&o>=e.minimum&&o<=e.maximum?o:0}catch{return 0}};export{r as MAP_RESERVE,e as OUTLINE_WIDTH,t as STORAGE_KEY,i as WHOLE_TOOLBAR,s as isNarrow,a as outlineBounds,u as takeStoredWidth};
