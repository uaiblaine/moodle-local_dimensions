import{actionState as s,specOf as u}from"./commands";import{drawnPane as m}from"./focusreturn";/**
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
 */const d=["edit","addchild"],A=["links","rule"],b=["fwedit","addtop"],O=(e,o,n,t)=>m(o&&o.id===n&&t[o.pane]?o.pane:e,t),f=(e,o,n,t)=>e?o?b:t==="outline"?["addtop"]:[]:o?n?[...d,...A]:d:[],w=(e,o,n)=>o.node===null&&o.empty?n==="map"?"addtop":null:e[0].spec.id,T=({hovered:e,touch:o,open:n,selected:t})=>!t&&(e&&!o||n===!0),P=(e,o)=>{if((e.picked??0)>0||e.several)return null;const n=o.selected&&o.home===o.pane,t=n||T(o),r=o.room??"all",p=n&&r==="all"&&(o.pane==="map"||e.layout==="outline"),a=e.node===null,c=f(a,t,p&&!e.stacked,o.pane),i=(r==="two"&&!a?c.slice(0,1):c).map(l=>({spec:u(l),state:s(l,e)})).filter(l=>l.state!=="hidden");return i.length===0?null:r==="more"||r==="two"&&a?{actions:i.filter(l=>l.spec.id==="addtop"),primary:null,replaces:t}:{actions:i,primary:p?w(i,e,o.pane):null,replaces:t}};export{P as itemTools,O as toolbarHome};
