import{useEffect as n}from"react";import{load as r,notifyError as l}from"./amd";import{dropLink as a}from"./linkgone";/**
 * The competency the page's address names and that is not here, told by whichever of the two the page draws: the workspace over a
 * structure, or the hub with none (linkgone.ts says that it is told once, and that the pane and the address forget it).
 *
 * @module     local_dimensions/hubv2/uselinkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=e=>{r("local_dimensions/central/toast").then(t=>t.add(e.hubv2_reveal_gone,{type:"warning"})).catch(l)},f=(e,t,o)=>{n(()=>{t&&a(e.current?.closest("[data-tab-content]")??null)&&i(o)},[e,t,o])};export{i as tellGone,f as useLinkGone};
