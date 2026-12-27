import{useEffect as V,useState as n}from"react";/**
 * What a part of the workspace has to know of the map's view, told again only when that changes: the view itself changes at every
 * frame of a pan, and whoever took it whole would be drawn at each.
 *
 * @module     local_dimensions/hubv2/useviewvalue
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=(e,o,t)=>{const[i,p]=n(()=>t(e()));return V(()=>{const r=u=>p(()=>t(u));return r(e()),o(r)},[e,o,t]),i};export{s as useViewValue};
