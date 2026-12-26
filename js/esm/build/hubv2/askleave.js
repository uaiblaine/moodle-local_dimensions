import{load as _}from"./amd";/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=async(o,t)=>{const r=await _("local_dimensions/central/question"),e=t?[o.hubv2_form_leave_title,o.hubv2_form_leave,o.hubv2_form_leave_button,o.hubv2_form_keepwaiting]:[o.hubv2_form_unsaved_title,o.hubv2_form_unsaved,o.hubv2_form_discard];return r.askSave(e[0],`<p>${e[1]}</p>`,e[2],e[3])};export{a as askToLeave};
