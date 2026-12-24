/**
 * The splitter between the outline and the map in the Both layout: the outline's width, its bounds,
 * and how a key or a drag changes it.
 *
 * It follows the hub's own pane divider (amd/src/central/pane_resizer.js): the width is kept in
 * localStorage under a local_dimensions_* key, the arrow keys move it 24 px a step, a double click
 * goes back to the stylesheet's default; and, as the APG Window Splitter pattern adds, Home and End
 * go to the limits. The outline is at the start side of the page, so in a right-to-left language it
 * is at the right and the keys and the drag mirror.
 *
 * Pure but for the two storage helpers, which swallow a browser that refuses storage.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const t={initial:264,minimum:200,maximum:560,step:24},a=320,l=72,u="local_dimensions_hubv2_outline_width",s=n=>{const r=n>0?n-a:t.maximum;return Math.max(t.minimum,Math.min(t.maximum,r))},i=(n,r)=>{const e=Number.isFinite(n)?n:t.initial;return Math.round(Math.min(Math.max(e,t.minimum),s(r)))},b=(n,r)=>n>0&&Math.round(n)<t.initial-t.step+(r?l:0),p=(n,r,e,o)=>{const m=o?"ArrowLeft":"ArrowRight",c=o?"ArrowRight":"ArrowLeft";switch(n){case m:return i(r+t.step,e);case c:return i(r-t.step,e);case"Home":return t.minimum;case"End":return s(e);default:return null}},d=(n,r,e,o,m)=>i(n+(m?r-e:e-r),o),h=()=>{try{const n=Number(window.localStorage.getItem(u));return n>0?n:t.initial}catch{return t.initial}},x=n=>{try{n===null?window.localStorage.removeItem(u):window.localStorage.setItem(u,String(Math.round(n)))}catch{}};export{a as MAP_RESERVE,t as OUTLINE_WIDTH,u as STORAGE_KEY,i as clampWidth,d as dragWidth,b as isNarrow,p as keyWidth,x as storeWidth,h as storedWidth,s as upperBound};
