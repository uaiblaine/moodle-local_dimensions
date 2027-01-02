import{FLOATS_PROPERTY as m,useFloats as p}from"../hubv2/usefloats";import{useSiteBar as u}from"../hubv2/useview";/**
 * What the stylesheet is told of the workspace: what it is, by its classes, and the sizes that only the script knows.
 *
 * @module     local_dimensions/plans/uselook
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o={list:"--local-dimensions-hubv2-outline-width",panel:"--local-dimensions-hubv2-panel-width",message:"--local-dimensions-hubv2-messagefoot",foot:"--local-dimensions-hubv2-coverroom",sitebar:"--local-dimensions-hubv2-sitebar"},b=({stacked:e,expanded:n,turned:s,whole:l})=>["local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans",e?"local-dimensions-hubv2-stacked":"",n?"local-dimensions-hubv2-expanded":"",s?"local-dimensions-plans-turned":"",l?"local-dimensions-plans-whole":""].filter(t=>t!=="").join(" "),x=e=>{const{root:n,width:s,rtl:l,stacked:t,expanded:r,panes:a,footroom:i}=e,d=u(t,r,s),c=p(n,t,s,l);return{className:b(e),style:{[o.list]:`${a.outline.width}px`,[o.panel]:`${a.panel.width}px`,[o.message]:`calc(0.5rem + ${i}px)`,[o.foot]:`${i}px`,[o.sitebar]:`${d}px`,[m]:`${c}px`}}};export{x as useLook};
