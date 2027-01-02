import{useRef as u}from"react";import{notifyError as p}from"../hubv2/amd";import{fill as a}from"../hubv2/strings";import{useLinks as c}from"../hubv2/uselinks";import{NONE as f}from"./store";/**
 * The window "Link courses and activities" on the Learning plans tab: what its links need of this tab (hubv2/uselinks.ts).
 *
 * What is linked is the competency's and not the template's, so nothing here writes the template. Once something was written it is
 * read again all the same: the numbers of the rows, what is open under them and the panel all come from that. The first write
 * ends the offer to undo the last thing done, and what goes wrong after the window closed is told in the tab's message.
 *
 * @module     local_dimensions/plans/uselinkswindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w=({labels:o,plans:s,notice:t,courses:l})=>{const r=u(null),i=async()=>{const{id:e}=s.now().detail;l.forget(),e!==f&&await s.readTemplate(e).catch(p)};r.current={reread:i,gone:(e,m)=>{t.tell({text:a(o.hubplans_notin,m)}),i().catch(p)}};const n=c(o,{wrote:()=>t.end(),tell:({text:e})=>t.tell({text:e,failed:!0})},r);return{...n,show:e=>n.ask(e,!e.structurehidden,e.coursecount===0?"add":"linked")}};export{w as useLinksWindow};
