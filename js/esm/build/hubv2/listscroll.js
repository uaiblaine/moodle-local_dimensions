import{LOW as e}from"./visibleheight";/**
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet goes by the same class (visibleheight.ts).
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=l=>l?.closest(`.${e} > [role="dialog"]`)??l;export{n as scrollerOf};
