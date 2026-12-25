import{useLayoutEffect as c,useRef as l}from"react";/**
 * Keeps the focus in a part of the workspace whose controls go as it is drawn again: a button that leaves with its own
 * press, a row that a new list replaces. The browser gives their focus to the page's body, where no key of the part is
 * heard, a dialogue's Escape among them.
 *
 * One rule, asked after every draw: a focus that was in the part and is on the body now goes back in, to the control that
 * had it when it is still there, and else where the caller says.
 *
 * React says nothing of a focus that its own draw takes away, so what `onFocus` noted last is what had it. A part of the
 * page also hands `onBlur` over, which forgets a focus the person took elsewhere.
 *
 * A dialogue does not, since nothing outside it is theirs to go to, but there the person can still leave a control for the
 * body: a phone's "Done" closes the keyboard, and WebKit gives a pressed button no focus and takes it from the field that
 * had it. So a dialogue gives a pressed control the focus itself, as the other browsers do, and a text field that was let
 * go of never has it back by a draw, which would open the keyboard over what was pressed.
 *
 * @module     local_dimensions/hubv2/heldfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r="button, a[href]",s="input, textarea",o=()=>document.activeElement===null||document.activeElement===document.body,u=n=>{const t=l(null);return c(()=>{const e=t.current;if(!(!e||!o())){if(e.isConnected&&!e.matches(s)){e.focus({preventScroll:!0});return}t.current=null,n(e)?.focus({preventScroll:e.isConnected})}}),t},d=n=>{const t=u(n);return{onFocus:e=>{t.current=e.target},onBlur:e=>{document.activeElement!==e.target&&(t.current=null)}}},i=n=>{const t=u(n);return{onFocus:e=>{t.current=e.target},onClickCapture:e=>{o()&&e.target.closest(r)?.focus({preventScroll:!0})}}};export{i as useHeldDialogue,d as useHeldFocus};
