/**
 * Escaping for the few strings the canvas hands to an HTML sink of core's (a dialogue's title or
 * question), the way back for the names core's own services answer escaped, and the check an admin colour passes before it
 * reaches a style.
 *
 * @module     local_dimensions/hubv2/html
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),a=e=>{const t=document.createElement("textarea");return t.innerHTML=e,t.value},n=e=>/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e);export{r as escapeHtml,n as isHexColour,a as plainText};
