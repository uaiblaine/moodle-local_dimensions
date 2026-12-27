import{useRef as i}from"react";import{useQuestion as m}from"./usequestion";/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * Whether to stop waiting is asked only while there is something to wait for. Once the save was answered the question goes and a
 * yes to it counts no more, or the window would go with an answer nobody saw.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=e=>{const{ask:n,drop:a,open:s,layer:u}=m(e),r=i(null);return{ask:async o=>{if(!o)return n({title:e.hubv2_form_unsaved_title,body:e.hubv2_form_unsaved,yes:e.hubv2_form_discard});const t=n({title:e.hubv2_form_leave_title,body:e.hubv2_form_leave,yes:e.hubv2_form_leave_button,no:e.hubv2_form_keepwaiting});return r.current=t,await t&&r.current===t},answered:async()=>{const o=r.current;return r.current=null,!o||!s()?!1:(a(),await o,!0)},layer:u}};export{f as useAskToLeave};
