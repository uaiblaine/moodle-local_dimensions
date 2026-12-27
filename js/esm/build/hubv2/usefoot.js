import{useLayoutEffect as m,useState as f}from"react";import{pageScroller as i,scrollerOf as s}from"./scroller";/**
 * The room under the tree's last row for the message about a move, which lies over it.
 *
 * It is given at once and taken back only as far as nobody stands in it: taken from under a list scrolled to its end, the
 * browser would pull the list down, and another row would be under a pointer that never moved. Where the page scrolls, what
 * comes after the list would move up as well, so there it goes only once the list's foot is below the window.
 *
 * @module     local_dimensions/hubv2/usefoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=e=>{const t=s(e);if(t===e)return e.scrollHeight-e.clientHeight-e.scrollTop;const n=t===i()?window.innerHeight:t.getBoundingClientRect().bottom;return e.getBoundingClientRect().bottom-n},d=(e,t)=>{const[n,o]=f(t),c=n>t;return m(()=>{if(!c){o(t);return}const r=()=>{if(e.current){const u=Math.max(0,Math.floor(a(e.current)));o(l=>Math.max(t,l-u))}};return r(),document.addEventListener("scroll",r,!0),()=>document.removeEventListener("scroll",r,!0)},[e,t,c]),n};export{d as useFoot};
