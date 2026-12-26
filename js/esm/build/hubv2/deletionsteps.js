import{isSameDeletion as a}from"./deletion";/**
 * Where a deletion is, from the press to the end.
 *
 * What it involves is checked as the window opens and once more on the press, since the number in the button is what the person
 * agrees to and nothing brings back what goes. When that is another by then nothing is deleted, and the window asks again. A moment
 * is left between that reading and core's own, and core decides of use, never of how many.
 *
 * Pure: Jest pins it without a DOM. usedeletion.ts drives it, DeletionQuestion.tsx draws it.
 *
 * @module     local_dimensions/hubv2/deletionsteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r={step:"checking",involved:null,changed:!1,words:""},o=e=>e==="deleting"||e==="unanswered",l=e=>e!=="deleting",d=(e,t)=>{const n=o(e.step);return n&&e.involved&&a(e.involved,t)?e:{step:t.candelete?"asks":"refused",involved:t,changed:n,words:""}},p=(e,t)=>{const{step:n}=e,s=n==="checking"||o(n);switch(t.type){case"checked":return s?d(e,t.involved):e;case"lost":return s?{...r,step:"unread"}:e;case"again":return n==="unread"?r:e;case"agreed":return n==="asks"?{...e,step:"deleting",changed:!1}:e;case"waited":return n==="deleting"?{...e,step:"unanswered"}:e;default:return s?{step:"refused",involved:t.involved,changed:!1,words:t.words}:e}};export{r as OPENING,o as isOut,l as mayLeave,p as nextDeletion};
