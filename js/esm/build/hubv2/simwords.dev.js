var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a simulation says, for every place that says something of it: the sentence that is drawn (SimCapsule.tsx) and the one that
 * is heard, which is also the drawn one's tooltip; the line of a card and the end of a row (simmarks.ts); and what the list
 * (SimList.tsx) and the panel (SimPanel.tsx) say of one rule.
 *
 * What is drawn has the result first, where a chain ends or what it completes, and its names are parts of their own, which the
 * place cuts each by itself: nothing else of a sentence is ever what is cut first. They stand out by their weight there and have no
 * quotes, one of which would go with what is cut; what is heard and the tooltip have them (plain()). Its sentences are
 * apart too, for a place that drops the second before it cuts a name of the first; and where there is not the room for one there
 * is the result alone, with its name last (briefOf()). What is heard goes up the whole chain, a
 * sentence for each parent. Both are made of the same sentences, so they cannot contradict each other.
 *
 * Nothing it says of a parent calls the chain ended by its state alone: whoever is marked goes on, whatever their rule does
 * (Standing.stops).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/simwords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill, fillCount } from "./strings";
const HOLDER = /([“„«"]?)\{\$a->(\w+)\}([”“»"]?)/;
const named = /* @__PURE__ */ __name((text) => [{ text, name: true }], "named");
const compose = /* @__PURE__ */ __name((template, values) => template.split(HOLDER).flatMap((piece, at, all) => {
  if (at % 4 === 0) {
    return [{ text: piece, name: false }];
  }
  if (at % 4 !== 2) {
    return [];
  }
  const [value, open, close] = [values[piece] ?? "", all[at - 1], all[at + 1]];
  if (typeof value !== "string" && value.length === 1 && value[0].name) {
    return [{ ...value[0], quotes: [open, close] }];
  }
  const words = typeof value === "string" ? [{ text: value, name: false }] : value;
  return [{ text: open, name: false }, ...words, { text: close, name: false }];
}).filter(({ text }) => text !== ""), "compose");
const saidOf = /* @__PURE__ */ __name((sentences) => sentences.filter((words) => words !== null), "saidOf");
const inTurn = /* @__PURE__ */ __name((sentences) => saidOf(sentences).flatMap((words, at) => at === 0 ? words : [{ text: " ", name: false }, ...words]), "inTurn");
const plain = /* @__PURE__ */ __name((words) => words.map(({ text, quotes: [open, close] = ["", ""], before = "" }) => `${before}${open}${text}${close}`).join(""), "plain");
const plainAll = /* @__PURE__ */ __name((sentences) => plain(inTurn(sentences)), "plainAll");
const COUNTS = { children: "hubv2_sim_children", points: "hubv2_sim_points" };
const countOf = /* @__PURE__ */ __name((labels, { of, have, need }) => {
  const key = need === 1 ? `${COUNTS[of]}_one` : COUNTS[of];
  return plain(compose(labels[key], { have: String(have), need: String(need) }));
}, "countOf");
const isWaiting = /* @__PURE__ */ __name((standing) => standing.state === "waits" && !isLacking(standing), "isWaiting");
const isLacking = /* @__PURE__ */ __name(({ state, have, need, missing }) => state === "waits" && missing.length > 0 && have >= need, "isLacking");
const lacks = /* @__PURE__ */ __name((labels, standing, nameOf) => {
  const { missing } = standing;
  if (!isLacking(standing)) {
    return null;
  }
  const name = missing.length === 1 ? nameOf(missing[0]) : "";
  return name === "" ? [{ text: fillCount(labels, "hubv2_sim_missing", missing.length), name: false }] : compose(labels.hubv2_sim_missingone, { name: named(name) });
}, "lacks");
const DOES = {
  completes: "hubv2_sim_does_complete",
  weak: "hubv2_sim_does_weak",
  review: "hubv2_sim_does_review",
  evidence: "hubv2_sim_does_evidence",
  nothing: "hubv2_sim_does_nothing",
  never: "hubv2_sim_does_never"
};
const UNKNOWN = {
  rule: "hubv2_sim_unknown_rule",
  children: "hubv2_sim_unknown_children",
  scale: "hubv2_sim_unknown_scale"
};
const unknownOf = /* @__PURE__ */ __name(({ unknown, outcome }) => unknown === "rule" && outcome !== "complete" ? "hubv2_sim_unknown_met" : UNKNOWN[unknown ?? "rule"], "unknownOf");
const COUNTED = ["completes", "weak", "review", "evidence", "never"];
const doesOf = /* @__PURE__ */ __name((labels, standing, nameOf) => {
  const { state, value } = standing;
  const count = countOf(labels, standing);
  if (state === "waits") {
    const lacking = lacks(labels, standing, nameOf);
    return compose(labels.hubv2_sim_does_wait, { count: lacking ? [{ text: count, name: false }, ...lacking] : count });
  }
  if (state === "unjudged") {
    return [{ text: labels[unknownOf(standing)], name: false }];
  }
  const does = compose(labels[DOES[state]], { value: named(value) });
  return COUNTED.includes(state) ? [...does, { text: ` (${count})`, name: false }] : does;
}, "doesOf");
const stepWords = /* @__PURE__ */ __name((labels, { kind, id, marked, standing }, from, nameOf) => {
  if (kind === "top" || id === null) {
    return null;
  }
  const name = named(nameOf(id));
  if (kind === "uncounted") {
    return compose(labels.hubv2_sim_uncounted, { name, child: named(nameOf(from)) });
  }
  if (marked) {
    return standing ? compose(labels.hubv2_sim_markedrule, { name, does: doesOf(labels, standing, nameOf) }) : compose(labels.hubv2_sim_markedalone, { name });
  }
  if (!standing) {
    return compose(labels.hubv2_sim_norule, { name });
  }
  if (standing.stops) {
    return compose(labels.hubv2_sim_stops, { name, does: doesOf(labels, standing, nameOf) });
  }
  const count = countOf(labels, standing);
  if (standing.state === "completes") {
    return compose(labels.hubv2_sim_completes, { name, count });
  }
  const lacking = lacks(labels, standing, nameOf);
  if (standing.state === "waits" && !lacking) {
    return compose(labels.hubv2_sim_waits, { name, count });
  }
  return lacking ? compose(labels.hubv2_sim_lacks, { name, count: [{ text: count, name: false }, ...lacking] }) : compose(labels.hubv2_sim_never, { name, count });
}, "stepWords");
const resultOf = /* @__PURE__ */ __name((mark, sim, steps) => ({ mark, steps, own: sim.standingOf(mark.id) }), "resultOf");
const ownWords = /* @__PURE__ */ __name((labels, { mark, own }, nameOf) => own && compose(labels.hubv2_sim_own, { name: named(nameOf(mark.id)), does: doesOf(labels, own, nameOf) }), "ownWords");
const chainWords = /* @__PURE__ */ __name((labels, result, nameOf) => {
  const { mark, steps } = result;
  if (steps[0]?.kind === "top") {
    return inTurn([ownWords(labels, result, nameOf), compose(labels.hubv2_sim_top, { name: named(nameOf(mark.id)) })]);
  }
  return inTurn([
    ownWords(labels, result, nameOf),
    ...steps.map((step, at) => stepWords(labels, step, steps[at - 1]?.id ?? mark.id, nameOf))
  ]);
}, "chainWords");
const heardOf = /* @__PURE__ */ __name((labels, result, nameOf) => {
  const { mark } = result;
  return [
    fill(mark.on ? labels.hubv2_sim_marked : labels.hubv2_sim_unmarked, nameOf(mark.id)),
    plain(chainWords(labels, result, nameOf))
  ].join(" ");
}, "heardOf");
const newsOf = /* @__PURE__ */ __name((steps) => {
  const before = steps.findIndex(({ marked }) => marked);
  const news = before === -1 ? steps : steps.slice(0, before + 1);
  const last = news[news.length - 1];
  return { last, done: news.filter(({ goes, marked }) => goes && !marked), ends: last?.marked || last?.standing?.stops === true };
}, "newsOf");
const drawnOf = /* @__PURE__ */ __name((labels, result, nameOf) => {
  const { mark, steps } = result;
  const { last, done, ends } = newsOf(steps);
  if (!last || done.length === 0) {
    const only = last && stepWords(labels, last, mark.id, nameOf);
    return saidOf([only ?? compose(labels.hubv2_sim_top, { name: named(nameOf(mark.id)) }), ownWords(labels, result, nameOf)]);
  }
  const [highest, more] = [done[done.length - 1], done.length - 1];
  const completes = more === 0 ? stepWords(labels, highest, mark.id, nameOf) : compose(labels.hubv2_sim_completesmore, { name: named(nameOf(highest.id)), more: String(more) });
  const end = stepWords(labels, last, highest.id, nameOf);
  return saidOf([...ends ? [end, completes] : [completes, last === highest ? null : end], ownWords(labels, result, nameOf)]);
}, "drawnOf");
const outcomeOf = /* @__PURE__ */ __name((labels, { kind, marked, standing }) => {
  if (marked && !standing) {
    return labels.hubv2_sim_card_marked;
  }
  if (kind === "rule" && standing) {
    const [first, second] = cardWords(labels, standing).line;
    const count = countOf(labels, standing);
    if (isWaiting(standing)) {
      return fill(labels.hubv2_sim_card_sofar, count);
    }
    return second === void 0 || standing.state === "nothing" ? first : `${first} (${second})`;
  }
  return kind === "uncounted" ? labels.hubv2_sim_brief_uncounted : labels.hubv2_sim_brief_norule;
}, "outcomeOf");
const briefOf = /* @__PURE__ */ __name((labels, { mark, steps }, nameOf) => {
  const { last, done, ends } = newsOf(steps);
  const told = ends || done.length === 0 ? last : done[done.length - 1];
  const words = told && told.kind !== "top" ? outcomeOf(labels, told) : labels.hubv2_sim_brief_top;
  return [{ text: words, name: false }, { text: nameOf(told?.id ?? mark.id), name: true, quotes: ["\u201C", "\u201D"], before: " \xB7 " }];
}, "briefOf");
const keptWords = /* @__PURE__ */ __name((labels, all, there) => inTurn([
  there > 0 ? [{ text: fillCount(labels, "hubv2_sim_kept", there), name: false }] : null,
  all > there ? [{ text: fillCount(labels, "hubv2_sim_keptaway", all - there), name: false }] : null
]), "keptWords");
const hintWords = /* @__PURE__ */ __name((labels, name, keys) => {
  if (name === null) {
    return [{ text: keys ? labels.hubv2_sim_startkeys : labels.hubv2_sim_start, name: false }];
  }
  return compose(keys ? labels.hubv2_sim_startofkeys : labels.hubv2_sim_startof, { name: named(name) });
}, "hintWords");
const LEADS = {
  completes: "hubv2_sim_card_complete",
  review: "hubv2_sim_card_review",
  evidence: "hubv2_sim_card_evidence",
  nothing: "hubv2_sim_card_nothing",
  never: "hubv2_lens_rule_cannotfire",
  unjudged: "hubv2_sim_card_unknown"
};
const leadOf = /* @__PURE__ */ __name((labels, standing) => {
  const { state, value } = standing;
  if (state === "waits") {
    return isLacking(standing) ? labels.hubv2_sim_card_lacks : "";
  }
  return state === "weak" ? fill(labels.hubv2_sim_card_weak, value) : labels[LEADS[state]];
}, "leadOf");
const cardWords = /* @__PURE__ */ __name((labels, standing) => {
  const { state, of, have, need, marked } = standing;
  const counts = state !== "unjudged" && need > 0;
  const count = counts ? countOf(labels, standing) : "";
  const lead = marked ? labels.hubv2_sim_card_marked : leadOf(labels, standing);
  const kept = of === "points" ? fill(labels.hubv2_sim_pointsunit, `${have}/${need}`) : `${have}/${need}`;
  const far = of === "points" && lead === "" ? fill(labels.hubv2_sim_card_sofar, count) : count;
  const own = marked ? fill(labels.hubv2_sim_card_rule, count) : far;
  return { line: [lead, count === "" ? "" : own].filter((part) => part !== ""), lead, kept: counts ? kept : "" };
}, "cardWords");
const stateWords = /* @__PURE__ */ __name((labels, standing) => {
  const { line, lead } = cardWords(labels, standing);
  return standing.marked || standing.state === "completes" ? line.filter((part) => part !== lead) : line;
}, "stateWords");
const NAMED = 5;
const itsWords = /* @__PURE__ */ __name((labels, standing, nameOf) => {
  const names = standing.missing.map(nameOf);
  const told = names.length === 1 && isLacking(standing);
  const list = names.length > 0 && names.length <= NAMED && !names.includes("") && !told && standing.state !== "nothing";
  return inTurn([
    compose(labels.hubv2_sim_its, { does: doesOf(labels, standing, nameOf) }),
    list ? compose(labels.hubv2_sim_lacking, { names: names.flatMap((name, at) => [...at === 0 ? [] : [{ text: ", ", name: false }], { text: `\u201C${name}\u201D`, name: true }]) }) : null
  ]);
}, "itsWords");
export {
  briefOf,
  cardWords,
  chainWords,
  countOf,
  doesOf,
  drawnOf,
  heardOf,
  hintWords,
  isLacking,
  itsWords,
  keptWords,
  plain,
  plainAll,
  resultOf,
  stateWords
};
//# sourceMappingURL=simwords.dev.js.map
