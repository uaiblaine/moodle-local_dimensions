import{actionState as p,specOf as c}from"./commands";import{drawnPane as d}from"./focusreturn";/**
 * What an item's own toolbar holds, and in which pane the selected item's is pinned (Toolbar.tsx draws it).
 *
 * Hovering a card or a row offers its first two actions and "More", the item's menu; on the selected item they
 * stay, and where there is width (a card, or a row when the tree has the whole workspace) two more join them and
 * the first takes its word. Every action passes through the registry's decision (commands.actionState), so the
 * toolbar offers nothing the menu refuses, a reader none of it, and none is drawn during a move or while the bulk
 * dock acts.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/itemtools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=["edit","addchild"],u=["links","rule"],s=["fwedit","addtop"],y=(n,e,o,t)=>d(e&&e.id===o&&t[e.pane]?e.pane:n,t),m=(n,e,o,t)=>n?e?s:t==="outline"?["addtop"]:[]:e?o?[...a,...u]:a:[],A=(n,e,o)=>e.node===null&&e.empty?o==="map"?"addtop":null:n[0].spec.id,I=(n,e)=>{if((n.picked??0)>0)return null;const o=e.selected&&e.home===e.pane,t=o||e.hovered&&!e.selected,i=o&&(e.pane==="map"||n.layout==="outline"),r=m(n.node===null,t,i,e.pane).map(l=>({spec:c(l),state:p(l,n)})).filter(l=>l.state!=="hidden");return r.length===0?null:e.narrow?{actions:r.filter(l=>l.spec.id==="addtop"),primary:null,replaces:t}:{actions:r,primary:i?A(r,n,e.pane):null,replaces:t}};export{I as itemTools,y as toolbarHome};
