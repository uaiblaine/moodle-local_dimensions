var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which relations the map draws, between which cards, and the one a press is on.
 *
 * At rest they are the current card's; under the lens, and while a press relates two, all of the structure's, but for a structure
 * with so many that the map would be slow (drawsAll()): then those of the current card and of the one chosen. A relation whose end
 * is not drawn leads to the nearest card above it that is, so a closed branch hides none: those that then join the same two cards
 * are one line, which knows how many it stands for. A pair with both ends drawn is always a line of its own.
 *
 * What is drawn of a line depends on the cards' places too, so that comes after (placeLines()). A crowd of lines is drawn thin and
 * without dashes, which is what a browser takes long for.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationlines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CARD, EDGE, FRAMEWORK_ID, competencyKey } from "./graph";
import { curveOf, distanceTo, lanesOf } from "./relationline";
const LINES_MAX = 400;
const LINKS_MAX = 1500;
const REACH = 12;
const pairOf = /* @__PURE__ */ __name((one, other) => one < other ? [one, other] : [other, one], "pairOf");
const currentFirst = /* @__PURE__ */ __name((pair, current) => pair[1] === current ? [pair[1], pair[0]] : pair, "currentFirst");
const pairsShown = /* @__PURE__ */ __name(({ all, lens, first = null, current, related }) => {
  const own = current === null || related === null ? [] : related.filter((id) => id !== current).map((id) => pairOf(current, id));
  if (all === null || !lens && first === null) {
    return own;
  }
  const others = current !== null && related !== null ? all.filter(([a, b]) => a !== current && b !== current) : all;
  return [...lens ? others : others.filter((pair) => pair.includes(first)), ...own];
}, "pairsShown");
const drawsAll = /* @__PURE__ */ __name((all, lens, linking) => lens || linking && (all?.length ?? 0) <= LINKS_MAX, "drawsAll");
const relatedOf = /* @__PURE__ */ __name((id, facts) => id === null ? /* @__PURE__ */ new Set() : new Set(pairsShown({ ...facts, lens: true }).filter((pair) => pair.includes(id)).map(([a, b]) => a === id ? b : a)), "relatedOf");
const endOf = /* @__PURE__ */ __name((id, { drawn, above }) => {
  if (drawn.has(id)) {
    return competencyKey(id);
  }
  const near = [...above(id) ?? []].reverse().find((other) => drawn.has(other));
  return near === void 0 ? FRAMEWORK_ID : competencyKey(near);
}, "endOf");
const relationLines = /* @__PURE__ */ __name((pairs, facts) => {
  const lines = /* @__PURE__ */ new Map();
  const ends = /* @__PURE__ */ new Map();
  const cardOf = /* @__PURE__ */ __name((id) => {
    const known = ends.get(id) ?? endOf(id, facts);
    ends.set(id, known);
    return known;
  }, "cardOf");
  pairs.forEach((pair) => {
    const [a, b] = pair;
    const [from, to] = [cardOf(a), cardOf(b)];
    const away = !facts.drawn.has(a) || !facts.drawn.has(b);
    const key = away ? [from, to].sort().join("~") : `${a}-${b}`;
    const line = lines.get(key);
    if (line) {
      line.pairs.push(pair);
    } else {
      lines.set(key, { key, from, to, pairs: [pair], away });
    }
  });
  return [...lines.values()];
}, "relationLines");
const boxAt = /* @__PURE__ */ __name((at) => ({ ...at, ...CARD }), "boxAt");
const lanesIn = /* @__PURE__ */ __name((lines, positions) => {
  const columns = /* @__PURE__ */ new Map();
  lines.forEach(({ key, from, to }) => {
    const [a, b] = [positions[from], positions[to]];
    if (from !== to && a.x === b.x) {
      columns.set(a.x, [...columns.get(a.x) ?? [], { key, from: a.y, to: b.y }]);
    }
  });
  return new Map([...columns.values()].flatMap((arcs) => [...lanesOf(arcs)]));
}, "lanesIn");
const placeLines = /* @__PURE__ */ __name((lines, positions, rtl) => {
  const known = lines.filter(({ from, to }) => positions[from] && positions[to]);
  const columns = [...new Set(Object.values(positions).map(({ x }) => x))].sort((a, b) => rtl ? b - a : a - b);
  const last = columns[columns.length - 1];
  const lanes = known.length > LINES_MAX ? null : lanesIn(known, positions);
  return known.map((line, index) => ({
    ...line,
    curve: curveOf(boxAt(positions[line.from]), boxAt(positions[line.to]), {
      rtl,
      away: line.away,
      followed: positions[line.from].x !== last,
      lane: lanes ? lanes.get(line.key) ?? 0 : index % 3
    })
  }));
}, "placeLines");
const besideCards = /* @__PURE__ */ __name((lines, positions, rtl) => {
  const [from, to] = Object.values(positions).reduce(
    ([least, most], { x }) => [Math.min(least, x), Math.max(most, x + CARD.width)],
    [Infinity, -Infinity]
  );
  const over = lines.reduce((most, { curve: { middle } }) => Math.max(most, rtl ? from - middle.x : middle.x - to), 0);
  return { cards: Math.max(0, to - from), over };
}, "besideCards");
const linesAt = /* @__PURE__ */ __name((point, lines, reach) => lines.filter(({ curve: { box } }) => point.x >= box.x - reach && point.x <= box.x + box.width + reach && point.y >= box.y - reach && point.y <= box.y + box.height + reach).map(({ key, curve }) => ({ key, far: distanceTo(point, curve) })).filter(({ far }) => far <= reach).sort((one, other) => one.far - other.far).map(({ key }) => key), "linesAt");
const loneLine = /* @__PURE__ */ __name((pair) => ({
  key: pairName(...pair),
  from: competencyKey(pair[0]),
  to: competencyKey(pair[1]),
  pairs: [pair],
  away: false,
  curve: {
    path: "",
    middle: { x: 0, y: 0 },
    bends: [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }],
    box: { x: 0, y: 0, width: 0, height: 0 }
  }
}), "loneLine");
const linesOf = /* @__PURE__ */ __name((id, lines) => lines.filter(({ pairs }) => pairs.some((pair) => pair.includes(id))).sort((one, other) => one.curve.middle.y - other.curve.middle.y).map(({ key }) => key), "linesOf");
const pairName = /* @__PURE__ */ __name((one, other) => pairOf(one, other).join("-"), "pairName");
const lineEdges = /* @__PURE__ */ __name((lines, { current, first = null, out }) => lines.map((line) => {
  const { key, from, to, pairs, away, curve } = line;
  const looks = [
    [true, "local-dimensions-hubv2-edge-relation"],
    [away, "local-dimensions-hubv2-edge-relation--away"],
    // In a crowd the lines of the current card, and of the one chosen, keep their look.
    [
      [current, first].some((id) => id !== null && pairs.some((pair) => pair.includes(id))),
      "local-dimensions-hubv2-edge-relation--own"
    ],
    [pairs.length === 1 && out.has(pairName(...pairs[0])), "local-dimensions-hubv2-edge-relation--out"]
  ];
  return {
    id: `l-${key}`,
    source: from,
    target: to,
    type: "relation",
    data: { path: curve.path },
    className: looks.filter(([on]) => on).map(([, look]) => look).join(" "),
    ...EDGE
  };
}), "lineEdges");
export {
  LINES_MAX,
  LINKS_MAX,
  REACH,
  besideCards,
  currentFirst,
  drawsAll,
  endOf,
  lineEdges,
  linesAt,
  linesOf,
  loneLine,
  pairName,
  pairOf,
  pairsShown,
  placeLines,
  relatedOf,
  relationLines
};
//# sourceMappingURL=relationlines.dev.js.map
