var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The network of relations, wired to the workspace: who is on it (network.ts), what it reads beside the tree (usenetwork.ts), what
 * the map draws of it (networkview.ts), and how it is where there is nothing to draw.
 *
 * What the structure's answer says of the current competency is taken from that one's own list where it was read, which is the
 * freshest, as the lines are. Whom it is drawn round is fixed as somebody enters it, and changes as they are led to a card that is
 * not there, never with what they press: a press would draw another network under the pointer.
 *
 * @module     local_dimensions/hubv2/usenetworkmap
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef } from "react";
import { withRelations } from "./insights";
import { networkItems } from "./network";
import { centreAfter, drawNetwork, knownOf, wantedOf } from "./networkview";
import { ROOT, ancestors, isWithin } from "./tree";
import { useNetwork } from "./usenetwork";
const useFramedShape = /* @__PURE__ */ __name((shape, framed) => {
  const last = useRef(shape);
  if (framed) {
    last.current = shape;
  }
  return last.current;
}, "useFramedShape");
const NO_PAIRS = [];
const NO_CARDS = { boxes: {}, cards: /* @__PURE__ */ new Map(), beside: /* @__PURE__ */ new Map() };
const NOBODY = { ids: [], groups: [], pairs: [], outside: /* @__PURE__ */ new Set(), shown: 0, total: 0, centre: null };
const useNetworkMap = /* @__PURE__ */ __name((facts) => {
  const { labels, frameworkid, on, view, tree, insights, current, related } = facts;
  const listed = related.status === "ready" ? related.items : null;
  const latest = useRef(facts);
  latest.current = facts;
  const { index: told, status } = insights;
  const above = current === null || !tree.nodes[current] ? null : ancestors(tree, current).join();
  const index = useMemo(
    () => on && told && current !== null && above !== null && listed ? withRelations(told, current, above.split(",").filter((id) => id !== "").map(Number), listed) : told,
    [on, told, current, above, listed]
  );
  const { only, centre: fixed = null } = view;
  const was = useRef(null);
  const items = useMemo(
    () => on && index ? networkItems(index.pairs, index.paths, { only, centre: centreAfter(fixed, index.pairs, was.current) }) : NOBODY,
    [on, index, only, fixed]
  );
  useEffect(() => {
    was.current = on && index ? items : null;
  }, [on, index, items]);
  const round = items.centre;
  useEffect(() => {
    const { view: now, show } = latest.current;
    if (on && round !== null && now.arrangement === "network" && now.centre !== round) {
      show({ ...now, centre: round });
    }
  }, [on, round]);
  const paths = index?.paths;
  const wanted = useMemo(() => paths ? wantedOf(items.ids, { tree, paths }) : [], [items, tree, paths]);
  const reads = useNetwork({
    active: on,
    frameworkid,
    ids: wanted,
    /**
     * Whether the tree has a competency.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it has.
     */
    has: /* @__PURE__ */ __name((id) => tree.nodes[id] !== void 0, "has"),
    /**
     * A competency of the structure that is on the page.
     *
     * @returns {number|null} It, null for none.
     */
    witness: /* @__PURE__ */ __name(() => latest.current.tree.branches[ROOT]?.ids[0] ?? null, "witness")
  });
  const { of, retry: again } = reads;
  const known = useMemo(() => knownOf(items, { tree, of }), [items, tree, of]);
  const begun = useRef(false);
  const waits = on && (index === null ? status !== "failed" : known.waits);
  const draws = on && known.ids.length > 0 && (begun.current || !waits);
  useEffect(() => {
    begun.current = draws || begun.current && on;
  }, [draws, on]);
  const counts = index?.relations;
  const drawing = useMemo(
    () => draws && paths && counts ? drawNetwork(items, known.ids, { labels, tree, of, paths, counts }) : null,
    [draws, items, known, labels, tree, of, paths, counts]
  );
  const shows = useCallback((one, id) => index === null ? null : networkItems(index.pairs, index.paths, { only: one.only, centre: one.centre ?? null }).ids.includes(id), [index]);
  const missing = useCallback((id) => {
    if (!on || index === null || items.ids.includes(id)) {
      return null;
    }
    if (!index.pairs.some((pair) => pair.includes(id))) {
      return "unrelated";
    }
    const isInside = only === null || index.paths.get(id)?.includes(only) || isWithin(tree, id, only);
    return isInside ? "far" : "outside";
  }, [on, index, items, only, tree]);
  const nodeOf = useCallback((id) => drawing?.tree.nodes[id], [drawing]);
  const stage = /* @__PURE__ */ __name(() => {
    if (!on) {
      return "off";
    }
    if (drawing) {
      return "drawn";
    }
    if (waits) {
      return "reading";
    }
    return index === null || known.lost ? "lost" : "none";
  }, "stage");
  const reread = index === null ? facts.reread : again;
  const isLost = index === null ? status === "failed" : known.lost;
  return {
    on,
    stage: stage(),
    drawing,
    pairs: on ? drawing?.pairs ?? NO_PAIRS : null,
    graph: on ? drawing ?? NO_CARDS : null,
    framed: !on || drawing !== null,
    shown: known.ids.length,
    total: items.total,
    centre: items.centre,
    nodeOf,
    missing,
    waits,
    shows,
    retry: on && isLost ? reread : null
  };
}, "useNetworkMap");
export {
  useFramedShape,
  useNetworkMap
};
//# sourceMappingURL=usenetworkmap.dev.js.map
