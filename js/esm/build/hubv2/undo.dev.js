var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Undoing the last move: what is kept of it, when it is offered, and when the offer ends.
 *
 * What is kept is what the server said, never what the tree showed: where the competency stood just before the move, and
 * where it stood just after. An Undo is a move like any other, and it is sent only while the competency still stands where
 * that move left it; otherwise somebody moved it since, and the Undo would undo theirs.
 *
 * A relation made or undone is given back the same way: there is one offer, and it is of the last thing done, whichever it was.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/undo
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { indexIn } from "./movesteps";
const isRelation = /* @__PURE__ */ __name((offer) => "made" in offer, "isRelation");
const standsStill = /* @__PURE__ */ __name((then, now) => then.parent === now.parent && (then.after === now.after || then.before === now.before), "standsStill");
const placeBack = /* @__PURE__ */ __name((was, others) => {
  const complete = Object.keys(others.at).length >= others.total;
  const after = was.after === null ? -1 : indexIn(others, was.after);
  const before = was.before === null ? others.total : indexIn(others, was.before);
  const aftergone = was.after !== null && after < 0;
  const beforegone = was.before !== null && before < 0;
  if ((aftergone || beforegone) && !complete) {
    return null;
  }
  if (aftergone !== beforegone) {
    return aftergone ? before : after + 1;
  }
  return !aftergone && before === after + 1 ? before : Math.min(was.index, others.total);
}, "placeBack");
const takesUndoKey = /* @__PURE__ */ __name((offer, focus, layeropen) => offer !== null && !layeropen && ["tree", "map", "list", "toast", "nothing"].includes(focus), "takesUndoKey");
const offerAfter = /* @__PURE__ */ __name((offer, event) => {
  if (event.kind === "moved") {
    return event.undo;
  }
  return event.kind === "asked" || event.kind === "refused" && !event.undoing ? offer : null;
}, "offerAfter");
export {
  isRelation,
  offerAfter,
  placeBack,
  standsStill,
  takesUndoKey
};
//# sourceMappingURL=undo.dev.js.map
