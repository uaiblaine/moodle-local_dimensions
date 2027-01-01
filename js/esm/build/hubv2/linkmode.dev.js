var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The mode in which a press links two items: whom it takes, why it refuses another, and what each act does. A press chooses the
 * first, and the next one the second, by the mouse, a finger or the keyboard, in the tree and on the map alike. A line drawn from
 * one card to another does both at once.
 *
 * It has a kind, which says what linking two is. To relate them, where a search finds either of the two by its name; or to change
 * the parent of the first, which is always the child, where "Move to" is what finds the parent nobody sees, and every place under
 * it. What differs by the kind is in verdictOf(), in linked() and in the words at the end; a kind that is new has its place there.
 *
 * One rule says what an item is to it (verdictOf()), for each of these ways and for how the item looks before one, and one function
 * what an act does to the first chosen (step()): it is let go of once its pair is written or undone, and kept by a press that is
 * refused, by the line of a pair that is related already and by the Escape that closes that line. The search keeps it for the next
 * hit until it is closed. A line that comes to nothing, or whose search does, gives back who was chosen before it. The one chosen
 * is the mode's own and never the selection, which a move that lands, the checker or a search changes meanwhile.
 *
 * What it knows of who is related, and of who is whose parent, is what the page read: the server decides. It answers a pair that
 * was there by saying so, and a move reads the new parent's place again right before it writes (moves.ts).
 *
 * It is one of two things a press can mean besides selecting. The other marks competencies to see what follows (simmode.ts) and
 * pairs nobody: pressStep() is the table of both, and step() that of this one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkmode
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { simBegun, simStep } from "./simmode";
import { fill } from "./strings";
import { ROOT } from "./tree";
const asParent = /* @__PURE__ */ __name((first, id, facts) => {
  if (first === null) {
    if (id === ROOT) {
      return { kind: "refused", why: "rootless" };
    }
    return facts.moving(id) ? { kind: "refused", why: "moving" } : { kind: "ok" };
  }
  if (id === first) {
    return { kind: "letgo" };
  }
  const why = [
    ["moving", facts.moving(id) || facts.moving(first) || facts.parentOf(first) === null],
    [id === ROOT ? "attop" : "parent", facts.parentOf(first) === id],
    ["inside", id !== ROOT && facts.inside(id, first)]
  ].find(([, is]) => is)?.[0];
  return why ? { kind: "refused", why } : { kind: "ok" };
}, "asParent");
const verdictOf = /* @__PURE__ */ __name(({ kind, first }, id, facts) => {
  if (kind === "parent") {
    return asParent(first, id, facts);
  }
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
const plain = /* @__PURE__ */ __name(({ kind, once, last: had }, first, last = had) => ({ kind, first, ...once ? { once } : {}, ...last === void 0 ? {} : { last } }), "plain");
const linked = /* @__PURE__ */ __name((mode, first, id) => mode.kind === "parent" ? { mode: mode.once ? null : plain(mode, null), does: { does: "move", id: first, parent: id } } : { mode: plain(mode, null, first), does: { does: "write", a: first, b: id } }, "linked");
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
      return { mode, does: { does: "refuse", why: verdict.why, id } };
    case "letgo":
      return { mode: { ...mode, first: null }, does: { does: "letgo", id } };
    case "related":
      return { mode: plain(mode, first), does: { does: "line", a: first, b: id } };
    default:
      return first === null ? { mode: { ...mode, first: id }, does: { does: "choose", id } } : linked(mode, first, id);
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
  return ["write", "line", "move"].includes(step2.does?.does ?? "") ? step2 : { mode: without2.mode, does: step2.does };
}, "drawn");
const placed = /* @__PURE__ */ __name((mode, act, facts) => {
  const { first } = mode;
  switch (act.act) {
    case "search":
      return first === null ? { mode, does: null } : { mode: { ...mode, search: true }, does: { does: "places", id: first } };
    case "placed": {
      const next = first === act.id ? plain(mode, null) : mode;
      return { mode: first === act.id && mode.once ? null : next, does: null };
    }
    case "pick": {
      const next = pressed(plain(mode, null), act.id, facts);
      return next.does?.does === "choose" ? { mode: next.mode, does: { does: "say" } } : next;
    }
    default:
      return mode.search ? over(mode) : { mode, does: null };
  }
}, "placed");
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
  const { kind, first, once } = mode;
  return first === null || once ? { mode: null, does: { does: "ended", kind } } : { mode: plain(mode, null), does: { does: "letgo", id: first } };
}, "backFrom");
const ofItsKind = /* @__PURE__ */ __name((mode, act, facts) => {
  const { kind, first, last } = mode;
  if (kind === "parent") {
    return act.act === "search" || act.act === "closed" || act.act === "placed" || act.act === "pick" ? placed(mode, act, facts) : { mode, does: null };
  }
  switch (act.act) {
    case "another":
      return first === null && last !== void 0 ? pressed(mode, last, facts) : { mode, does: null };
    case "unlined":
      return linked(mode, act.a, act.b);
    case "undone":
      return { mode: first !== null && act.pair.includes(first) ? plain(mode, null, first) : mode, does: null };
    case "search":
    case "hit":
    case "closed":
      return searched(mode, act, facts);
    default:
      return { mode, does: null };
  }
}, "ofItsKind");
const stepOn = /* @__PURE__ */ __name((mode, act, facts) => {
  const { kind, first } = mode;
  switch (act.act) {
    case "kind":
      return act.kind === kind ? { mode, does: null } : { mode: { kind: act.kind, first: null }, does: { does: "begun", first: null } };
    case "press":
      return pressed(mode.search ? over(mode).mode : mode, act.id, facts);
    case "draw":
    case "drop":
    case "giveup":
      return drawn(mode, act, facts);
    case "left":
      return { mode, does: first === null ? null : { does: "say" } };
    case "gone":
      return { mode: without(mode, act.ids), does: null };
    case "back":
      return backFrom(mode);
    case "end":
      return { mode: null, does: { does: "ended", kind } };
    default:
      return ofItsKind(mode, act, facts);
  }
}, "stepOn");
const step = /* @__PURE__ */ __name((mode, act, facts) => {
  if (!facts.may) {
    return { mode: null, does: null };
  }
  if (act.act === "begin") {
    const begun = { kind: act.kind, first: null };
    const first = act.first !== null && verdictOf(begun, act.first, facts).kind === "ok" ? act.first : null;
    return { mode: { ...begun, first, ...act.once ? { once: true } : {} }, does: { does: "begun", first } };
  }
  return mode === null ? { mode, does: null } : stepOn(mode, act, facts);
}, "step");
const pressStep = /* @__PURE__ */ __name((mode, act, facts) => {
  if (act.act === "simulate") {
    return mode?.kind === "simulate" ? { mode, does: null } : simBegun(act.marks);
  }
  if (mode?.kind === "simulate") {
    return act.act === "begin" && facts.may ? step(null, act, facts) : simStep(mode, act, facts);
  }
  return act.act === "clear" ? { mode, does: null } : step(mode, act, facts);
}, "pressStep");
const pointedWay = /* @__PURE__ */ __name((map, mouse) => map && mouse ? "draw" : "press", "pointedWay");
const KIND_WORDS = {
  relate: {
    name: "hubv2_relate",
    on: "hubv2_relate_on",
    off: "hubv2_relate_off",
    start: { keys: "hubv2_relate_startkeys", draw: "hubv2_relate_start", press: "hubv2_relate_startpress" },
    second: "hubv2_relate_second",
    secondkeys: "hubv2_relate_secondkeys",
    part: "hubv2_link_first"
  },
  parent: {
    name: "hubv2_reparent",
    on: "hubv2_reparent_on",
    off: "hubv2_reparent_off",
    start: { keys: "hubv2_reparent_startkeys", draw: "hubv2_reparent_start", press: "hubv2_reparent_startpress" },
    second: "hubv2_reparent_second",
    secondkeys: "hubv2_reparent_secondkeys",
    part: "hubv2_link_child"
  }
};
const linkSays = /* @__PURE__ */ __name((labels, kind, name, known, searching) => {
  const way = searching && known === "keys" ? "press" : known;
  const { start, second, secondkeys } = KIND_WORDS[kind];
  return name === null ? labels[start[way]] : fill(labels[way === "keys" ? secondkeys : second], name);
}, "linkSays");
const REFUSALS = {
  structure: "hubv2_relate_structure",
  moving: "hubv2_moving",
  rootless: "hubv2_reparent_root",
  parent: "hubv2_reparent_child",
  attop: "hubv2_reparent_attop",
  inside: "hubv2_drag_self"
};
const refusalOf = /* @__PURE__ */ __name((labels, why, name) => fill(labels[REFUSALS[why]], name), "refusalOf");
const refusedWith = /* @__PURE__ */ __name((act, was, next) => {
  if (act.act === "draw") {
    return null;
  }
  return (act.act === "drop" ? was?.first : next?.first) ?? null;
}, "refusedWith");
const stillRefused = /* @__PURE__ */ __name((mode, { id, why, of }, facts) => {
  const verdict = verdictOf({ ...mode, first: of }, id, facts);
  return verdict.kind === "refused" && verdict.why === why;
}, "stillRefused");
const aimWords = /* @__PURE__ */ __name((labels, kind, verdict, { id, name }, held) => {
  switch (verdict.kind) {
    case "refused":
      return refusalOf(labels, verdict.why, name);
    case "related":
      return labels.hubv2_relate_already;
    case "letgo":
      return "";
    default:
      break;
  }
  if (kind === "parent") {
    return id === ROOT ? labels.hubv2_drag_intotop : fill(labels.hubv2_drag_into, name);
  }
  return held ? labels.hubv2_aim_relate : labels.hubv2_relate_press;
}, "aimWords");
const enterWords = /* @__PURE__ */ __name((labels, id, first) => fill(id === ROOT ? labels.hubv2_reparent_entertop : labels.hubv2_reparent_enter, first), "enterWords");
const lookOf = /* @__PURE__ */ __name((labels, mode, id, facts, nameOf) => {
  const verdict = verdictOf(mode, id, facts);
  if (verdict.kind === "letgo") {
    const part = labels[KIND_WORDS[mode.kind].part];
    return { look: "first", words: "", said: `${part}, ${labels.hubv2_link_chosen}`, part };
  }
  if (mode.first === null && verdict.kind === "ok") {
    return null;
  }
  const words = aimWords(labels, mode.kind, verdict, { id, name: nameOf(id) }, false);
  if (verdict.kind === "refused") {
    return { look: "refused", words, said: words };
  }
  if (verdict.kind === "related") {
    return { look: "related", words, said: "" };
  }
  return {
    look: "open",
    words,
    said: "",
    ...mode.kind === "parent" ? { enter: enterWords(labels, id, nameOf(mode.first)) } : {}
  };
}, "lookOf");
const quietAt = /* @__PURE__ */ __name((looks, id) => {
  const look = looks && id !== null ? looks(id) : null;
  if (!looks || look?.look !== "refused") {
    return looks;
  }
  const quiet = { ...look, quiet: true };
  return (other) => other === id ? quiet : looks(other);
}, "quietAt");
const looksIn = /* @__PURE__ */ __name((labels, mode, facts, nameOf) => mode && ((id) => lookOf(labels, mode, id, facts, nameOf)), "looksIn");
export {
  KIND_WORDS,
  aimWords,
  linkSays,
  lookOf,
  looksIn,
  pointedWay,
  pressStep,
  quietAt,
  refusalOf,
  refusedWith,
  step,
  stillRefused,
  verdictOf
};
//# sourceMappingURL=linkmode.dev.js.map
