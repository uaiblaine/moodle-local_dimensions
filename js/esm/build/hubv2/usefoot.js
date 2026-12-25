import{useLayoutEffect as s,useState as a}from"react";import{scrollerOf as i}from"./scroller";/**
 * The room under the tree's last row for the message about a move, which lies over it.
 *
 * It is given at once and taken back only as far as nobody stands in it: taken from under a list scrolled to its end, the
 * browser would pull the list down, and another row would be under a pointer that never moved.
 *
 * @module     local_dimensions/hubv2/usefoot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=(e,t)=>{const[r,n]=a(t);return s(()=>{if(r<=t){n(t);return}const o=()=>{if(e.current){const{scrollHeight:u,clientHeight:c,scrollTop:l}=i(e.current),f=Math.max(0,Math.floor(u-c-l));n(m=>Math.max(t,m-f))}};return o(),document.addEventListener("scroll",o,!0),()=>document.removeEventListener("scroll",o,!0)},[e,t,r]),r};export{h as useFoot};
