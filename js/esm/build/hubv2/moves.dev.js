var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Every move of a competency ends here: read, decide, write, read again, and say what is so.
 *
 * Three facts of core make the shape (tests/local/core_move_facts_test.php holds them). It accepts a parent inside the
 * competency and breaks the branch up, so the target is refused from the path read just before, never from the tree on
 * screen. It empties the rule of both parents on every change of parent, so a rule nobody was told about ends in a
 * question. And a move is many calls with no lock around them, so where the competency ended is read, never computed:
 * the tree is given what the last reading said, and nothing before it.
 *
 * What the tree shows only suggests where to look. Where the competency stood, its neighbours, the rules and the path come
 * from the readings, which an Undo needs as well: it gives back a place the server told, not one the page remembered.
 *
 * The three things that leave this module (a reading, a request of core's calls, a wait) are given to it, so Jest runs whole
 * moves against a copy of core. It says nothing to anybody: it answers with an outcome, and the workspace has the words.
 *
 * @module     local_dimensions/hubv2/moves
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { AROUND, NOBODY, PAGE_MAX, gaps, indexIn, requestsOf, standIn, stepsTo, withPage, withoutMoving } from "./movesteps";
import { ROOT } from "./tree";
import { placeBack, standsStill } from "./undo";
const LEAST_ROWS = 25;
const SETTLE_WAIT = 2e3;
const SETTLE_READINGS = 3;
const STOPPED = Symbol("stopped");
const isRefusal = /* @__PURE__ */ __name((error) => typeof error === "object" && error !== null && ("errorcode" in error || "error" in error && !(error instanceof Error)), "isRefusal");
const GONE = ["framework_gone", "invalidrecordunknown", "invalidrecord", "invalidcoursemodule"];
const isGone = /* @__PURE__ */ __name((error) => isRefusal(error) && GONE.includes(String(error.errorcode)), "isGone");
const reasonOf = /* @__PURE__ */ __name((error) => {
  const { message, error: whole, exception } = error ?? {};
  return [message, exception?.message, whole].find((words) => typeof words === "string") ?? "";
}, "reasonOf");
const askFrom = /* @__PURE__ */ __name((tree, id, from, place, agreed) => ({
  id,
  from,
  place,
  agreed,
  hint: tree.branches[from]?.ids.indexOf(id) ?? -1,
  drawn: { from: tree.branches[from]?.ids.length ?? 0, to: tree.branches[place.parent]?.ids.length ?? 0 }
}), "askFrom");
const moveAsk = /* @__PURE__ */ __name((tree, id, place, agreed = []) => {
  const node = tree.nodes[id];
  return node ? askFrom(tree, id, node.parentid, place, agreed) : null;
}, "moveAsk");
const undoAsk = /* @__PURE__ */ __name((tree, record) => {
  const { id, was, at } = record;
  const { parent, index: position, after, before } = was;
  return { ...askFrom(tree, id, at.parent, { parent, position, after, before }, []), hint: at.index, back: record };
}, "undoAsk");
const resolvePlace = /* @__PURE__ */ __name((place, others) => {
  if (place.position === "last" || place.position === 0) {
    return place.position === 0 ? 0 : others.total;
  }
  const complete = Object.keys(others.at).length >= others.total;
  for (const [neighbour, offset] of [[place.after, 1], [place.before, 0]]) {
    const found = indexIn(others, neighbour);
    if (found >= 0) {
      return found + offset;
    }
    if (neighbour !== null && !complete) {
      return null;
    }
  }
  return Math.min(place.position, others.total);
}, "resolvePlace");
const placeOf = /* @__PURE__ */ __name((ask, others) => ask.back ? placeBack(ask.back.was, others) : resolvePlace(ask.place, others), "placeOf");
const erasedRules = /* @__PURE__ */ __name((ask, fresh) => {
  if (ask.from === ask.place.parent) {
    return [];
  }
  return [[ask.from, "old"], [ask.place.parent, "new"]].flatMap(([id, side]) => {
    const node = fresh.parents[id]?.node;
    return node?.ruletype ? [{ id, shortname: node.shortname, side }] : [];
  });
}, "erasedRules");
const decide = /* @__PURE__ */ __name((ask, fresh) => {
  const { id, from, place, agreed, back } = ask;
  const missing = [.../* @__PURE__ */ new Set([from, place.parent])].filter((parent) => parent !== ROOT && !fresh.parents[parent]?.found);
  const { node } = fresh.moved;
  if (!fresh.moved.found || !node) {
    return { kind: "gone", what: "competency", remove: fresh.readable ? [id, ...missing] : [] };
  }
  if (missing.includes(place.parent)) {
    return { kind: "gone", what: "parent", remove: [place.parent] };
  }
  if (node.parentid !== from) {
    return { kind: "elsewhere" };
  }
  if (place.parent === id || fresh.parents[place.parent]?.pathids?.includes(id)) {
    return { kind: "inside" };
  }
  const was = standIn(from, fresh.from, id);
  const others = withoutMoving(fresh.to, id);
  const position = placeOf(ask, others);
  if (was === null || position === null) {
    return { kind: "lost" };
  }
  if (back && !standsStill(back.at, was)) {
    return { kind: "elsewhere" };
  }
  const rules = erasedRules(ask, fresh);
  if (rules.some((rule) => !agreed.includes(rule.id))) {
    return { kind: "ask", rules };
  }
  const calls = stepsTo(was, { parent: place.parent, position, others: others.total });
  return calls.length === 0 ? { kind: "same" } : { kind: "send", calls, flight: { ask, was, position, rules } };
}, "decide");
const whileWanted = /* @__PURE__ */ __name((deps) => {
  const check = /* @__PURE__ */ __name(() => {
    if (deps.live && !deps.live()) {
      throw STOPPED;
    }
  }, "check");
  const held = /* @__PURE__ */ __name((ask) => async (...args) => {
    check();
    try {
      return await ask(...args);
    } finally {
      check();
    }
  }, "held");
  return { read: held(deps.read), send: held(deps.send), wait: held(deps.wait) };
}, "whileWanted");
const withPages = /* @__PURE__ */ __name((leaves, asks, pages) => asks.reduce((next, { parent, from }, index) => {
  const known = next[parent] ?? { siblings: NOBODY, nodes: {} };
  const page = pages[index];
  return { ...next, [parent]: {
    siblings: withPage(known.siblings, from, page),
    nodes: { ...known.nodes, ...Object.fromEntries(page.items.map((item) => [item.id, item])) }
  } };
}, leaves), "withPages");
const siblingsOf = /* @__PURE__ */ __name((leaves, parent) => leaves[parent]?.siblings ?? NOBODY, "siblingsOf");
const firstRows = /* @__PURE__ */ __name((parent, count) => gaps(parent, { at: {}, total: count }), "firstRows");
const isReadable = /* @__PURE__ */ __name((reading) => reading.nodes.some((answer) => answer.found) || reading.pages.some((page) => page.total > 0), "isReadable");
const readBefore = /* @__PURE__ */ __name(async (ask, deps) => {
  const { id, from, place, hint } = ask;
  const to = place.parent;
  const parents = [.../* @__PURE__ */ new Set([from, to])].filter((parent) => parent !== ROOT);
  const own = { parent: from, from: Math.max(0, hint - PAGE_MAX / 2), count: PAGE_MAX };
  const spot = place.position === "last" ? { parent: to, from: 0, count: 1 } : { parent: to, from: Math.max(0, place.position - AROUND), count: 2 * AROUND + 2 };
  const covered = to === from && (place.position === "last" || spot.from >= own.from && spot.from + spot.count <= own.from + own.count);
  const asks = covered ? [own] : [own, spot];
  const reading = await deps.read({ nodes: [id, ...parents], pages: asks });
  const answers = Object.fromEntries(parents.map((parent, index) => [parent, reading.nodes[index + 1]]));
  let leaves = withPages({}, asks, reading.pages);
  const [moved] = reading.nodes;
  if (moved.found && moved.node?.parentid === from) {
    const open = /* @__PURE__ */ new Set();
    if (standIn(from, siblingsOf(leaves, from), id) === null) {
      open.add(from);
    }
    if (placeOf(ask, withoutMoving(siblingsOf(leaves, to), id)) === null) {
      open.add(to);
    }
    const rest = [...open].flatMap((parent) => gaps(parent, siblingsOf(leaves, parent)));
    if (rest.length > 0) {
      leaves = withPages(leaves, rest, (await deps.read({ nodes: [], pages: rest })).pages);
    }
  }
  return {
    moved,
    parents: answers,
    from: siblingsOf(leaves, from),
    to: siblingsOf(leaves, to),
    readable: isReadable(reading)
  };
}, "readBefore");
const look = /* @__PURE__ */ __name(async (ask, rows, deps) => {
  const parents = [...rows.keys()];
  const named = parents.filter((parent) => parent !== ROOT);
  const asks = parents.flatMap((parent) => firstRows(parent, rows.get(parent)));
  const reading = await deps.read({ nodes: [ask.id, ...named], pages: asks });
  const [moved, ...above] = reading.nodes;
  if (!moved.found || !moved.node) {
    return { gone: true, readable: isReadable(reading) };
  }
  const home = moved.node.parentid;
  if (!rows.has(home)) {
    return look(ask, new Map([...rows, [home, LEAST_ROWS]]), deps);
  }
  let leaves = withPages({}, asks, reading.pages);
  const isopen = standIn(home, siblingsOf(leaves, home), ask.id) === null || home === ask.place.parent && placeOf(ask, withoutMoving(siblingsOf(leaves, home), ask.id)) === null;
  if (isopen) {
    const rest = gaps(home, siblingsOf(leaves, home));
    if (rest.length > 0) {
      leaves = withPages(leaves, rest, (await deps.read({ nodes: [], pages: rest })).pages);
    }
  }
  const at = standIn(home, siblingsOf(leaves, home), ask.id);
  if (at === null) {
    throw new Error("");
  }
  return {
    gone: false,
    at,
    others: withoutMoving(siblingsOf(leaves, home), ask.id),
    placed: {
      node: moved.node,
      pathids: moved.pathids ?? [],
      parents: above.flatMap((answer) => answer.found && answer.node ? [answer.node] : []),
      branches: parents.map((parent) => {
        const { siblings, nodes } = leaves[parent];
        const wanted = Math.max(rows.get(parent), parent === home ? at.index + 2 : 0);
        const items = [];
        while (items.length < wanted && siblings.at[items.length] !== void 0) {
          items.push(nodes[siblings.at[items.length]]);
        }
        return { parent, page: { items, total: siblings.total } };
      })
    }
  };
}, "look");
const rowsAfter = /* @__PURE__ */ __name((ask, position) => {
  const { from, place, drawn } = ask;
  const rows = /* @__PURE__ */ new Map([[from, Math.max(drawn.from, LEAST_ROWS)]]);
  return rows.set(place.parent, Math.max(rows.get(place.parent) ?? 0, drawn.to, position + 2, LEAST_ROWS));
}, "rowsAfter");
const isReached = /* @__PURE__ */ __name((ask, sight) => {
  const { place, back } = ask;
  const { at, others } = sight;
  if (at.parent !== place.parent) {
    return false;
  }
  const beside = !back && typeof place.position === "number" && place.position > 0 && (place.after !== null && at.after === place.after || place.before !== null && at.before === place.before);
  return beside || at.index === placeOf(ask, others);
}, "isReached");
const agree = /* @__PURE__ */ __name((first, second) => {
  if (first === null || second === null || first.gone || second.gone) {
    return first !== null && second !== null && first.gone === second.gone;
  }
  return first.at.parent === second.at.parent && first.at.index === second.at.index && first.at.total === second.at.total;
}, "agree");
const tryLook = /* @__PURE__ */ __name(async (flight, deps) => {
  try {
    return await look(flight.ask, rowsAfter(flight.ask, flight.position), deps);
  } catch (error) {
    if (error === STOPPED) {
      throw error;
    }
    return null;
  }
}, "tryLook");
const lookUntilStill = /* @__PURE__ */ __name(async (flight, deps) => {
  let last = null;
  for (let reading = 0; reading < SETTLE_READINGS; reading++) {
    if (reading > 0) {
      await deps.wait(SETTLE_WAIT);
    }
    const sight = await tryLook(flight, deps);
    if (agree(last, sight)) {
      return sight;
    }
    last = sight;
  }
  return null;
}, "lookUntilStill");
const outcomeOf = /* @__PURE__ */ __name((flight, sight, reason) => {
  const { ask, was, rules } = flight;
  if (sight === null) {
    return { kind: "unknown", flight: { ...flight, reason: reason ?? "" }, reason: reason ?? "" };
  }
  if (sight.gone) {
    return { kind: "gone", what: "competency", remove: sight.readable ? [ask.id] : [] };
  }
  const { at, placed } = sight;
  const erased = at.parent === ask.from ? [] : rules;
  const undo = ask.back || erased.length > 0 || at.parent !== ask.place.parent ? null : { id: ask.id, was, at };
  if (isReached(ask, sight)) {
    return { kind: "moved", was, at, rules: erased, undo, placed };
  }
  if (reason !== null && (standsStill(was, at) || at.parent === was.parent && at.index === was.index)) {
    return { kind: "not", reason, placed };
  }
  return { kind: "partly", was, at, rules: erased, undo, placed, reason: reason ?? "" };
}, "outcomeOf");
const sendAll = /* @__PURE__ */ __name(async (id, calls, deps) => {
  const requests = requestsOf(calls);
  let done = 0;
  for (const request of requests) {
    deps.onprogress?.({ done, calls: calls.length, requests: requests.length });
    try {
      await deps.send(id, request);
    } catch (error) {
      if (error === STOPPED) {
        throw error;
      }
      return { error };
    }
    done += request.length;
  }
  return null;
}, "sendAll");
const fly = /* @__PURE__ */ __name(async (flight, calls, deps) => {
  const { ask } = flight;
  const wanted = { ...whileWanted(deps), onprogress: deps.onprogress };
  let failure = await sendAll(ask.id, calls, wanted);
  let sight = failure && !isRefusal(failure.error) ? await lookUntilStill(flight, wanted) : await tryLook(flight, wanted);
  const position = sight && !sight.gone && sight.at.parent === ask.place.parent ? placeOf(ask, sight.others) : null;
  if (!failure && sight && !sight.gone && position !== null && !isReached(ask, sight)) {
    const correction = { ...flight, position };
    failure = await sendAll(ask.id, stepsTo(sight.at, { parent: sight.at.parent, position, others: sight.others.total }), wanted);
    sight = failure && !isRefusal(failure.error) ? await lookUntilStill(correction, wanted) : await tryLook(correction, wanted);
  }
  return outcomeOf(flight, sight, failure ? reasonOf(failure.error) : null);
}, "fly");
const runMove = /* @__PURE__ */ __name(async (ask, deps) => {
  const wanted = whileWanted(deps);
  let flight = null;
  try {
    const fresh = await readBefore(ask, wanted);
    const decision = decide(ask, fresh);
    if (decision.kind === "send") {
      flight = decision.flight;
      deps.onsend?.(flight);
      return await fly(flight, decision.calls, deps);
    }
    if (decision.kind === "elsewhere" || decision.kind === "lost" || decision.kind === "same") {
      const sight = await look(ask, rowsAfter(ask, -1), wanted).catch((error) => {
        if (error === STOPPED) {
          throw error;
        }
        return null;
      });
      return { kind: decision.kind, placed: sight && !sight.gone ? sight.placed : null };
    }
    return decision;
  } catch (error) {
    return error === STOPPED ? { kind: "cancelled", flight } : { kind: "not", reason: reasonOf(error), placed: null };
  }
}, "runMove");
const readAgain = /* @__PURE__ */ __name(async (flight, deps) => {
  try {
    const outcome = outcomeOf(flight, await lookUntilStill(flight, whileWanted(deps)), flight.reason ?? "");
    return "undo" in outcome ? { ...outcome, undo: null } : outcome;
  } catch {
    return { kind: "cancelled", flight };
  }
}, "readAgain");
const offerEvent = /* @__PURE__ */ __name((ask, outcome) => {
  switch (outcome.kind) {
    case "moved":
    case "partly":
      return { kind: "moved", undo: outcome.undo };
    case "unknown":
      return { kind: "moved", undo: null };
    case "cancelled":
      return outcome.flight ? { kind: "moved", undo: null } : { kind: "refused", undoing: ask.back !== void 0 };
    case "ask":
      return { kind: "asked" };
    default:
      return { kind: "refused", undoing: ask.back !== void 0 };
  }
}, "offerEvent");
export {
  SETTLE_READINGS,
  SETTLE_WAIT,
  askFrom,
  decide,
  isGone,
  isRefusal,
  moveAsk,
  offerEvent,
  readAgain,
  reasonOf,
  resolvePlace,
  runMove,
  undoAsk
};
//# sourceMappingURL=moves.dev.js.map
