import{useEffect as a,useRef as c}from"react";import{stayedPut as l}from"../hubv2/focusreturn";import{useHeldFocus as m}from"../hubv2/heldfocus";/**
 * Where the focus goes when what had it in the workspace is gone: a button that went with its own press, the message as it was
 * closed, the panel's part of a competency once the template is described. Left alone it would be on the page's body, where no key
 * is heard.
 *
 * Each region of the workspace has a place of its own for it. Which one it was in is noted while it is there: out of the page
 * nothing is around it. The rows of the two lists look after themselves before this does (usestop.ts), and so does the middle.
 *
 * @module     local_dimensions/plans/usefocushome
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d='[data-region="move-toast"], [data-region="panel"], [data-region="peek"], [data-region="template"], [data-region="plans-list"]',H=({place:u,onRegion:i,alone:e,words:o})=>{const t=c(""),r=m(()=>(u(t.current),null)),n=c(e);return a(()=>{e&&!n.current&&l(null,document.activeElement)&&o.current?.focus(),n.current=e},[e,o]),{...r,onFocus:s=>{t.current=s.target.closest(d)?.dataset.region??"",i(t.current),r.onFocus(s)}}};export{H as useFocusHome};
