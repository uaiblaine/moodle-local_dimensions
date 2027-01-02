import{useEffect as f,useRef as h}from"react";import{notifyError as s}from"../hubv2/amd";import{fill as v}from"../hubv2/strings";import{takeMade as C}from"./arrival";/**
 * Hears what the windows of the page's script changed, and reads it again.
 *
 * A window outlives the workspace that opened it, so none is given anything of this one: each ends by an event of the document,
 * which whatever workspace is there by then hears. Reading again draws no pane, so an open form, menu or question is safe, and
 * nothing waits for it to close.
 *
 * @module     local_dimensions/plans/usechanges
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c="local_dimensions:plans-changed",g=(r,{what:o,templateid:e,created:n,token:i})=>{const{labels:p,plans:t,notice:m,list:d,competencies:l}=r,a=t.now().detail.id;switch(m.end(),o){case"saved":if(n){C(r,{id:e,token:i??-1,filtered:!1,words:u=>v(p.hubplans_created,u)}).catch(s);return}t.readList(),e===a&&t.readTemplate(a).catch(s);return;case"deleted":d.rescue(),t.remove(e);return;case"imported":t.refresh();return;case"competencies":case"competency":l.rescue(),t.readTemplate(e).catch(s);return;case"people":t.readTemplate(e).catch(s)}},L=r=>{const o=h(r);o.current=r,f(()=>{const e=n=>g(o.current,n.detail);return document.addEventListener(c,e),()=>document.removeEventListener(c,e)},[])};export{c as PLANS_CHANGED,L as useChanges};
