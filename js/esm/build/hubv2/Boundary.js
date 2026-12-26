import{Component as a,createRef as n}from"react";import{load as s,notifyError as l}from"./amd";import{jsx as o,jsxs as d}from"react/jsx-runtime";/**
 * What the workspace is drawn in before it is there, and when it cannot be.
 *
 * Frame has the workspace's edge, its bar's room and its height, so nothing moves as the bar arrives; the page draws the same
 * one until the script runs (templates/central/structure.mustache). Boundary takes an error of the drawing, at any time: React
 * would leave an empty box, with the page's own context line covered and no way out. It marks the tab, and the page's script
 * then brings that line back, with "Refresh" and the way to the hub's other view.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=({busy:r=!1,children:e})=>d("div",{className:"local-dimensions-hubv2-layout local-dimensions-hubv2-frame","aria-busy":r?!0:void 0,children:[o("div",{className:"local-dimensions-hubv2-framebar"}),e]});class p extends a{state={broken:!1};place=n();static getDerivedStateFromError(){return{broken:!0}}componentDidCatch(){const e=this.place.current?.closest('[data-region="structure"]');e&&(e.dataset.stalled="1",s("local_dimensions/central/context").then(t=>t.follow()).catch(l))}render(){return o("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?o(i,{children:o("p",{className:"local-dimensions-hubv2-broken",role:"alert",children:this.props.words})}):this.props.children})}}export{p as Boundary,i as Frame};
