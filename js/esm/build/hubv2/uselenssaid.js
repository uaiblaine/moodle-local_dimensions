import{useEffect as d,useRef as c}from"react";import{legendSaid as a}from"./legendview";/**
 * Says a lens once it is on, whatever turned it on: the menu, the palette, the framework's summary.
 *
 * Once for each lens, or measure of the usage one, and never for the lens the page opened with. While the answer is on its way
 * nothing is said, and an answer read again later is not news.
 *
 * @module     local_dimensions/hubv2/uselenssaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=(e,r)=>e==="usage"?`${e} ${r}`:e,p=(e,r,u,t,o)=>{const s=f(r,u),n=c(s),i=c(o);i.current=o,d(()=>{s===n.current||t&&t.status!=="ready"||(n.current=s,i.current(a(e,r,t)))},[e,s,r,t])};export{p as useLensSaid};
