/**
 * The canvas's deep link: the selected competency and the lens kept in the hub's address.
 *
 * The address is rewritten in place (history.replaceState: selecting never adds a history entry), and
 * only its competencyid (or lens) parameter changes; the path, the other parameters and the fragment that names
 * the hub's open tab stay. What the link reveals on the next visit is decided by the server, which
 * reveals it only when the competency belongs to the framework the map shows. The view and the place
 * are written by the page's script (amd/src/central/deeplink.js), in the same way.
 *
 * @module     local_dimensions/hubv2/deeplink
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o="competencyid",s=(t,e)=>{const r=new URL(t);return e!==null&&Number.isInteger(e)&&e>0?r.searchParams.set(o,String(e)):r.searchParams.delete(o),r.href},w=t=>{const e=s(window.location.href,t);e!==window.location.href&&window.history.replaceState(window.history.state,"",e)},l=()=>window.location.reload(),n="lens",i=(t,e)=>{const r=new URL(t);return e&&e!=="none"?r.searchParams.set(n,e):r.searchParams.delete(n),r.href},h=t=>{const e=i(window.location.href,t);e!==window.location.href&&window.history.replaceState(window.history.state,"",e)};const a="frameworks",c="structure",d=()=>{const t=new URL(window.location.href);t.searchParams.get("tab")===a&&(t.searchParams.set("tab",c),window.history.replaceState(window.history.state,"",t.href))};export{n as LENS_PARAM,o as PARAM,d as forgetStructuresTab,l as loadPageAgain,h as rememberLens,w as rememberSelection,s as withCompetency,i as withLens};
