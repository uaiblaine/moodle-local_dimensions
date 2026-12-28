import{isMany as t}from"./mapsize";/**
 * The canvas's motion: every animated move of the view is instant for a viewer who asked the system
 * for reduced motion (WCAG 2.3.3), and on a large map goes straight there.
 *
 * @module     local_dimensions/hubv2/motion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n="(prefers-reduced-motion: reduce)",r=()=>typeof window.matchMedia=="function"&&window.matchMedia(n).matches,i=e=>r()?0:e,c=(e,o)=>({duration:i(e),...t(o)?{interpolate:"linear"}:{}});export{n as REDUCED_MOTION,i as motionDuration,r as prefersReducedMotion,c as viewMotion};
