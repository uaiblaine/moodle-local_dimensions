/**
 * The form and the place of the toolbar of a relation's line, from the room the map leaves it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lineform
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=8;const y=.75,c={pair:496,several:236,branches:144,icon:48,next:80},i=384,M=(o,{several:t=!1,branches:n,next:r})=>{const a=o<i,e=a?c.icon:c.branches;return{stacked:o<(t?c.several:c.pair)+(n?e:0)+(r?c.next:0),icons:a}},R=(o,t)=>t&&o<.75,P=({view:o,obstacles:t})=>{const[n,r]=[o.from??0,o.to??o.height],a=({x:e,y:s,width:h,height:m})=>e<=0&&s<=0&&h>=o.width&&m<o.height/2;return{width:o.width,from:n,to:r,head:Math.max(n,...t.filter(a).map(({y:e,height:s})=>e+s)),foot:Math.min(r,...t.filter(e=>!a(e)&&e.height>0).map(({y:e})=>e))}},u=(o,t)=>o.x<t.x+t.width&&t.x<o.x+o.width&&o.y<t.y+t.height&&t.y<o.y+o.height,d=(o,{width:t,height:n},r,a=[])=>{const e=r.head+8,s=r.foot-8-n,h=Math.max(e,s>=e?s:r.to-8-n),m=Math.round(Math.max(e,Math.min(o.y-n/2,h))),p=[o.x-t/2,o.x-16,o.x+16-t].map(x=>Math.round(Math.max(8,Math.min(x,r.width-8-t))));return{x:p.find(x=>!a.some(l=>u({x,y:m,width:t,height:n},l)))??p[0],y:m}};export{y as FAR,b as GAP,R as atFoot,P as roomOf,M as toolsForm,d as toolsPlace};
