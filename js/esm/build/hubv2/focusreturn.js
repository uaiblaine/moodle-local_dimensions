import{isTextField as r}from"./gestures";/**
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
 */const u=[["toast",'[data-region="move-toast"]'],["tree",".local-dimensions-hubv2-tree"],["map",".local-dimensions-hubv2-canvas"]],s='[data-region="link-capsule"], [data-region="sim-capsule"]',a=`[data-region="line-list"], [data-region="made-list"], ${s}, [data-region="link-search"], [data-region="sim-list"]`,m=(n,e)=>n&&e[n]?n:e.outline?"outline":e.map?"map":null,c=(n,e,l)=>{const t=m(n.kind==="item"?n.pane:e,l);return t?{kind:"item",pane:t}:{kind:"none"}},i=(n,e)=>{if(n===null||n===document.body)return"nothing";if(r(n))return"field";if(n.closest(a)!==null)return"list";const l=e?.contains(n)?u.find(([,t])=>n.closest(t)!==null):void 0;return l?l[0]:"elsewhere"},x=(n,e)=>!["field","list","elsewhere"].includes(i(n,e)),d=(n,e)=>e===n||e===null||e===document.body||n?.isConnected===!1,o=n=>n?.value??"",E=n=>({had:n,text:o(n)}),f=({had:n,text:e},l)=>l!==null&&l===n&&o(l)===e,k=({had:n,sheet:e},l,t=null)=>e===null?d(n,l)||t!==null&&t.from===n&&t.to===l:l===null||l===document.body||e.contains(l);export{s as CAPSULE,E as askedFrom,m as drawnPane,i as focusPlace,c as focusReturn,k as mayLand,x as mayTakeFocus,d as stayedPut,f as stillAt};
