/**
 * Whether the panel is drawn, and what of it stays while the page does: which of its sections and lists are open, and
 * whether a lens shows it although it is hidden.
 *
 * A hidden panel shows itself for as long as something lives only there: the checker, a move in progress, and, for the
 * visit, a lens, whose legend, measure and failure are in it. A lens counts whether it is chosen now or was on when the
 * page opened. Hiding the panel again ends that, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=({stacked:e,hidden:t,checker:n,moving:l,lensvisit:i})=>e||!t||n||l||i,p=e=>s(e)&&!e.checker;let o=null;const r=e=>o??{lensvisit:e!=="none",folds:[],list:null},a=e=>{o=e},c=(e,t)=>e.includes(t)?e.filter(n=>n!==t):[...e,t];export{a as keepView,r as keptView,s as panelDrawn,p as showsSelection,c as toggleFold};
