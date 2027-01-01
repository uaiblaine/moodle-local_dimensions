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
 */const o=({idnumber:e},r,i)=>(i?[e,r]:[r]).filter(t=>t!=="").join(" \xB7 "),s={rule:"fa-diagram-project",relations:"fa-share-nodes"},u=(e,r,i,t)=>{if(r&&r.line)return{icon:r.icon,words:r.line,title:r.full,marks:[],findings:t};const n=[];return e.ruletype&&n.push("rule"),i>0&&n.push("relations"),!e.idnumber&&n.length===0&&t<=0?null:{icon:"",words:e.idnumber,title:e.idnumber,marks:n,findings:t}};export{s as MARK_ICONS,u as cardLine,o as networkLine};
