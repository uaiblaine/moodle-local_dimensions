/**
 * Where a key goes in a toolbar with one Tab stop (the APG toolbar): Left and Right to the next button, as the page is written
 * and round the ends, Home and End to the first and the last. Every other key is the button's or the page's.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/toolbarkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=(r,n,e,o)=>{if(r===0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return null;const t=o?"ArrowLeft":"ArrowRight",s=o?"ArrowRight":"ArrowLeft";return{[t]:(n+1)%r,[s]:(n-1+r)%r,Home:0,End:r-1}[e.key]??null};export{m as toolbarKey};
