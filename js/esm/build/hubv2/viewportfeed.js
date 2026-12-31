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
 */const p=()=>{const t=new Set;return{publish:e=>t.forEach(o=>o(e)),subscribe:e=>(t.add(e),()=>{t.delete(e)})}},r=[1,.75,.5,.4,.34,.25,.2],i=1e-4,n=t=>String(r.find(e=>e<=t+i)??r[r.length-1]);export{i as HAIR,r as ZOOM_STEPS,p as viewportFeed,n as zoomValue};
