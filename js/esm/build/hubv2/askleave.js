import{useRef as m}from"react";import{useQuestion as v}from"./usequestion";/**
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * What is waited for may have words of its own, as an import has, which goes on for minutes.
 *
 * Whether to stop waiting is asked only while there is something to wait for. Once the save was answered the question goes and a
 * yes to it counts no more, or the window would go with an answer nobody saw.
 *
 * @module     local_dimensions/hubv2/askleave
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=(e,n)=>{const{ask:a,drop:s,open:u,layer:i}=v(e),r=m(null);return{ask:async t=>{if(!t)return a({title:e.hubv2_form_unsaved_title,body:e.hubv2_form_unsaved,yes:e.hubv2_form_discard});const o=a({title:n?.title??e.hubv2_form_leave_title,body:n?.body??e.hubv2_form_leave,yes:e.hubv2_form_leave_button,no:e.hubv2_form_keepwaiting});return r.current=o,await o&&r.current===o},answered:async()=>{const t=r.current;return r.current=null,!t||!u()?!1:(s(),await t,!0)},layer:i}};export{d as useAskToLeave};
