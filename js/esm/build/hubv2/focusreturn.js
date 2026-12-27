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
 */const u=[["toast",'[data-region="move-toast"]'],["tree",".local-dimensions-hubv2-tree"],["map",".local-dimensions-hubv2-canvas"]],r=(n,e)=>n&&e[n]?n:e.outline?"outline":e.map?"map":null,i=(n,e,l)=>{const o=r(n.kind==="item"?n.pane:e,l);return o?{kind:"item",pane:o}:{kind:"none"}},a=(n,e)=>{if(n===null||n===document.body)return"nothing";if(t(n))return"field";const l=e?.contains(n)?u.find(([,o])=>n.closest(o)!==null):void 0;return l?l[0]:"elsewhere"},d=(n,e)=>!["field","elsewhere"].includes(a(n,e)),s=(n,e)=>e===n||e===null||e===document.body||n?.isConnected===!1,p=({had:n,sheet:e},l)=>e===null?s(n,l):l===null||l===document.body||e.contains(l);export{r as drawnPane,a as focusPlace,i as focusReturn,p as mayLand,d as mayTakeFocus,s as stayedPut};
