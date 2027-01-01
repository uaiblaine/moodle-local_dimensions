var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map shows of the network of relations (network.ts): a card for each related competency whose name is known, what each
 * says of itself in place of the level and the parent that are not drawn, and the walk of the keyboard.
 *
 * A competency is known by the tree or by what the network read beside it (usenetwork.ts). Those on it are drawn together the first
 * time, and from then on each as it is known. The tree the cards are drawn from is the workspace's own with what was read beside
 * it: it is for the names of these cards alone, since it does not say who is above one that the real one lacks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/networkview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { competencyKey } from "./graph";
import { survivorKey } from "./keynav";
import { networkLayout } from "./network";
import { fill, fillCount, fillObject } from "./strings";
import { ROOT, ancestors } from "./tree";
const NAMED = 3;
const aboveOf = /* @__PURE__ */ __name((id, { tree, paths }) => tree.nodes[id] ? ancestors(tree, id) : paths.get(id) ?? [], "aboveOf");
const isUnder = /* @__PURE__ */ __name((id, other, { tree, of, paths }) => {
  const read = tree.nodes[id] ? null : of(id);
  return id === other || (read?.status === "read" ? read.pathids : aboveOf(id, { tree, paths })).includes(other);
}, "isUnder");
const goneWith = /* @__PURE__ */ __name((ids, facts) => [...ids, ...[...facts.paths.keys()].filter((id) => ids.some((other) => isUnder(id, other, facts)))], "goneWith");
const pairsLeft = /* @__PURE__ */ __name((pairs, gone) => {
  const left = pairs.filter((pair) => !pair.some((id) => gone.has(id)));
  return left.length === pairs.length ? pairs : left;
}, "pairsLeft");
const successorOf = /* @__PURE__ */ __name(({ order, pairs }, id, gone) => {
  const stay = new Set(pairsLeft(pairs, gone).flat());
  const walk = order.filter((item) => stay.has(item.id));
  return walk.length > 0 ? survivorKey(order, walk, competencyKey(id)) : null;
}, "successorOf");
const wantedOf = /* @__PURE__ */ __name((ids, facts) => [.../* @__PURE__ */ new Set([...ids, ...ids.flatMap((id) => aboveOf(id, facts).slice(0, 1))])], "wantedOf");
const knownOf = /* @__PURE__ */ __name(({ ids, pairs }, { tree, of }) => {
  const isKnown = /* @__PURE__ */ __name((id) => tree.nodes[id] !== void 0 || of(id).status === "read", "isKnown");
  const joined = new Set(pairs.filter((pair) => pair.every(isKnown)).flat());
  const unknown = ids.filter((id) => !tree.nodes[id]).map((id) => of(id).status);
  return {
    ids: ids.filter((id) => joined.has(id)),
    waits: unknown.some((status) => status === "unread" || status === "reading"),
    lost: unknown.includes("lost")
  };
}, "knownOf");
const relatedWords = /* @__PURE__ */ __name((labels, names, count) => {
  const told = names.slice(0, NAMED);
  const more = Math.max(count, names.length) - told.length;
  if (told.length === 0) {
    return more > 0 ? fillCount(labels, "hubv2_outline_related", more) : "";
  }
  return more > 0 ? fillObject(labels.hubv2_network_relatedmore, { names: told.join(", "), more: String(more) }) : fill(labels.hubv2_a11y_related, told.join(", "));
}, "relatedWords");
const drawNetwork = /* @__PURE__ */ __name((items, ids, facts) => {
  const { labels, of, counts } = facts;
  const has = new Set(ids);
  const pairs = items.pairs.filter((pair) => pair.every((id) => has.has(id)));
  const { boxes, columns } = networkLayout(ids, pairs);
  const nodes = { ...facts.tree.nodes };
  wantedOf(ids, facts).forEach((id) => {
    const read = of(id);
    if (!nodes[id] && read.status === "read") {
      nodes[id] = read.node;
    }
  });
  const tree = { ...facts.tree, nodes };
  const beside = new Map(ids.map((id) => [id, []]));
  pairs.forEach(([a, b]) => {
    beside.get(a).push(b);
    beside.get(b).push(a);
  });
  const walked = columns.map((group) => group.flat());
  const places = new Map(walked.flat().map((id, at) => [id, at]));
  beside.forEach((others) => others.sort((one, other) => places.get(one) - places.get(other)));
  const cards = new Map(walked.flatMap((group, at) => group.map((id) => {
    const [domain] = aboveOf(id, facts);
    const others = beside.get(id);
    return [id, {
      domain: domain === void 0 ? "" : nodes[domain]?.shortname ?? "",
      outside: items.outside.has(id),
      where: items.outside.has(id) ? labels.hubv2_network_outside : "",
      related: relatedWords(labels, others.map((other) => nodes[other].shortname), counts.get(id) ?? 0),
      group: fillObject(labels.hubv2_network_group, { position: String(at + 1), total: String(walked.length) })
    }];
  })));
  return {
    boxes,
    columns,
    pairs,
    beside,
    cards,
    tree,
    items: walked.flat().map((id) => {
      const above = aboveOf(id, facts);
      return { kind: "competency", id, parent: above.at(-1) ?? ROOT, depth: above.length + 1 };
    }),
    order: walked.flatMap((group) => group.map((id, at) => ({
      key: competencyKey(id),
      parent: null,
      kind: "competency",
      id,
      expandable: false,
      expanded: false,
      beside: beside.get(id).map(competencyKey),
      ...at === 0 ? { block: true } : {}
    })))
  };
}, "drawNetwork");
const sideOf = /* @__PURE__ */ __name(({ columns, beside, boxes }, id, right, last) => {
  const related = beside.get(id) ?? [];
  if (last && last.at === id && last.right !== right && related.includes(last.from)) {
    return last.from;
  }
  const group = columns.find((one) => one.some((column2) => column2.includes(id)));
  const column = group?.[group.findIndex((one) => one.includes(id)) + (right ? 1 : -1)] ?? [];
  const own = boxes[competencyKey(id)]?.y;
  return column.filter((other) => related.includes(other)).map((other) => ({ other, y: boxes[competencyKey(other)].y })).sort((one, two) => Math.abs(one.y - own) - Math.abs(two.y - own) || one.y - two.y)[0]?.other ?? null;
}, "sideOf");
const centreAfter = /* @__PURE__ */ __name((centre, pairs, before) => {
  if (centre === null || !before || pairs.some((pair) => pair.includes(centre))) {
    return centre;
  }
  const related = new Set(pairs.flat());
  const near = before.pairs.filter((pair) => pair.includes(centre)).flat();
  return [...near, ...before.ids].find((id) => related.has(id)) ?? centre;
}, "centreAfter");
export {
  centreAfter,
  drawNetwork,
  goneWith,
  isUnder,
  knownOf,
  pairsLeft,
  relatedWords,
  sideOf,
  successorOf,
  wantedOf
};
//# sourceMappingURL=networkview.dev.js.map
