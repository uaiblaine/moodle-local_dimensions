import{useCallback as u,useEffect as s,useRef as o,useState as a}from"react";/**
 * What the workspace says to assistive technology, through its one live region.
 *
 * A live region is read when its text changes: the same words twice, as when the same field is set again on the same competencies,
 * would be heard once. They are taken away first then, and come back in the next frame.
 *
 * @module     local_dimensions/hubv2/useannouncer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=()=>{const[c,r]=a(""),e=o(""),t=o(0),i=u(n=>{if(window.cancelAnimationFrame(t.current),n!==""&&n===e.current){r(""),t.current=window.requestAnimationFrame(()=>r(n));return}e.current=n,r(n)},[]);return s(()=>()=>window.cancelAnimationFrame(t.current),[]),{words:c,announce:i}};export{w as useAnnouncer};
