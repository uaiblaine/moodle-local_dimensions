import{useEffect as m,useRef as c}from"react";import{showPane as u}from"./scroller";/**
 * Brings the page to the map in a low window, once somebody has pressed for it: the view of the map, or another arrangement.
 *
 * What stands over the workspace takes all of such a window, a phone's that lies down, and a finger on the map moves the map and
 * not the page: who asked for the map would have a strip of it, and hardly anything beside it to scroll the page by. Not as the
 * page opens, which nobody asked for, and not for a key, whose button would leave the window with the focus on it: the page goes to
 * the map then as the focus does.
 *
 * @module     local_dimensions/hubv2/useshownmap
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=(t,e,r)=>{t&&e&&r&&u(t)},a=(t,e,r,n)=>{const l=c(e),o=c({low:r,keys:n});o.current={low:r,keys:n},m(()=>{const f=l.current!==e;l.current=e,f&&e!==null&&t.current&&o.current.low&&!o.current.keys()&&u(t.current)},[t,e])};export{b as showForKey,a as useShownMap};
