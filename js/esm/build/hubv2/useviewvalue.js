import{useEffect as a,useState as n}from"react";/**
 * What a part of the workspace has to know of the map's view, told again only when that changes: the view itself changes at every
 * frame of a pan, and whoever took it whole would be drawn at each.
 *
 * @module     local_dimensions/hubv2/useviewvalue
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=(t,l,e)=>{const[o,i]=n(()=>({of:e,value:e(t())}));return a(()=>{const r=V=>{const p=e(V);i(u=>u.of===e&&u.value===p?u:{of:e,value:p})};return r(t()),l(r)},[t,l,e]),o.of===e?o.value:e(t())};export{s as useViewValue};
