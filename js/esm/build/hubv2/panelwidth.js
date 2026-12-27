import{MAP_RESERVE as s,OUTLINE_WIDTH as u,WHOLE_TOOLBAR as p}from"./outlinewidth";import{firstWidth as a}from"./panewidth";/**
 * The panel's width beside the panes, and when there is no room beside them: the workspace then shows one pane at a time, and the
 * panel is a sheet.
 *
 * What decides is the workspace's own width and never the window's, since the theme's drawers take their part of it. In the
 * Both layout the panel has a softer bound (panewidth.ts): the width at which the outline would be drawn too narrow for its
 * rows' toolbar, or narrower than the viewer made it. Until the viewer gives the panel a width, it opens narrower than its
 * first one where that leaves the outline its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panelwidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const e={initial:360,minimum:280,maximum:640,step:24},o=8,b=330,x=480,c=e.minimum+o+u.minimum+o+s,h=t=>t>0&&t<c,l=(t,i,r)=>{const n=Math.max(0,t-o-s);if(i!=="both")return{...e,room:n};const m=Math.max(0,n-o-u.minimum);return t>0?{...e,room:m,soft:n-o-Math.min(p,r)}:{...e,room:m}},L=(t,i,r)=>{const n=l(t,i,r);if(i!=="both"||t===0)return a(n);const m=t-2*o-s-u.initial;return a({...n,initial:Math.min(e.initial,Math.max(b,m))})},T=t=>t>0&&t<b,d=t=>t>=x;export{o as DIVIDER,e as PANEL_WIDTH,c as STACK_BELOW,T as boxesAsRows,h as isStacked,d as listAsTable,L as openingWidth,l as panelBounds};
