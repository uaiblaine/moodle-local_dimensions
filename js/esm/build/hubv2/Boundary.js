import{Component as f,createRef as a,useEffect as b,useRef as l}from"react";import{load as s,notifyError as i}from"./amd";import{loadPageAgain as h}from"./deeplink";import c from"./Fallen";import{track as y}from"./pending";import u from"./Skeleton";import{TAB_REGION as v}from"./tabregion";import{jsx as n}from"react/jsx-runtime";/**
 * What takes the workspace's place when it cannot be drawn: the page's frame (Skeleton.tsx), whose bar has the way out, with what
 * happened and the button that has the workspace again.
 *
 * WordsLost stands for words that did not come: core keeps a string that failed for as long as the page lives, so the button loads
 * the page. Boundary takes an error of the drawing, at any time, where React would leave an empty box with the page's own context
 * line covered: its button draws the tab again. Both mark the tab, and the page's script then brings that line back at once, with
 * "Refresh"; without the mark it would come twenty seconds later, as a second message.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=(t,o=()=>{})=>{const e=t?.closest(v);e&&(e.dataset.stalled="1",s("local_dimensions/central/context").then(r=>(r.follow(),o(),null)).catch(i))},p=t=>{t&&document.activeElement===t&&t.scrollIntoView({block:"nearest"})},B=({wayout:t,frame:o})=>{const e=l(null),r=l(null);return b(()=>m(e.current,()=>p(r.current)),[]),n(u,{wayout:t,frame:o,place:e,children:n(c,{title:t.lost,button:t.reload,buttonRef:r,onPress:h})})};class T extends f{state={broken:!1,busy:!1};place=a();button=a();static getDerivedStateFromError(){return{broken:!0}}getSnapshotBeforeUpdate(){return document.activeElement}componentDidUpdate(o,e,r){this.state.broken&&!e.broken&&r&&!r.isConnected&&this.button.current?.focus({preventScroll:!0})}componentDidCatch(){m(this.place.current,()=>p(this.button.current))}refresh=()=>{const o=this.place.current?.closest("[data-tab-content]");o&&(this.setState({busy:!0}),y("refresh",s("local_dimensions/central/tabs").then(e=>e.reloadPane(o,null,{uncovered:!0}))).catch(i).finally(()=>this.setState({busy:!1})))};render(){const{labels:o,wayout:e,frame:r,children:d}=this.props;return n("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?n(u,{wayout:e,frame:r,children:n(c,{title:o.hubv2_broken,text:o.hubv2_broken_safe,button:e.refresh,busy:this.state.busy,buttonRef:this.button,onPress:this.refresh})}):d})}}export{T as Boundary,B as WordsLost};
