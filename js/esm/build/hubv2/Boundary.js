import{Component as d,createRef as a,useEffect as m,useRef as b}from"react";import{load as s,notifyError as l}from"./amd";import{loadPageAgain as f}from"./deeplink";import i from"./Fallen";import{track as h}from"./pending";import c from"./Skeleton";import{jsx as n}from"react/jsx-runtime";/**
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
 */const u=(o,t=()=>{})=>{const e=o?.closest('[data-region="structure"]');e&&(e.dataset.stalled="1",s("local_dimensions/central/context").then(r=>(r.follow(),t(),null)).catch(l))},L=({wayout:o,frame:t})=>{const e=b(null);return m(()=>u(e.current),[]),n(c,{wayout:o,frame:t,place:e,children:n(i,{title:o.lost,button:o.reload,onPress:f})})};class S extends d{state={broken:!1,busy:!1};place=a();button=a();static getDerivedStateFromError(){return{broken:!0}}getSnapshotBeforeUpdate(){return document.activeElement}componentDidUpdate(t,e,r){this.state.broken&&!e.broken&&r&&!r.isConnected&&this.button.current?.focus({preventScroll:!0})}componentDidCatch(){u(this.place.current,()=>{this.button.current&&document.activeElement===this.button.current&&this.button.current.scrollIntoView({block:"nearest"})})}refresh=()=>{const t=this.place.current?.closest("[data-tab-content]");t&&(this.setState({busy:!0}),h("refresh",s("local_dimensions/central/tabs").then(e=>e.reloadPane(t))).catch(l).finally(()=>this.setState({busy:!1})))};render(){const{labels:t,wayout:e,frame:r,children:p}=this.props;return n("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?n(c,{wayout:e,frame:r,children:n(i,{title:t.hubv2_broken,text:t.hubv2_broken_safe,button:e.refresh,busy:this.state.busy,buttonRef:this.button,onPress:this.refresh})}):p})}}export{S as Boundary,L as WordsLost};
