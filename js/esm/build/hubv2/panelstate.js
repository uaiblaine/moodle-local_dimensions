/**
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker or a lens's list, and what is selected is then not described. A name pressed
 * in the list leaves a trail: the panel describes that competency, with the way back to the list. What the person selects
 * anywhere else ends both.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a trail, a move in progress. It is
 * hidden again after, and nothing of it is saved.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n={filling:null,trail:null},a=(e,l)=>l?e.filling==="list"?{filling:null,trail:e.trail}:e:n,p=e=>e.filling==="checker"?e:n,s=({stacked:e,hidden:l,moving:t,filling:o,trail:r})=>e||!l||t||o!==null||r!==null,u=e=>s(e)&&e.filling===null;let i=null;const g=()=>i??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1},c=e=>{i=e},x=(e,l)=>e.includes(l)?e.filter(t=>t!==l):[...e,l];export{n as PLAIN,a as afterSelection,c as keepView,g as keptView,s as panelDrawn,u as showsSelection,x as toggleFold,p as withoutList};
