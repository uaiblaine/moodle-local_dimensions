import{isTextField as t}from"./gestures";/**
 * Where the focus goes when one of the workspace's layers closes (a node's menu, the palette, "Move to"),
 * so it never falls to the page's body.
 *
 * A layer opened on an item (a row or a node, by a key, a right click or its toolbar) gives the focus back
 * to that item, in its pane, which owns the Tab stop: the toolbar is out of the Tab order and may be gone by
 * then. A layer opened by another layer that has since closed (the palette or a menu running "Move to") gives
 * it to the selected item of the pane that last had the focus, or of the pane still drawn.
 *
 * What comes with an answer (a move that ended) takes the focus only where it left it: a person who went on to the search or
 * the panel meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/focusreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=[["toast",'[data-region="move-toast"]'],["tree",".local-dimensions-hubv2-tree"],["map",".local-dimensions-hubv2-canvas"]],r='[data-region="line-list"]',i=(e,n)=>e&&n[e]?e:n.outline?"outline":n.map?"map":null,m=(e,n,l)=>{const o=i(e.kind==="item"?e.pane:n,l);return o?{kind:"item",pane:o}:{kind:"none"}},s=(e,n)=>{if(e===null||e===document.body)return"nothing";if(t(e))return"field";if(e.closest(r)!==null)return"list";const l=n?.contains(e)?u.find(([,o])=>e.closest(o)!==null):void 0;return l?l[0]:"elsewhere"},c=(e,n)=>!["field","list","elsewhere"].includes(s(e,n)),d=(e,n)=>n===e||n===null||n===document.body||e?.isConnected===!1;export{i as drawnPane,s as focusPlace,m as focusReturn,c as mayTakeFocus,d as stayedPut};
