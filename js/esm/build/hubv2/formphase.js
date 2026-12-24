/**
 * What a window that holds one of core's forms may do at each moment, as core_form/modalform would do it, and the
 * question it adds: whether closing would lose what somebody changed.
 *
 * Pure: Jest pins it without a DOM. formhost.ts drives core's form with it, FormWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/formphase
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=8e3,n={loading:{drawn:"ready"},ready:{submit:"saving",nosubmit:"redrawing"},saving:{refused:"ready",failed:"ready",waited:"unanswered"},unanswered:{refused:"ready",failed:"ready"},redrawing:{drawn:"ready",failed:"ready"}},d=(e,a)=>n[e][a]??e,i=(e,a)=>n[e][a]!==void 0,t=(e,a,r)=>e==="saving"||a?"stay":e==="unanswered"?"askunanswered":r?"ask":"close";export{s as PATIENCE,t as closing,d as nextPhase,i as takes};
