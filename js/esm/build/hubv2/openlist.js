import{useEffect as c,useRef as l}from"react";import{forgetStructuresTab as f}from"./deeplink";/**
 * An old address of the hub's Structures tab, which was a list of the structures, opens with the workspace's own list of them.
 *
 * The page notes it on the tab's pane (central.php), which outlives what is drawn in it: core draws the tab a second time as
 * the page loads, and the list is open in that one too. Once the list was closed, or where there is no list to open, the note
 * goes, from the pane and from the address, so that nothing drawn or loaded later opens it again.
 *
 * @module     local_dimensions/hubv2/openlist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o='.tab-pane.active[data-openlist="1"]',u=e=>{const t=e?.closest(o);t&&(delete t.dataset.openlist,f())},m=(e,t,n)=>{const r=l(n);r.current=n;const s=l(!1);c(()=>{e.current?.closest(o)&&r.current()},[e]),c(()=>{s.current&&!t&&u(e.current),s.current=t},[e,t])},d=e=>{c(()=>u(e.current),[e])};export{m as useAskedList,d as useNoList};
