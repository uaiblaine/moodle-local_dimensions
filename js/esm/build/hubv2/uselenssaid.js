import{useEffect as f,useRef as u}from"react";import{legendSaid as d}from"./legendview";/**
 * Says a lens once it is on, whatever turned it on: the menu, the palette, the framework's summary.
 *
 * Once for each lens, or measure of the usage one, and never for the lens the page opened with. While the answer is on its way
 * nothing is said, and an answer read again later is not news.
 *
 * @module     local_dimensions/hubv2/uselenssaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=(e,r)=>e==="usage"?`${e} ${r}`:e,L=(e,r,a,s,n,i=!1)=>{const t=g(r,a),o=u(t),c=u(n);c.current=n,f(()=>{if(i){o.current=t;return}t===o.current||s&&s.status!=="ready"||(o.current=t,c.current(d(e,r,s)))},[e,t,r,s,i])};export{L as useLensSaid};
