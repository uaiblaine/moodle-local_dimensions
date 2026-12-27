import{useEffect as s,useRef as c,useSyncExternalStore as u}from"react";import{tellOnceFree as m}from"./untold";/**
 * The imports whose window was closed while they went on.
 *
 * An import is one request, which ends with the page or with the server's answer, whatever the person looks at meanwhile: the tab
 * may be drawn again over another structure, so this is the page's and not a workspace's.
 *
 * What it made is told by the workspace that is on the page as it ends, which knows what it shows, and by the page when none is.
 *
 * Core never settles some requests. One is taken for lost after OUT_FOR, and said to be: its line would stay up for good.
 *
 * @module     local_dimensions/hubv2/importing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=6e5;let i=0;const n=new Set,d=e=>{i+=e,n.forEach(t=>t())},b=e=>{let t=!1,o=0;const r=()=>{t||(t=!0,window.clearTimeout(o),d(-1))};return o=window.setTimeout(()=>{r(),e()},p),d(1),r},a=e=>(n.add(e),()=>{n.delete(e)}),x=()=>u(a,()=>i>0),l=new Set,w=(e,t)=>m(()=>{const o=[...l].filter(({here:r})=>r()).pop();o?o.tell(e):t()}),I=e=>{const t=c(e);t.current=e,s(()=>{const o={here:()=>t.current.here(),tell:r=>t.current.tell(r)};return l.add(o),()=>{l.delete(o)}},[])};export{p as OUT_FOR,b as leaveImport,w as tellImported,I as useImported,x as useImporting};
