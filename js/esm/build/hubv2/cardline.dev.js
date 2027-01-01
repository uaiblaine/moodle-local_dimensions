var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the second line of a competency's card holds: at rest its ID number and the marks of what it has, a rule and related
 * competencies; under a lens that speaks of it, the lens's words in their place; and its findings at the end while the checker
 * is open. Never the level's name, which the column's heading says once.
 *
 * The words come first and are cut where the card has no room; the marks and the findings are not. What is cut is whole in the
 * line's title and in the card's accessible name (keynav.nodeName).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/cardline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const networkLine = /* @__PURE__ */ __name(({ idnumber }, domain, whole) => (whole ? [idnumber, domain] : [domain]).filter((part) => part !== "").join(" \xB7 "), "networkLine");
const MARK_ICONS = {
  rule: "fa-diagram-project",
  relations: "fa-share-nodes"
};
const cardLine = /* @__PURE__ */ __name((node, mark, relations, findings) => {
  if (mark && mark.line) {
    return { icon: mark.icon, words: mark.line, title: mark.full, marks: [], findings };
  }
  const marks = [];
  if (node.ruletype) {
    marks.push("rule");
  }
  if (relations > 0) {
    marks.push("relations");
  }
  if (!node.idnumber && marks.length === 0 && findings <= 0) {
    return null;
  }
  return { icon: "", words: node.idnumber, title: node.idnumber, marks, findings };
}, "cardLine");
export {
  MARK_ICONS,
  cardLine,
  networkLine
};
//# sourceMappingURL=cardline.dev.js.map
