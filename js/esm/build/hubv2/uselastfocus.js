import{useEffect as c,useState as i}from"react";import{CARD_NODE as l}from"./usefingers";/**
 * Which card of the map had the focus last, once it has gone elsewhere too. A dialogue, the commands or the list of the keys give
 * it back to the element that had it as they opened: had a large map let go of that meanwhile, the selected card would have it, and
 * the next key would act on another competency.
 *
 * It is the one the focus is on still while the Tab stop waits for another card to be made: a key held meanwhile is heard there.
 *
 * @module     local_dimensions/hubv2/uselastfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E=e=>{const[o,r]=i(null);return c(()=>{const t=e.current,n=({target:u})=>{const s=u.closest(l)?.dataset.id;s!==void 0&&r(s)};return t?.addEventListener("focusin",n),()=>t?.removeEventListener("focusin",n)},[e]),o};export{E as useLastFocus};
