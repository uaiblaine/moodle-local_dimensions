var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What became of a relation that was asked for, or to be undone, and whether it is this workspace's to undo.
 *
 * Core answers a pair it has just related and one that was related already with the same `true`, so an Undo offered on that answer
 * could take a colleague's relation away. The list is read right before the write and right after it, in the one request: what
 * they say is what is told, and only a change seen between the two is offered back. A reading that comes later says what is
 * stored and nothing of who did it, so it offers none.
 *
 * The three answers are looked at one by one. The write that was answered is done, whatever becomes of the reading after it: a
 * refusal of that one is no refusal of the relation.
 *
 * Pure but for what it is lent to ask the server with: Jest runs it over the copy of core (fakecore.ts).
 *
 * @module     local_dimensions/hubv2/relations
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isGone, isRefusal, reasonOf } from "./moves";
import { fill, fillObject } from "./strings";
const NO_REASON = "invalidpersistenterror";
const has = /* @__PURE__ */ __name((items, id) => items.some((item) => item.id === id), "has");
const endOfWrite = /* @__PURE__ */ __name(({ b, on }, before, after) => {
  const [was, is] = [has(before, b), has(after, b)];
  if (is !== on) {
    return { kind: on ? "unmade" : "still", undo: false, after };
  }
  if (was === on) {
    return { kind: on ? "already" : "notthere", undo: false, after };
  }
  return { kind: on ? "made" : "undone", undo: true, after };
}, "endOfWrite");
const lookBehind = /* @__PURE__ */ __name(async ({ a, b }, deps) => {
  const found = await deps.nodes([a, b]).then((answers) => answers.map((answer) => answer.found), () => []);
  const gone = found.length === 2 && found[0] !== found[1] ? [found[0] ? b : a] : [];
  return gone.length > 0 ? { kind: "gone", gone } : { kind: "refused", reason: "" };
}, "lookBehind");
const refused = /* @__PURE__ */ __name(async (ask, error, deps) => {
  if (isGone(error)) {
    return lookBehind(ask, deps);
  }
  return { kind: "refused", reason: error.errorcode === NO_REASON ? "" : reasonOf(error) };
}, "refused");
const readRelation = /* @__PURE__ */ __name(async (ask, deps, written = false) => {
  let after;
  try {
    after = await deps.list(ask.a);
  } catch (error) {
    return isGone(error) ? lookBehind(ask, deps) : { kind: "unknown" };
  }
  const is = has(after, ask.b);
  if (is === ask.on) {
    return { kind: ask.on ? "made" : "undone", undo: false, after };
  }
  if (ask.on) {
    return { kind: written ? "unmade" : "lost", undo: false, after };
  }
  return { kind: "still", undo: false, after };
}, "readRelation");
const runRelation = /* @__PURE__ */ __name(async (ask, deps) => {
  let answers;
  try {
    answers = await deps.write(ask);
  } catch {
    return readRelation(ask, deps);
  }
  const [before, write, after] = answers;
  if (before.status === "fulfilled" && write.status === "fulfilled") {
    return after.status === "fulfilled" ? endOfWrite(ask, before.value, after.value) : readRelation(ask, deps, true);
  }
  const { reason } = [before, write].find((answer) => answer.status === "rejected");
  return isRefusal(reason) ? refused(ask, reason, deps) : readRelation(ask, deps);
}, "runRelation");
const WORDS = {
  made: ["hubv2_rel_made", false],
  undone: ["hubv2_rel_undone", false],
  already: ["hubv2_rel_already", false],
  notthere: ["hubv2_rel_notthere", false],
  unmade: ["hubv2_rel_notmade", true],
  still: ["hubv2_rel_still", true],
  lost: ["hubv2_rel_lost", true],
  unknown: ["hubv2_rel_unknown", true]
};
const withNames = /* @__PURE__ */ __name((ask, nameOf) => ({
  ...ask,
  names: Object.fromEntries([ask.a, ask.b].map((id) => [id, nameOf(id) || (ask.names?.[id] ?? "")]))
}), "withNames");
const relationWait = /* @__PURE__ */ __name((labels, { a, b, on, names }, writes) => writes ? fillObject(labels[on ? "hubv2_rel_making" : "hubv2_rel_undoing"], { a: names[a], b: names[b] }) : labels["core:loading"], "relationWait");
const [FIRST, OTHER] = ["", ""];
const partsOf = /* @__PURE__ */ __name((template, a, b) => fillObject(template, { a: FIRST, b: OTHER }).split(new RegExp(`([${FIRST}${OTHER}])`)).filter((part) => part !== "").map((part) => ({ text: { [FIRST]: a, [OTHER]: b }[part] ?? part, name: part === FIRST || part === OTHER })), "partsOf");
const relationWords = /* @__PURE__ */ __name((labels, ask, end, nameOf) => {
  const { a, b, on } = ask;
  const { names } = withNames(ask, nameOf);
  const both = /* @__PURE__ */ __name((key2) => fillObject(labels[key2], { a: names[a], b: names[b] }), "both");
  if (end.kind === "gone") {
    const words2 = fill(labels.hubv2_move_gone, names[end.gone[0]]);
    return { text: words2, said: words2, failed: true, whole: true };
  }
  if (end.kind === "refused") {
    const why = end.reason === "" ? "" : ` ${fill(labels.hubv2_move_reason, end.reason)}`;
    const words2 = both(on ? "hubv2_rel_notmade" : "hubv2_rel_notundone") + why;
    return { text: words2, said: words2, failed: true, whole: true };
  }
  const [key, failed] = WORDS[end.kind];
  const words = both(key);
  return { text: words, said: words, failed, whole: true, ...failed ? {} : { parts: partsOf(labels[key], names[a], names[b]) } };
}, "relationWords");
export {
  readRelation,
  relationWait,
  relationWords,
  runRelation,
  withNames
};
//# sourceMappingURL=relations.dev.js.map
