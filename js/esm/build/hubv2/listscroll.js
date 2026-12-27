/**
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet has the same rule, at the same height.
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l="(max-height: 30rem)",t=e=>(typeof window.matchMedia=="function"&&window.matchMedia(l).matches?e?.closest('[role="dialog"]'):null)??e;export{l as LOW_WINDOW,t as scrollerOf};
