import{actionState as c,specOf as d}from"./commands";import{drawnPane as m}from"./focusreturn";/**
 * What an item's own toolbar holds, and in which pane the selected item's is pinned (Toolbar.tsx draws it).
 *
 * Hovering a card or a row offers its first two actions and "More", the item's menu; on the selected item they
 * stay, and where there is width (a card, or a row when the tree has the whole workspace) two more join them and
 * the first takes its word. How much of that a row has room for beside its name is decided for each row
 * (outlinewidth.rowTools). Every action passes through the registry's decision (commands.actionState), so the
 * toolbar offers nothing the menu refuses, a reader none of it, and none is drawn during a move or while the bulk
 * dock acts.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/itemtools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=["edit","addchild"],u=["links","rule"],s=["fwedit","addtop"],T=(e,o,n,t)=>m(o&&o.id===n&&t[o.pane]?o.pane:e,t),f=(e,o,n,t)=>e?o?s:t==="outline"?["addtop"]:[]:o?n?[...p,...u]:p:[],A=(e,o,n)=>o.node===null&&o.empty?n==="map"?"addtop":null:e[0].spec.id,w=(e,o)=>{if((e.picked??0)>0)return null;const n=o.selected&&o.home===o.pane,t=n||o.hovered&&!o.selected,i=o.room??"all",a=n&&i==="all"&&(o.pane==="map"||e.layout==="outline"),r=f(e.node===null,t,a,o.pane).map(l=>({spec:d(l),state:c(l,e)})).filter(l=>l.state!=="hidden");return r.length===0?null:i==="more"?{actions:r.filter(l=>l.spec.id==="addtop"),primary:null,replaces:t}:{actions:r,primary:a?A(r,e,o.pane):null,replaces:t}};export{w as itemTools,T as toolbarHome};
