var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * From the tree to what React Flow draws: one node per visible competency, the framework at the
 * left, a "load more" node after a partly loaded branch, the parent-child edges and, for the
 * selected competency, a dotted edge to each related competency on the canvas.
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
import { layoutTree, mirrorLayout } from "./layout";
import { ROOT, childrenOf, isExpanded, visibleItems } from "./tree";
const CARD = { width: 232, height: 72 };
const FRAMEWORK_ID = "f";
const EDGE_A11Y = { ariaRole: "presentation", ariaLabel: null, domAttributes: { "aria-hidden": true } };
const cardCount = /* @__PURE__ */ __name((node, childcount) => node.haschildren ? childcount : null, "cardCount");
const competencyKey = /* @__PURE__ */ __name((id) => `c${id}`, "competencyKey");
const parentKey = /* @__PURE__ */ __name((id) => id === ROOT ? FRAMEWORK_ID : competencyKey(id), "parentKey");
const moreKey = /* @__PURE__ */ __name((parent) => `m${parent}`, "moreKey");
const NODE_ATTRIBUTES = { tabIndex: -1, "aria-roledescription": void 0 };
const competencyOf = /* @__PURE__ */ __name((key) => /^c\d+$/.test(key) ? Number(key.slice(1)) : null, "competencyOf");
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
const frameworkLabel = /* @__PURE__ */ __name((input, findings) => {
  const { framework, labels } = input;
  const name = labels.framework ? labels.framework(framework.competencycount) : framework.shortname;
  return findings ? `${name}, ${findings}` : name;
}, "frameworkLabel");
const cardDecor = /* @__PURE__ */ __name((decor, id) => ({
  mark: decor.marks?.get(id) ?? null,
  relations: decor.relations?.(id) ?? 0,
  findings: decor.findings?.get(id) ?? 0,
  impact: !!decor.impact?.has(id)
}), "cardDecor");
const ruleStyled = /* @__PURE__ */ __name((parent, decor, parentid, child) => !!decor.counts && !!parent?.ruletype && decor.counts(parentid, child), "ruleStyled");
const buildGraph = /* @__PURE__ */ __name((input) => {
  const { tree, framework, selected, related, moving, labels } = input;
  const decor = input.decor ?? {};
  const findingsOf = /* @__PURE__ */ __name((id) => decor.findings?.get(id) ?? 0, "findingsOf");
  const said = /* @__PURE__ */ __name((count) => count > 0 && decor.findingwords ? decor.findingwords(count) : "", "said");
  const items = visibleItems(tree);
  const layoutinput = [{ key: FRAMEWORK_ID, parent: null }];
  items.forEach((item) => {
    layoutinput.push({
      key: item.kind === "competency" ? competencyKey(item.id) : moreKey(item.parent),
      parent: parentKey(item.parent)
    });
  });
  const placed = layoutTree(layoutinput);
  const positions = input.rtl ? mirrorLayout(placed) : placed;
  const drawn = new Set(items.flatMap((item) => item.kind === "competency" ? [item.id] : []));
  const relatedto = selected !== null && drawn.has(selected) ? tree.nodes[selected].shortname : null;
  const relatedset = new Set(relatedto !== null ? related.filter((id) => id !== selected) : []);
  const nodes = [{
    id: FRAMEWORK_ID,
    type: "framework",
    position: positions[FRAMEWORK_ID],
    data: {
      kind: "framework",
      framework,
      count: framework.competencycount,
      findings: findingsOf(ROOT),
      impact: !!decor.impact?.has(ROOT)
    },
    ...CARD,
    selected: selected === null,
    ariaLabel: frameworkLabel(input, said(findingsOf(ROOT))),
    ariaRole: "group",
    domAttributes: { ...NODE_ATTRIBUTES, "aria-current": selected === null ? "true" : void 0 }
  }];
  const edges = [];
  const counted = [];
  items.forEach((item) => {
    if (item.kind === "more") {
      const key2 = moreKey(item.parent);
      const words = labels.more(item.parent, { remaining: item.remaining, failed: item.failed });
      nodes.push({
        id: key2,
        type: "more",
        position: positions[key2],
        data: { kind: "more", parent: item.parent, words },
        ...CARD,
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
        ...EDGE_A11Y
      });
      return;
    }
    const node = tree.nodes[item.id];
    const key = competencyKey(item.id);
    const childcount = childrenOf(tree, item.id);
    const siblings = tree.branches[item.parent];
    const info = {
      name: node.shortname,
      // The framework is level 1 in both panes, so a competency is its depth plus one.
      level: item.depth + 1,
      position: (siblings ? siblings.ids.indexOf(item.id) : 0) + 1,
      total: siblings ? siblings.total : 1,
      expandable: node.haschildren,
      expanded: isExpanded(tree, item.id),
      children: childcount,
      rule: node.ruletype ? node.rulelabel : "",
      relatedto: relatedset.has(item.id) ? relatedto : null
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
    const chosen = [picked ? labels.picked : "", inside > 0 ? labels.inside?.(inside) : ""].filter((part) => part);
    if (chosen.length > 0) {
      info.picked = chosen.join(", ");
    }
    nodes.push({
      id: key,
      type: "competency",
      position: positions[key],
      data: {
        kind: "competency",
        node,
        expanded: isExpanded(tree, item.id),
        opening: !!input.opening?.includes(item.id),
        childcount,
        depth: item.depth,
        moving: moving === item.id,
        ...decorated,
        picked,
        inside
      },
      ...CARD,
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
    const hasrule = ruleStyled(parent, decor, item.parent, item.id);
    (hasrule ? counted : edges).push({
      id: `e-${key}`,
      source: parentKey(item.parent),
      target: key,
      type: "smoothstep",
      className: hasrule ? "local-dimensions-hubv2-edge local-dimensions-hubv2-edge-rule" : "local-dimensions-hubv2-edge",
      ...EDGE_A11Y
    });
  });
  edges.push(...counted);
  const paired = /* @__PURE__ */ new Set();
  (decor.pairs ?? []).forEach(([a, b]) => {
    paired.add(`${a}-${b}`);
    edges.push({
      id: `p-${a}-${b}`,
      source: competencyKey(a),
      target: competencyKey(b),
      type: "default",
      className: "local-dimensions-hubv2-edge-related",
      ...EDGE_A11Y
    });
  });
  if (selected !== null && drawn.has(selected)) {
    const pairKey = /* @__PURE__ */ __name((id) => `${Math.min(id, selected)}-${Math.max(id, selected)}`, "pairKey");
    related.filter((id) => id !== selected && drawn.has(id) && !paired.has(pairKey(id))).forEach((id) => {
      edges.push({
        id: `r-${selected}-${id}`,
        source: competencyKey(selected),
        target: competencyKey(id),
        type: "default",
        className: "local-dimensions-hubv2-edge-related",
        ...EDGE_A11Y
      });
    });
  }
  return { nodes, edges, positions };
}, "buildGraph");
export {
  CARD,
  EDGE_A11Y,
  FRAMEWORK_ID,
  buildGraph,
  cardCount,
  competencyKey,
  competencyOf,
  moreKey,
  parentKey
};
//# sourceMappingURL=graph.dev.js.map
