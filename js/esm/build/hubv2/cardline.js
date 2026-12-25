/**
 * What the second line of a competency's card holds: at rest its ID number and the marks of what it has, a rule and related
 * competencies; under a lens that speaks of it, the lens's words in their place; and its findings at the end while the checker
 * is open. Never the level's name, which the column's heading says once.
 *
 * The words come first and are cut where the card has no room; the marks and the findings are not. What is cut is whole in the
 * line's title and in the card's accessible name (keynav.nodeName).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o={rule:"fa-diagram-project",relations:"fa-share-nodes"},u=(e,r,i,n)=>{if(r&&r.line)return{icon:r.icon,words:r.line,title:r.full,marks:[],findings:n};const t=[];return e.ruletype&&t.push("rule"),i>0&&t.push("relations"),!e.idnumber&&t.length===0&&n<=0?null:{icon:"",words:e.idnumber,title:e.idnumber,marks:t,findings:n}};export{o as MARK_ICONS,u as cardLine};
