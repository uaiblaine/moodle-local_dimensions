/**
 * Where the copy that follows the pointer stands while a row is dragged.
 *
 * It keeps off the pointer, on the side the text runs to, so the row under it stays readable; near an edge of the window it
 * turns to the other side, or above.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/hubv2/ghostplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=14,s=10,m=(t,n,e,o,u)=>{const r=[t+n,t-n-e];return(u?r.reverse():r).find(b=>b>=0&&b+e<=o)??Math.max(0,Math.min(r[0],o-e))},S=(t,n,e,o)=>({left:m(t.x,14,n.width,e.width,o),top:m(t.y,10,n.height,e.height,!1)});export{s as GHOST_BELOW,h as GHOST_BESIDE,S as ghostPlace};
