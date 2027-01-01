var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * From the tree to what React Flow draws: one node per visible competency, the framework at the
 * left, a "load more" node after a partly loaded branch, and the parent-child edges. The lines of the relations are
 * relationlines.ts's. On a board (boardlayout.ts) a card stands in a frame or is a row in one, which says who is under whom, and
 * there is no line of the hierarchy. On the network of relations (networkview.ts) there is no structure's card either, and a card
 * says its domain and whom it is related to.
 *
 * Every edge is drawing only: what an edge says (a parent, a rule, a relation) the nodes and the panel
 * say in words, so each edge is left out of the accessibility tree ({@see EDGE_A11Y}). Every node is a
 * group named with its place in the tree (keynav.nodeName): React Flow's wrapper is an application,
 * which no tree role can cross, so the map says the structure in words and the outline beside it is
 * the workspace's real tree.
 *
 * Pure: the nodes carry plain data, and the components read the callbacks from context.
 *
 * @module     local_dimensions/hubv2/graph
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CARD, layoutTree, mirrorLayout } from "./layout";
import { LAYERS } from "./maplayers";
import { ROOT, ancestors, childrenOf, hasBranch, openParents, visibleItems } from "./tree";
const FRAMEWORK_ID = "f";
const EDGE_A11Y = { ariaRole: "presentation", ariaLabel: null, domAttributes: { "aria-hidden": true } };
const EDGE = { ...EDGE_A11Y, interactionWidth: 0 };
const TREE_EDGE = { ...EDGE, zIndex: LAYERS.tree };
const isNamedFar = /* @__PURE__ */ __name((data) => data.kind === "competency" && (data.far === true || data.place === "head" || data.depth === 1 && data.place !== "network"), "isNamedFar");
const cardCount = /* @__PURE__ */ __name((node, childcount) => node.haschildren ? childcount : null, "cardCount");
const competencyKey = /* @__PURE__ */ __name((id) => `c${id}`, "competencyKey");
const parentKey = /* @__PURE__ */ __name((id) => id === ROOT ? FRAMEWORK_ID : competencyKey(id), "parentKey");
const moreKey = /* @__PURE__ */ __name((parent) => `m${parent}`, "moreKey");
const NODE_ATTRIBUTES = { tabIndex: -1, "aria-roledescription": void 0 };
const competencyOf = /* @__PURE__ */ __name((key) => /^c\d+$/.test(key) ? Number(key.slice(1)) : null, "competencyOf");
const itemOf = /* @__PURE__ */ __name((key) => key === FRAMEWORK_ID ? ROOT : competencyOf(key), "itemOf");
const addWords = /* @__PURE__ */ __name((info, related, lens, findings) => {
  if (related) {
    info.related = related;
  }
  if (lens) {
    info.lens = lens;
  }
  if (findings) {
    info.findings = findings;
  }
}, "addWords");
const linkOf = /* @__PURE__ */ __name((input, id) => input.link?.(id) ?? null, "linkOf");
const saidOf = /* @__PURE__ */ __name((link) => link?.said ?? "", "saidOf");
const frameworkLabel = /* @__PURE__ */ __name((input, findings) => {
  const { framework, labels } = input;
  const name = labels.framework ? labels.framework(framework.competencycount) : framework.shortname;
  return [name, findings, saidOf(linkOf(input, ROOT))].filter((part) => part !== "").join(", ");
}, "frameworkLabel");
const cardDecor = /* @__PURE__ */ __name((decor, id) => ({
  mark: decor.marks?.get(id) ?? null,
  relations: decor.relations?.(id) ?? 0,
  findings: decor.findings?.get(id) ?? 0,
  impact: !!decor.impact?.has(id)
}), "cardDecor");
const ruleStyled = /* @__PURE__ */ __name((parent, decor, parentid, child) => !!decor.counts && !!parent?.ruletype && decor.counts(parentid, child), "ruleStyled");
const LINE = "local-dimensions-hubv2-edge";
const LINE_RULE = "local-dimensions-hubv2-edge local-dimensions-hubv2-edge-rule";
const LINE_DONE = "local-dimensions-hubv2-edge local-dimensions-hubv2-edge-done";
const lineOf = /* @__PURE__ */ __name((parent, decor, item) => {
  if (parent && decor.flows?.(item.id)) {
    return LINE_DONE;
  }
  return ruleStyled(parent, decor, item.parent, item.id) ? LINE_RULE : LINE;
}, "lineOf");
const withEnter = /* @__PURE__ */ __name((node) => {
  const enter = "link" in node.data ? node.data.link?.enter : void 0;
  return enter ? { ...node, ariaLabel: `${node.ariaLabel}, ${enter}` } : node;
}, "withEnter");
const boardItems = /* @__PURE__ */ __name((tree, items) => items.map((item) => item.kind === "more" ? { key: moreKey(item.parent), parent: parentKey(item.parent), kind: "more", depth: item.depth, haschildren: false } : {
  key: competencyKey(item.id),
  parent: parentKey(item.parent),
  kind: "competency",
  depth: item.depth,
  haschildren: tree.nodes[item.id].haschildren
}), "boardItems");
const columnBoxes = /* @__PURE__ */ __name((items, rtl, root) => {
  const layoutinput = [{ key: root, parent: null }];
  items.forEach((item) => {
    layoutinput.push({
      key: item.kind === "competency" ? competencyKey(item.id) : moreKey(item.parent),
      parent: parentKey(item.parent)
    });
  });
  const placed = layoutTree(layoutinput);
  return rtl ? mirrorLayout(placed) : placed;
}, "columnBoxes");
const placeOn = /* @__PURE__ */ __name((board, key) => {
  if (!board) {
    return {};
  }
  const inframe = board.rows.has(key) ? "row" : "card";
  return { place: board.heads.has(key) ? "head" : inframe };
}, "placeOn");
const placedAt = /* @__PURE__ */ __name(({ x, y, width, height }) => ({ position: { x, y }, width, height }), "placedAt");
const hungFrom = /* @__PURE__ */ __name((tree, items, only = null) => ({
  only,
  root: parentKey(only ?? ROOT),
  open: openParents(items).add(only ?? ROOT),
  cards: only === null ? items : [
    { kind: "competency", id: only, parent: tree.nodes[only].parentid, depth: ancestors(tree, only).length + 1 },
    ...items
  ]
}), "hungFrom");
const aloneOn = /* @__PURE__ */ __name((only, board, { id, parent }) => {
  if (only === null || id !== only && (board || parent !== only)) {
    return {};
  }
  return id === only ? { top: true, far: true } : { far: true };
}, "aloneOn");
const networkOn = /* @__PURE__ */ __name((network, id, selected) => {
  const card = network?.cards.get(id);
  if (!network || !card) {
    return {};
  }
  const near = id === selected || selected !== null && network.beside.get(selected)?.includes(id);
  return { place: "network", domain: card.domain, outside: card.outside, expanded: false, ...near ? { far: true } : {} };
}, "networkOn");
const boxesOf = /* @__PURE__ */ __name(({ board, network, rtl }, items, root) => network?.boxes ?? board?.boxes ?? columnBoxes(items, !!rtl, root), "boxesOf");
const buildGraph = /* @__PURE__ */ __name((input) => {
  const { tree, framework, selected, related, labels } = input;
  const decor = input.decor ?? {};
  const findingsOf = /* @__PURE__ */ __name((id) => decor.findings?.get(id) ?? 0, "findingsOf");
  const said = /* @__PURE__ */ __name((count) => count > 0 && decor.findingwords ? decor.findingwords(count) : "", "said");
  const { items = visibleItems(tree), board = null, network = null } = input;
  const { only, root, cards, open } = hungFrom(tree, items, network ? null : input.only);
  const boxes = boxesOf(input, items, root);
  const drawn = new Set(cards.flatMap((item) => item.kind === "competency" ? [item.id] : []));
  const relatedto = selected !== null && drawn.has(selected) ? tree.nodes[selected].shortname : null;
  const relatedset = new Set(relatedto !== null ? related.filter((id) => id !== selected) : []);
  const nodes = [only, network].some((one) => one !== null) ? [] : [{
    id: FRAMEWORK_ID,
    type: "framework",
    ...placedAt(boxes[FRAMEWORK_ID]),
    data: {
      kind: "framework",
      framework,
      count: framework.competencycount,
      findings: findingsOf(ROOT),
      impact: !!decor.impact?.has(ROOT),
      link: linkOf(input, ROOT),
      ...placeOn(board, FRAMEWORK_ID)
    },
    selected: selected === null,
    ariaLabel: frameworkLabel(input, said(findingsOf(ROOT))),
    ariaRole: "group",
    domAttributes: { ...NODE_ATTRIBUTES, "aria-current": selected === null ? "true" : void 0 }
  }];
  const edges = [];
  const counted = [];
  cards.forEach((item) => {
    if (item.kind === "more") {
      const key2 = moreKey(item.parent);
      const words = labels.more(item.parent, { remaining: item.remaining, failed: item.failed });
      nodes.push({
        id: key2,
        type: "more",
        ...placedAt(boxes[key2]),
        data: { kind: "more", parent: item.parent, words, ...placeOn(board, key2) },
        selectable: false,
        ariaLabel: words.name,
        ariaRole: "group",
        domAttributes: NODE_ATTRIBUTES
      });
      edges.push({
        id: `e-${key2}`,
        source: parentKey(item.parent),
        target: key2,
        type: "smoothstep",
        className: "local-dimensions-hubv2-edge local-dimensions-hubv2-edge-more",
        ...TREE_EDGE
      });
      return;
    }
    const node = tree.nodes[item.id];
    const key = competencyKey(item.id);
    const childcount = childrenOf(tree, item.id);
    const siblings = tree.branches[item.parent];
    const info = {
      name: node.shortname,
      level: item.depth,
      position: (siblings ? siblings.ids.indexOf(item.id) : 0) + 1,
      total: siblings ? siblings.total : 1,
      expandable: node.haschildren,
      expanded: open.has(item.id),
      children: childcount,
      rule: node.ruletype ? node.rulelabel : "",
      relatedto: relatedset.has(item.id) ? relatedto : null,
      network: network?.cards.get(item.id)
    };
    if (node.idnumber) {
      info.idnumber = node.idnumber;
    }
    const decorated = cardDecor(decor, item.id);
    addWords(
      info,
      decorated.relations > 0 && labels.related ? labels.related(decorated.relations) : "",
      decorated.mark ? decorated.mark.said : "",
      said(decorated.findings)
    );
    const picked = !!input.picked?.has(item.id);
    const inside = input.inside?.get(item.id) ?? 0;
    const link = linkOf(input, item.id);
    const chosen = [picked ? labels.picked : "", inside > 0 ? labels.inside?.(inside) : "", saidOf(link)].filter((part) => part);
    if (chosen.length > 0) {
      info.picked = chosen.join(", ");
    }
    nodes.push({
      id: key,
      type: "competency",
      ...placedAt(boxes[key]),
      data: {
        kind: "competency",
        node,
        expanded: open.has(item.id),
        ...board ? { unread: !hasBranch(tree, item.id) } : {},
        ...placeOn(board, key),
        ...aloneOn(only, board, item),
        opening: !!input.opening?.includes(item.id),
        childcount,
        depth: item.depth,
        ...decorated,
        picked,
        inside,
        link,
        ...networkOn(network, item.id, selected)
      },
      selected: selected === item.id,
      ariaLabel: labels.name ? labels.name(info) : node.shortname,
      ariaRole: "group",
      domAttributes: {
        ...NODE_ATTRIBUTES,
        "aria-roledescription": labels.roledescription,
        "aria-current": selected === item.id ? "true" : void 0
      }
    });
    const parent = item.parent === ROOT ? null : tree.nodes[item.parent];
    const line = lineOf(parent, decor, item);
    (line === LINE ? edges : counted).push({
      id: `e-${key}`,
      source: parentKey(item.parent),
      target: key,
      type: "smoothstep",
      className: line,
      ...TREE_EDGE
    });
  });
  edges.push(...counted);
  if (network) {
    return { nodes, edges: [], boxes, network: true };
  }
  const led = edges.filter(({ target }) => target !== root);
  return board ? { nodes, edges: [], boxes, frames: board.frames.map((frame) => ({ ...frame, colour: tree.nodes[competencyOf(frame.key) ?? ROOT]?.bgcolor ?? "" })) } : { nodes, edges: led, boxes };
}, "buildGraph");
export {
  CARD,
  EDGE,
  EDGE_A11Y,
  FRAMEWORK_ID,
  boardItems,
  buildGraph,
  cardCount,
  competencyKey,
  competencyOf,
  isNamedFar,
  itemOf,
  moreKey,
  parentKey,
  withEnter
};
//# sourceMappingURL=graph.dev.js.map
