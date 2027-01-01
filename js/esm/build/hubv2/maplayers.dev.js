/**
 * What lies over what on the map, written once: the frames round a part of it, the tree's lines, the crowd of the relations' lines,
 * the lines of their own, what marks one of them, and the cards.
 *
 * They all share one stacking context, the library's zoomed layer. Each line of its own is an element with its number; the crowd
 * and the marks are in the layer that comes after all of those, and the cards after that one, so the two that are over the lines
 * need none, and what lies under them has to say so.
 *
 * @module     local_dimensions/hubv2/maplayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const LAYERS = { frames: -3, tree: -2, crowd: -1, lines: 0 };
export {
  LAYERS
};
//# sourceMappingURL=maplayers.dev.js.map
