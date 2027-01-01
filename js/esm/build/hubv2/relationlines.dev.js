var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Which relations the map draws, between which cards, and the one a press is on.
 *
 * At rest they are the current card's; under the lens, and while a press relates two, all of the structure's, but for a structure
 * with so many that the map would be slow, and on a board (drawsAll()): then those of the current card and of the one chosen. A
 * relation whose end is not drawn leads to the nearest card above it that is, so a closed branch hides none: those that then join
 * the same two cards are one line, which knows how many it stands for. A pair with both ends drawn is always a line of its own.
 *
 * What is drawn of a line depends on the cards' places too, so that comes after (placeLines()). A crowd of lines is drawn thin and
 * without dashes, which is what a browser takes long for, and as one path (crowdOf()): an element for each is what it takes longest
 * for.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationlines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { EDGE, FRAMEWORK_ID, competencyKey } from "./graph";
import { curveOf, distanceTo, endEdge, lanesOf } from "./relationline";
const LINES_MAX = 400;
const LINKS_MAX = 5e3;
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
const drawsAll = /* @__PURE__ */ __name((all, lens, linking, way = "columns") => way === "network" || way === "columns" && (lens || linking && (all?.length ?? 0) <= LINKS_MAX), "drawsAll");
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
const lanesIn = /* @__PURE__ */ __name((lines, boxes, rtl) => {
  const columns = /* @__PURE__ */ new Map();
  lines.forEach(({ key, from, to }) => {
    const [a, b] = [boxes[from], boxes[to]];
    const edge = endEdge(a, rtl);
    if (from !== to && edge === endEdge(b, rtl)) {
      columns.set(edge, [...columns.get(edge) ?? [], { key, from: a.y, to: b.y }]);
    }
  });
  return new Map([...columns.values()].flatMap((arcs) => [...lanesOf(arcs)]));
}, "lanesIn");
const placeLines = /* @__PURE__ */ __name((lines, boxes, rtl) => {
  const known = lines.filter(({ from, to }) => boxes[from] && boxes[to]);
  const last = Object.values(boxes).map((box) => endEdge(box, rtl)).reduce((most, edge) => rtl ? Math.min(most, edge) : Math.max(most, edge), rtl ? Infinity : -Infinity);
  const lanes = known.length > LINES_MAX ? null : lanesIn(known, boxes, rtl);
  return known.map((line, index) => ({
    ...line,
    curve: curveOf(boxes[line.from], boxes[line.to], {
      rtl,
      away: line.away,
      followed: endEdge(boxes[line.from], rtl) !== last,
      lane: lanes ? lanes.get(line.key) ?? 0 : index % 3
    })
  }));
}, "placeLines");
const besideCards = /* @__PURE__ */ __name((lines, boxes, rtl) => {
  const [from, to] = Object.values(boxes).reduce(
    ([least, most], { x, width }) => [Math.min(least, x), Math.max(most, x + width)],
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
const isOf = /* @__PURE__ */ __name(({ pairs }, ids) => ids.some((id) => id !== null && pairs.some((pair) => pair.includes(id))), "isOf");
const isOut = /* @__PURE__ */ __name(({ pairs }, out) => pairs.length === 1 && out.has(pairName(...pairs[0])), "isOut");
const ownLines = /* @__PURE__ */ __name((lines, { current, first = null, out }) => lines.length > LINES_MAX ? lines.filter((line) => isOf(line, [current, first]) || isOut(line, out)) : lines, "ownLines");
const crowdOf = /* @__PURE__ */ __name((lines, facts) => {
  if (lines.length <= LINES_MAX) {
    return null;
  }
  const own = new Set(ownLines(lines, facts));
  const rest = lines.filter((line) => !own.has(line));
  const pathOf = /* @__PURE__ */ __name((away) => rest.filter((line) => line.away === away).map(({ curve }) => curve.path).join(""), "pathOf");
  return { drawn: pathOf(false), away: pathOf(true) };
}, "crowdOf");
const lineEdges = /* @__PURE__ */ __name((lines, facts) => ownLines(lines, facts).map((line) => {
  const { key, from, to, away, curve } = line;
  const looks = [
    [true, "local-dimensions-hubv2-edge-relation"],
    [away, "local-dimensions-hubv2-edge-relation--away"],
    // In a crowd the lines of the current card, and of the one chosen, keep their look.
    [isOf(line, [facts.current, facts.first ?? null]), "local-dimensions-hubv2-edge-relation--own"],
    [isOut(line, facts.out), "local-dimensions-hubv2-edge-relation--out"]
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
  crowdOf,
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
