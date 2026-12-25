/**
 * Who hears the map's view: React Flow tells each move once, and any number of parts of the workspace listen.
 *
 * And the zoom as the stylesheet takes it (--local-dimensions-hubv2-zoom), by which it divides what must keep its width on the
 * screen however far the map is: a card's focus ring and the current card's edge.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/viewportfeed
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o=()=>{const e=new Set;return{publish:t=>e.forEach(r=>r(t)),subscribe:t=>(e.add(t),()=>{e.delete(t)})}},i=e=>String(Math.min(100,Math.max(1,Math.floor(e*100+.01)))/100);export{o as viewportFeed,i as zoomValue};
