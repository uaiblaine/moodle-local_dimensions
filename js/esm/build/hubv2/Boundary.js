import{Component as s,createRef as l}from"react";import{load as n,notifyError as i}from"./amd";import{jsx as e,jsxs as d}from"react/jsx-runtime";/**
 * What the workspace is drawn in before it is there, and when it cannot be.
 *
 * Frame has the workspace's edge, its bar's room and its height, so nothing moves as the bar arrives; the page draws the same
 * one until the script runs (templates/central/structure.mustache). Each has the same link in its bar, to core's own page of the
 * structures, and says the same while it waits: the way out is there from the first paint until the workspace is. The address
 * and the words are the page's, since the workspace's own words may be what never comes.
 *
 * Boundary takes an error of the drawing, at any time: React would leave an empty box, with the page's own context line covered.
 * It marks the tab, and the page's script then brings that line back, with "Refresh".
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=({wayout:o,busy:a=!1,place:r,children:t})=>d("div",{ref:r,className:"local-dimensions-hubv2-layout local-dimensions-hubv2-frame",children:[e("div",{className:"local-dimensions-hubv2-framebar",children:e("a",{className:"local-dimensions-hubv2-frameway",href:o.url,children:o.label})}),a?e("p",{className:"local-dimensions-hubv2-frameline",children:o.waiting}):null,t]});class u extends s{state={broken:!1};place=l();static getDerivedStateFromError(){return{broken:!0}}componentDidCatch(){const a=this.place.current?.closest('[data-region="structure"]');a&&(a.dataset.stalled="1",n("local_dimensions/central/context").then(r=>r.follow()).catch(i))}render(){return e("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?e(c,{wayout:this.props.wayout,children:e("p",{className:"local-dimensions-hubv2-broken",role:"alert",children:this.props.words})}):this.props.children})}}export{u as Boundary,c as Frame};
