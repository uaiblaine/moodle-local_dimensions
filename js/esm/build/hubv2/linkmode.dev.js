var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The mode in which a press links two items: whom it takes, why it refuses another, and what each act does. A press chooses the
 * first, and the next one the second, by the mouse, a finger or the keyboard, in the tree and on the map alike. A line drawn from
 * one card to another does both at once, and a search finds either of the two by its name.
 *
 * One rule says what an item is to it (verdictOf()), for each of these ways and for how the item looks before one, and one function
 * what an act does to the first chosen (step()): it is let go of once its pair is written or undone, and kept by a press that is
 * refused, by the line of a pair that is related already and by the Escape that closes that line. The search keeps it for the next
 * hit until it is closed. A line that comes to nothing, or whose search does, gives back who was chosen before it. The one chosen
 * is the mode's own and never the selection, which a move that lands, the checker or a search changes meanwhile.
 *
 * What it knows of who is related is what the page read: the server decides, and answers a pair that was there by saying so.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
import { ROOT } from "./tree";
const verdictOf = /* @__PURE__ */ __name(({ first }, id, facts) => {
  if (id === ROOT) {
    return { kind: "refused", why: "structure" };
  }
  if (id === first) {
    return { kind: "letgo" };
  }
  if (facts.moving(id)) {
    return { kind: "refused", why: "moving" };
  }
  return { kind: first !== null && facts.related(first, id) ? "related" : "ok" };
}, "verdictOf");
const plain = /* @__PURE__ */ __name(({ kind, last: had }, first, last = had) => ({ kind, first, ...last === void 0 ? {} : { last } }), "plain");
const over = /* @__PURE__ */ __name((mode) => {
  const { first, before, made } = mode;
  if (made) {
    return { mode: plain(mode, null), does: null };
  }
  if (before === void 0 || before === first) {
    return { mode: plain(mode, first), does: null };
  }
  return { mode: plain(mode, before), does: before === null ? { does: "letgo", id: first } : { does: "say" } };
}, "over");
const pressed = /* @__PURE__ */ __name((mode, id, facts) => {
  const { first } = mode;
  const verdict = verdictOf(mode, id, facts);
  switch (verdict.kind) {
    case "refused":
      return { mode, does: { does: "refuse", why: verdict.why } };
    case "letgo":
      return { mode: { ...mode, first: null }, does: { does: "letgo", id } };
    case "related":
      return { mode: plain(mode, first), does: { does: "line", a: first, b: id } };
    default:
      return first === null ? { mode: { ...mode, first: id }, does: { does: "choose", id } } : { mode: plain(mode, null, first), does: { does: "write", a: first, b: id } };
  }
}, "pressed");
const drawn = /* @__PURE__ */ __name((mode, act, facts) => {
  if (act.act === "draw") {
    const { mode: next, does } = pressed(plain(mode, null), act.id, facts);
    return does?.does === "choose" ? { mode: { ...next, before: mode.first }, does: { does: "draw", id: act.id } } : { mode, does };
  }
  if (mode.before === void 0) {
    return { mode, does: null };
  }
  const without2 = over(mode);
  if (act.act === "giveup") {
    return without2;
  }
  const step2 = pressed(mode, act.id, facts);
  return step2.does?.does === "write" || step2.does?.does === "line" ? step2 : { mode: without2.mode, does: step2.does };
}, "drawn");
const searched = /* @__PURE__ */ __name((mode, act, facts) => {
  if (act.act === "search") {
    return { mode: { ...mode, search: true }, does: { does: "search" } };
  }
  if (!mode.search) {
    return { mode, does: null };
  }
  if (act.act === "closed") {
    return over(mode);
  }
  const step2 = pressed(mode, act.id, facts);
  return step2.does?.does === "write" ? { mode: { ...mode, made: true, last: step2.does.a }, does: step2.does } : step2;
}, "searched");
const without = /* @__PURE__ */ __name((mode, ids) => {
  const { last, before } = mode;
  const next = { ...mode };
  if (last !== void 0 && ids.includes(last)) {
    delete next.last;
  }
  if (mode.first !== null && ids.includes(mode.first)) {
    return plain(next, null);
  }
  return before !== void 0 && before !== null && ids.includes(before) ? { ...next, before: null } : next;
}, "without");
const backFrom = /* @__PURE__ */ __name((mode) => {
  if (mode.search) {
    return over(mode);
  }
  const { first } = mode;
  return first === null ? { mode: null, does: { does: "ended" } } : { mode: plain(mode, null), does: { does: "letgo", id: first } };
}, "backFrom");
const stepOn = /* @__PURE__ */ __name((mode, act, facts) => {
  const { first, last } = mode;
  switch (act.act) {
    case "press":
      return pressed(mode.search ? over(mode).mode : mode, act.id, facts);
    case "another":
      return first === null && last !== void 0 ? pressed(mode, last, facts) : { mode, does: null };
    case "unlined":
      return { mode: plain(mode, null, act.a), does: { does: "write", a: act.a, b: act.b } };
    case "draw":
    case "drop":
    case "giveup":
      return drawn(mode, act, facts);
    case "search":
    case "hit":
    case "closed":
      return searched(mode, act, facts);
    case "undone":
      return { mode: first !== null && act.pair.includes(first) ? plain(mode, null, first) : mode, does: null };
    case "left":
      return { mode, does: first === null ? null : { does: "say" } };
    case "gone":
      return { mode: without(mode, act.ids), does: null };
    case "back":
      return backFrom(mode);
    default:
      return { mode: null, does: { does: "ended" } };
  }
}, "stepOn");
const step = /* @__PURE__ */ __name((mode, act, facts) => {
  if (!facts.may) {
    return { mode: null, does: null };
  }
  if (act.act === "begin") {
    const begun = { kind: act.kind, first: null };
    const first = act.first !== null && verdictOf(begun, act.first, facts).kind === "ok" ? act.first : null;
    return { mode: { ...begun, first }, does: { does: "begun", first } };
  }
  return mode === null ? { mode, does: null } : stepOn(mode, act, facts);
}, "step");
const pointedWay = /* @__PURE__ */ __name((map, mouse) => map && mouse ? "draw" : "press", "pointedWay");
const linkSays = /* @__PURE__ */ __name((labels, name, known, searching) => {
  const way = searching && known === "keys" ? "press" : known;
  if (name === null) {
    return labels[{ keys: "hubv2_relate_startkeys", draw: "hubv2_relate_start", press: "hubv2_relate_startpress" }[way]];
  }
  return fill(way === "keys" ? labels.hubv2_relate_secondkeys : labels.hubv2_relate_second, name);
}, "linkSays");
const refusalOf = /* @__PURE__ */ __name((labels, why) => why === "structure" ? labels.hubv2_relate_structure : labels.hubv2_moving, "refusalOf");
const lookOf = /* @__PURE__ */ __name((labels, mode, id, facts) => {
  const verdict = verdictOf(mode, id, facts);
  if (verdict.kind === "refused") {
    const words = refusalOf(labels, verdict.why);
    return { look: "refused", words, said: words };
  }
  if (verdict.kind === "letgo") {
    return { look: "first", words: "", said: labels.hubv2_link_chosen };
  }
  if (verdict.kind === "related") {
    return { look: "related", words: labels.hubv2_relate_already, said: "" };
  }
  return mode.first === null ? null : { look: "open", words: labels.hubv2_relate_press, said: "" };
}, "lookOf");
const looksIn = /* @__PURE__ */ __name((labels, mode, partners, moving) => mode && ((id) => lookOf(labels, mode, id, {
  may: true,
  moving,
  /**
   * Whether the one chosen is related to another.
   *
   * @param {number} first The one chosen.
   * @param {number} other The other.
   * @returns {boolean} Whether it is.
   */
  related: /* @__PURE__ */ __name((first, other) => partners.has(other), "related")
})), "looksIn");
export {
  linkSays,
  lookOf,
  looksIn,
  pointedWay,
  refusalOf,
  step,
  verdictOf
};
//# sourceMappingURL=linkmode.dev.js.map
