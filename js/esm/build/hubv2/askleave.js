import{useQuestion as _}from"./usequestion";/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=e=>{const{ask:o,layer:t}=_(e);return{ask:r=>o(r?{title:e.hubv2_form_leave_title,body:e.hubv2_form_leave,yes:e.hubv2_form_leave_button,no:e.hubv2_form_keepwaiting}:{title:e.hubv2_form_unsaved_title,body:e.hubv2_form_unsaved,yes:e.hubv2_form_discard}),layer:t}};export{s as useAskToLeave};
