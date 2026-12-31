/**
 * Where the page behind a dialogue stands, kept from a phone's keyboard: Safari moves the page for the field that was pressed,
 * though that is in a layer fixed to the window, and leaves it there once the keyboard is gone. The row a form was opened from was
 * then under the bar, or out of sight.
 *
 * What a person scrolls stays scrolled: a wheel, a finger that moves or a key is theirs. So does what moved the page before
 * anything was typed in, which no keyboard did.
 *
 * @module     local_dimensions/hubv2/pagekept
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v='input, textarea, select, [contenteditable="true"]',l=new Set(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "]),w=()=>{const[s,d]=[window.scrollX,window.scrollY];let[t,n,r]=[!1,!1,!1];const c=()=>{t=!1},o=()=>{t=!0},i=e=>{t=t||l.has(e.key)&&!(e.target instanceof Element&&e.target.matches(v))},a=e=>{n=n||e.target instanceof Element&&e.target.matches(v)},u=()=>{r=r||t||!n};return document.addEventListener("pointerdown",c,!0),document.addEventListener("touchmove",o,{capture:!0,passive:!0}),document.addEventListener("wheel",o,{capture:!0,passive:!0}),document.addEventListener("keydown",i,!0),document.addEventListener("focusin",a),window.addEventListener("scroll",u,{passive:!0}),()=>{document.removeEventListener("pointerdown",c,!0),document.removeEventListener("touchmove",o,!0),document.removeEventListener("wheel",o,!0),document.removeEventListener("keydown",i,!0),document.removeEventListener("focusin",a),window.removeEventListener("scroll",u),!r&&n&&(window.scrollX!==s||window.scrollY!==d)&&window.scrollTo({left:s,top:d,behavior:"instant"})}};export{w as keepPage};
