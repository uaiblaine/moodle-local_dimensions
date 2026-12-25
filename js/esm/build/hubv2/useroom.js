import{useLayoutEffect as c,useRef as u}from"react";/**
 * How tall something is that lies over the panes, told to whoever leaves it its room: the message about a move, the bulk dock.
 *
 * @module     local_dimensions/hubv2/useroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=(r,n)=>{const e=u(n);e.current=n,c(()=>{const t=r.current,o=()=>e.current?.(t?.offsetHeight??0);o();const s=typeof ResizeObserver>"u"?null:new ResizeObserver(o);return t&&s?.observe(t),()=>{s?.disconnect(),e.current?.(0)}},[r])};export{i as useRoom};
