import{notifyError as f}from"../hubv2/amd";/**
 * A template that was just made, by the form or as a copy: it is the open one, in sight and with the focus, for whoever still
 * waits for it where they asked. Somebody who chose something else meanwhile is told, with a way to it, and loses nothing.
 *
 * @module     local_dimensions/plans/arrival
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=async({plans:t,list:e},o)=>{t.select(o);const s=t.token();await t.arrive(o,s,t.now().list.rows.some(i=>i.id===o)),await t.listed(),t.now().serial===s&&e.bring(o,t.askedAt(s))},v=async(t,{id:e,token:o,filtered:s,words:i})=>{const{labels:c,plans:r,notice:m,list:n}=t,p=r.askedAt(o),{chosen:b,outcome:a}=await r.arrive(e,o,s),l=()=>b&&r.now().serial===o,d=()=>{u(t,e).catch(f)},w=()=>n.focus(e);a.kind==="read"&&m.tell({text:i(a.detail.template.shortname),back:w,...l()?{}:{way:{word:c.hubplans_showit,go:d}}}),await r.listed(),a.kind!=="gone"&&l()&&n.bring(e,p)};export{v as takeMade};
