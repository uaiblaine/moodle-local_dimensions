import{useEffect as m,useState as s}from"react";import{atFoot as n}from"./lineform";/**
 * Whether the toolbar of a relation's line stands at the map's foot (lineform.atFoot()), told only as that changes: the map's zoom
 * is told at every step of the wheel.
 *
 * @module     local_dimensions/hubv2/useatfoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=(o,t,e)=>{const[p,i]=s(!1);return m(()=>{const r=f=>i(n(f.zoom,o));return r(t()),e(r)},[o,t,e]),p};export{w as useAtFoot};
