import{useSyncExternalStore as d}from"react";/**
 * The imports whose window was closed while they went on.
 *
 * An import is one request, which ends with the page or with the server's answer, whatever the person looks at meanwhile: the tab
 * may be drawn again over another structure, so this is the page's and not a workspace's.
 *
 * Core never settles some requests. One is taken for lost after OUT_FOR, and said to be: its line would stay up for good.
 *
 * @module     local_dimensions/hubv2/importing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=6e5;let s=0;const t=new Set,i=o=>{s+=o,t.forEach(e=>e())},v=o=>{let e=!1,r=0;const n=()=>{e||(e=!0,window.clearTimeout(r),i(-1))};return r=window.setTimeout(()=>{n(),o()},c),i(1),n},u=o=>(t.add(o),()=>{t.delete(o)}),m=()=>d(u,()=>s>0);export{c as OUT_FOR,v as leaveImport,m as useImporting};
