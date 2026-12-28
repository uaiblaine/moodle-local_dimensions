var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The words of a move: which rules core erases on the way, and how it ended.
 *
 * core_competency\api::set_parent_competency() resets the rule of the competency's current parent
 * and of its new parent, whatever the rule was. "Move to" names each one that has a rule today, before
 * its button and as the question of a move that somebody else's door asked for, as the delete
 * confirmation names the parent's; with neither, it says nothing about rules. The competency's form says
 * the same sentences (amd/src/central/rule_reset.js): keep the two in step.
 *
 * How it ended is said twice in one voice: a short line in the message under the tree, which has the row
 * beside it, and the whole sentence, with the name, in the live region. The place in them is the one the
 * server gave. Every value is plain text, drawn by React and never as markup.
 *
 * @module     local_dimensions/hubv2/move
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillObject } from "./strings";
import { ROOT } from "./tree";
const rulesLost = /* @__PURE__ */ __name((oldparents, newparent) => {
  const sides = [...oldparents.map((answer) => ({ answer, side: "old" })), { answer: newparent, side: "new" }];
  return sides.flatMap(({ answer, side }) => answer?.node?.ruletype ? [{ id: answer.node.id, shortname: answer.node.shortname, side }] : []);
}, "rulesLost");
const ruleNotes = /* @__PURE__ */ __name((labels, rules) => rules.map(({ shortname, side }) => fill(side === "old" ? labels.hubv2_moverule_oldparent : labels.hubv2_moverule_newparent, shortname)), "ruleNotes");
const standOf = /* @__PURE__ */ __name((placed) => {
  const { node, branches } = placed;
  const page = branches.find(({ parent }) => parent === node.parentid)?.page;
  const index = page?.items.findIndex((item) => item.id === node.id) ?? -1;
  return page && index >= 0 ? { parent: node.parentid, index, total: page.total } : null;
}, "standOf");
const partsOf = /* @__PURE__ */ __name((template, names, values = {}) => {
  const marks = Object.keys(names).map((key, index) => ({ key, mark: String.fromCharCode(index + 1) }));
  const held = fillObject(template, { ...values, ...Object.fromEntries(marks.map(({ key, mark }) => [key, mark])) });
  return held.split(new RegExp(`([${marks.map(({ mark }) => mark).join("")}])`)).filter((part) => part !== "").map((part) => {
    const found = marks.find(({ mark }) => mark === part);
    return { text: found ? names[found.key] : part, name: found !== void 0 };
  });
}, "partsOf");
const tailOf = /* @__PURE__ */ __name((template, values) => fillObject(template.split("{$a->parent}")[1] ?? "", values).replace(/^[\s,;:]+/, ""), "tailOf");
const notMoved = /* @__PURE__ */ __name((labels, name, reason) => reason === "" ? fill(labels.hubv2_move_not, name) : fillObject(labels.hubv2_bulk_move_refused, { name: `"${name}"`, reason }), "notMoved");
const partlyWords = /* @__PURE__ */ __name((labels, name, at, parentname, reason) => {
  const values = { name, parent: parentname, position: String(at.index + 1), total: String(at.total) };
  const where = fillObject(at.parent === ROOT ? labels.hubv2_move_partlytop : labels.hubv2_move_partly, values);
  return reason === "" ? where : `${where} ${fill(labels.hubv2_move_reason, reason)}`;
}, "partlyWords");
const movedWords = /* @__PURE__ */ __name((labels, ask, name, at, parentname, named) => {
  const values = { name, parent: parentname, position: String(at.index + 1), total: String(at.total) };
  const attop = at.parent === ROOT;
  let text;
  let said;
  if (ask.back) {
    text = attop ? labels.hubv2_movedshort_backtop : labels.hubv2_movedshort_back;
    said = attop ? labels.hubv2_moved_backtop : labels.hubv2_moved_back;
  } else if (ask.from === at.parent) {
    text = labels.hubv2_movedshort_within;
    said = labels.hubv2_moved_within;
  } else {
    text = attop ? labels.hubv2_movedshort_totop : labels.hubv2_movedshort_to;
    said = attop ? labels.hubv2_moved_totop : labels.hubv2_moved_to;
  }
  const whole = fillObject(said, values);
  return named ? { text: whole, said: whole, failed: false, whole: true, parts: partsOf(said, { name, parent: parentname }, values) } : { text: fillObject(text, values), said: whole, failed: false, tail: tailOf(text, values) };
}, "movedWords");
const createdWords = /* @__PURE__ */ __name((labels, name, outcome, nameOf) => {
  const added = fill(labels.hubv2_editor_created, name);
  if (outcome.kind === "moved" || outcome.kind === "same") {
    return { text: added, said: added, failed: false };
  }
  const at = "placed" in outcome && outcome.placed ? standOf(outcome.placed) : null;
  const where = at ? partlyWords(labels, name, at, at.parent === ROOT ? "" : nameOf(at.parent), "reason" in outcome ? outcome.reason : "") : labels.hubv2_editor_placeunknown;
  return { text: `${added} ${where}`, said: `${added} ${where}`, failed: true };
}, "createdWords");
const outcomeWords = /* @__PURE__ */ __name((labels, ask, outcome, wrote, nameOf, named = false) => {
  if (ask.created !== void 0) {
    return createdWords(labels, ask.created, outcome, nameOf);
  }
  const name = nameOf(ask.id);
  const failure = /* @__PURE__ */ __name((words) => ({ text: words, said: words, failed: true }), "failure");
  switch (outcome.kind) {
    case "moved":
      return movedWords(
        labels,
        ask,
        name,
        outcome.at,
        outcome.at.parent === ROOT ? "" : nameOf(outcome.at.parent),
        named
      );
    case "partly":
      return failure(partlyWords(
        labels,
        name,
        outcome.at,
        outcome.at.parent === ROOT ? "" : nameOf(outcome.at.parent),
        outcome.reason
      ));
    case "not":
      return failure(notMoved(labels, name, outcome.reason));
    case "unknown":
      return failure(fill(labels.hubv2_move_unknown, name));
    case "gone":
      return failure(fill(
        wrote ? labels.hubv2_move_goneafter : labels.hubv2_move_gone,
        outcome.what === "parent" ? nameOf(ask.place.parent) : name
      ));
    case "elsewhere":
      return failure(fill(labels.hubv2_move_elsewhere, name));
    case "lost":
      return failure(fill(labels.hubv2_move_lost, name));
    case "inside":
      return failure(labels.hubv2_moveinvalid);
    case "same": {
      const at = ask.back && outcome.placed ? standOf(outcome.placed) : null;
      return at ? movedWords(labels, ask, name, at, at.parent === ROOT ? "" : nameOf(at.parent), named) : null;
    }
    default:
      return null;
  }
}, "outcomeWords");
export {
  createdWords,
  outcomeWords,
  partlyWords,
  partsOf,
  ruleNotes,
  rulesLost,
  standOf
};
//# sourceMappingURL=move.dev.js.map
