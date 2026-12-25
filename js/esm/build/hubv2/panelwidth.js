import{MAP_RESERVE as i,OUTLINE_WIDTH as r,WHOLE_TOOLBAR as u}from"./outlinewidth";/**
 * The panel's width beside the panes, and when there is no room beside them: the panes then stand one under the other, and
 * the panel under them.
 *
 * What decides is the workspace's own width and never the window's, since the theme's drawers take their part of it. In the
 * Both layout the panel has a softer bound (panewidth.ts): the width at which the outline would be drawn too narrow for its
 * rows' toolbar, or narrower than the viewer made it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panelwidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const t={initial:360,minimum:280,maximum:640,step:24},n=8,p=330,b=480,c=t.minimum+n+r.minimum+n+i,E=o=>o>0&&o<c,T=(o,s,a)=>{const e=Math.max(0,o-n-i);if(s!=="both")return{...t,room:e};const m=Math.max(0,e-n-r.minimum);return o>0?{...t,room:m,soft:e-n-Math.min(u,a)}:{...t,room:m}},l=o=>o>0&&o<p,L=o=>o>=b;export{n as DIVIDER,t as PANEL_WIDTH,c as STACK_BELOW,l as boxesAsRows,E as isStacked,L as listAsTable,T as panelBounds};
