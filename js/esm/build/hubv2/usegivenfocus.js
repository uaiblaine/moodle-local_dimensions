import{useCallback as u,useEffect as o,useState as c}from"react";/**
 * Which card of the map has the focus because a mode gave it as it began, and not because the person went there: why it cannot be
 * pressed is then told of nobody's doing. It is over once the focus is on another card, a press is refused, or the mode ends.
 *
 * @module     local_dimensions/hubv2/usegivenfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=e=>{const[t,n]=c(null);o(()=>{e&&n(null)},[e]);const s=u(l=>n(i=>i===l?i:null),[]);return{given:e?null:t,give:n,came:s}};export{v as useGivenFocus};
