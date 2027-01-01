import{actionState as d,specOf as m}from"./commands";import{drawnPane as u}from"./focusreturn";/**
 * What an item's own toolbar holds, and in which pane the selected item's is pinned (Toolbar.tsx draws it).
 *
 * Hovering a card or a row offers its first two actions and "More", the item's menu; on the selected item they
 * stay, and where there is width (a card, or a row when the tree has the whole workspace) two more join them and
 * the first takes its word. How much of that a row has room for beside its name is decided for each row
 * (outlinewidth.rowTools). On a narrow workspace a row has its first action and "More", the framework's the "+" it always has and
 * "More", and a card its first two, the first with its word. Every action passes through the registry's decision
 * (commands.actionState), so the toolbar offers nothing the menu refuses, a reader none of it, and none is drawn during a move,
 * while the bulk dock acts or while a press picks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/itemtools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=["edit","addchild"],b=["links","rule"],f=["fwedit","addtop"],O=(e,o,n,t)=>u(o&&o.id===n&&t[o.pane]?o.pane:e,t),A=(e,o,n,t)=>e?o?f:t==="outline"?["addtop"]:[]:o?n?[...s,...b]:s:[],T=(e,o,n)=>o.node===null&&o.empty?n==="map"?"addtop":null:e[0].spec.id,w=({hovered:e,touch:o,open:n,selected:t})=>!t&&(e&&!o||n===!0),P=(e,o)=>{if((e.picked??0)>0||e.several)return null;const n=o.selected&&o.home===o.pane,t=n||w(o),r=o.room??"all",c=n&&r==="all"&&(o.pane==="map"||e.layout==="outline"),a=e.node===null,p=A(a,t,c&&!e.stacked,o.pane),i=(r==="two"&&!a?p.slice(0,1):p).map(l=>({spec:m(l),state:d(l,e)})).filter(l=>l.state!=="hidden");return i.length===0?null:r==="more"||r==="two"&&a?{actions:i.filter(l=>l.spec.id==="addtop"),primary:null,replaces:t}:{actions:i,primary:c?T(i,e,o.pane):null,replaces:t}},h=(e,o)=>({...e,actions:e.actions.slice(0,o?1:2)});export{h as fewTools,P as itemTools,O as toolbarHome};
