import{useMemo as w,useRef as f}from"react";import{load as y,notifyError as m}from"../hubv2/amd";import{stayedPut as b}from"../hubv2/focusreturn";import{PATIENCE as T}from"../hubv2/formphase";/**
 * Opens the windows of the page's script (amd/src/central/plans_windows.js), for the Learning plans tab.
 *
 * Each is asked for once: until it is there, or ended, the same press opens no second one, as a double click would. What does not
 * open, and what the server refuses in one, is told. What a window changed comes by an event (usechanges.ts), since it may outlive
 * whoever asked for it.
 *
 * Some windows need what is known of a template that was read alone, as its own context. It is read then, and the window opens for
 * whoever still is where they asked: a person who went on is not called back.
 *
 * @module     local_dimensions/plans/usewindows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const W=o=>{const t=new Map;let s=0;const a=e=>b(e,document.activeElement);return{waits:a,open:async(e,i)=>{const n=performance.now();if(n-(t.get(e)??-1/0)<T)return null;t.set(e,n);try{return await i(await y("local_dimensions/central/plans_windows"))}catch(l){return m(l),null}finally{t.get(e)===n&&t.delete(e)}},withTemplate:(e,i)=>{const{plans:n,notice:l,labels:p}=o(),{detail:d}=n.now(),u=++s;if(d.detail?.template.id===e){i(d.detail);return}const c=document.activeElement;n.readTemplate(e,!0).then(r=>(u!==s||!a(c)||(r.kind==="read"?i(r.detail):r.kind==="lost"&&l.tell({text:p.hubplans_templatefailed,failed:!0})),null)).catch(m)}}},v=o=>{const t=f(o);return t.current=o,w(()=>W(()=>t.current),[])};export{v as useWindows};
