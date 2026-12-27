import{useCallback as s,useEffect as u,useLayoutEffect as d,useRef as c}from"react";/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window. How low the window is for
 * a dialogue is measured here too, and not by a media query: that one reads the layout's window, which a keyboard leaves as tall.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g="--local-dimensions-hubv2-window",m="local-dimensions-hubv2-scrim--low",l="local-dimensions-hubv2-scrim--least",w=[[m,30],[l,15]],L=(t,o)=>{const r=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;return w.filter(([e,n])=>{const i=t.classList.contains(e);return t.classList.toggle(e,o<=n*r)!==i}).length>0},a=()=>{const t=window.visualViewport;if(!t)return{height:window.innerHeight,top:0};const o=Math.abs(t.scale-1)>.01;return{height:Math.round(Math.min(window.innerHeight,t.height*t.scale)),top:o?0:Math.round(t.offsetTop)}},v=t=>{const o=c(t);o.current=t,d(()=>{const r=window.visualViewport;if(!r)return;let e=0;const n=()=>{e===0&&(e=window.requestAnimationFrame(()=>{e=0,o.current(a())}))};return o.current(a()),r.addEventListener("resize",n),r.addEventListener("scroll",n),()=>{window.cancelAnimationFrame(e),r.removeEventListener("resize",n),r.removeEventListener("scroll",n)}},[])},f=250,h=(t,o=!1)=>{const r=c(t);r.current=t;const e=c({frame:0,rest:0}),n=s(()=>{window.cancelAnimationFrame(e.current.frame),window.clearTimeout(e.current.rest),e.current={frame:0,rest:0}},[]),i=s(()=>{window.clearTimeout(e.current.rest),e.current.rest=window.setTimeout(()=>{e.current.rest=0,r.current()},f)},[]);return u(()=>(document.addEventListener("pointerdown",n,!0),()=>{document.removeEventListener("pointerdown",n,!0),n()}),[n]),{ask:s(()=>{i(),o||(window.cancelAnimationFrame(e.current.frame),e.current.frame=window.requestAnimationFrame(()=>{e.current.frame=0,r.current()}))},[i,o]),moved:s(()=>{e.current.rest!==0&&i()},[i])}},b=t=>{const{ask:o,moved:r}=h(t,!0),e=c(0);v(({height:n})=>{n<e.current?o():r(),e.current=n})};export{l as LEAST,m as LOW,f as REST,g as WINDOW,a as inSight,L as markLow,b as useBackOverKeyboard,h as useBroughtBack,v as useInSight};
