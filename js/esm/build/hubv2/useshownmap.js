import{useEffect as i,useRef as c}from"react";import{showPane as n}from"./scroller";/**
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
 */const p=(e,o,t)=>{e&&o&&t&&n(e)},s=(e,o,t)=>{e&&o&&!t&&n(e)},E=(e,o,t,l)=>{const u=c(o),r=c({low:t,keys:l});r.current={low:t,keys:l},i(()=>{const f=u.current!==o;u.current=o,f&&o!==null&&e.current&&r.current.low&&!r.current.keys()&&n(e.current)},[e,o])};export{p as showForKey,s as showForPress,E as useShownMap};
