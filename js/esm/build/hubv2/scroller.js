import{scrollToShow as r}from"./outlinerows";/**
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where the panes stand
 * one under the other and the list is as tall as its rows.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c=()=>document.scrollingElement??document.documentElement,i=t=>{let e=t;for(;e&&e!==document.body;){if(e.scrollHeight>e.clientHeight&&/auto|scroll/.test(window.getComputedStyle(e).overflowY))return e;e=e.parentElement}return c()},s=(t,e,o,l)=>{if(t.scrollHeight>t.clientHeight){const n=r(e.offsetTop,e.offsetHeight,t.scrollTop,t.clientHeight-o);t.scrollTop=n??t.scrollTop}else l&&e.scrollIntoView?.({block:"nearest"})};export{s as bringIntoSight,c as pageScroller,i as scrollerOf};
