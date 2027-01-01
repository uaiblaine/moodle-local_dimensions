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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { withRelations } from "./insights";
import { networkItems } from "./network";
import {
  centreAfter,
  drawNetwork,
  goneWith,
  isUnder,
  knownOf,
  pairsLeft,
  successorOf,
  wantedOf
} from "./networkview";
import { ROOT, ancestors, isWithin } from "./tree";
import { useNetwork } from "./usenetwork";
const useFramedShape = /* @__PURE__ */ __name((shape, framed) => {
  const first = useRef(shape);
  if (framed) {
    first.current = null;
  }
  return framed || first.current === shape ? shape : null;
}, "useFramedShape");
const NO_PAIRS = [];
const NO_PATHS = /* @__PURE__ */ new Map();
const NO_CARDS = { boxes: {}, cards: /* @__PURE__ */ new Map(), beside: /* @__PURE__ */ new Map() };
const NOBODY = { ids: [], groups: [], pairs: [], outside: /* @__PURE__ */ new Set(), shown: 0, total: 0, centre: null };
const useNetworkMap = /* @__PURE__ */ __name((facts) => {
  const { labels, frameworkid, on, view, tree, insights, current, related } = facts;
  const listed = related.status === "ready" ? related.items : null;
  const latest = useRef(facts);
  latest.current = facts;
  const { index: told, status } = insights;
  const above = current === null || !tree.nodes[current] ? null : ancestors(tree, current).join();
  const [left, setLeft] = useState(/* @__PURE__ */ new Set());
  const index = useMemo(
    () => on && told && current !== null && above !== null && listed ? withRelations(told, current, above.split(",").filter((id) => id !== "").map(Number), listed) : told,
    [on, told, current, above, listed]
  );
  const { only, centre: fixed = null } = view;
  const was = useRef(null);
  const pairs = useMemo(() => index && pairsLeft(index.pairs, left), [index, left]);
  const paths = index?.paths;
  const items = useMemo(
    () => on && pairs && paths ? networkItems(pairs, paths, { only, centre: centreAfter(fixed, pairs, was.current) }) : NOBODY,
    [on, pairs, paths, only, fixed]
  );
  useEffect(() => {
    was.current = items;
  }, [items]);
  const round = items.centre;
  useEffect(() => {
    const { view: now, show } = latest.current;
    if (on && round !== null && now.centre !== round) {
      show({ ...now, centre: round });
    }
  }, [on, round]);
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
  const shows = useCallback((one, id) => !pairs || !paths ? null : networkItems(pairs, paths, { only: one.only, centre: one.centre ?? null }).ids.includes(id), [pairs, paths]);
  const lacks = useCallback(
    (id) => on && !waits && items.ids.includes(id) && !known.ids.includes(id),
    [on, waits, items, known]
  );
  const ofRef = useRef(of);
  ofRef.current = of;
  const placed = useCallback(() => ({
    tree: latest.current.tree,
    of: ofRef.current,
    paths: latest.current.insights.index?.paths ?? NO_PATHS
  }), []);
  const gone = useCallback((ids) => {
    const under2 = goneWith(ids, placed());
    setLeft((now) => /* @__PURE__ */ new Set([...now, ...under2]));
  }, [placed]);
  const under = useCallback((id, other) => isUnder(id, other, placed()), [placed]);
  const after = useCallback((id, other) => drawing ? successorOf(drawing, id, new Set(goneWith([other], placed()))) : null, [drawing, placed]);
  const missing = useCallback((id) => {
    if (!on || !pairs || !paths || items.ids.includes(id)) {
      return null;
    }
    if (!pairs.some((pair) => pair.includes(id))) {
      return "unrelated";
    }
    const isInside = only === null || paths.get(id)?.includes(only) || isWithin(tree, id, only);
    return isInside ? "far" : "outside";
  }, [on, pairs, paths, items, only, tree]);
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
  const mark = useMemo(() => drawing ? `${items.centre}:${known.ids.join()}` : "", [drawing, items.centre, known]);
  const reread = index === null ? facts.reread : again;
  const isLost = index === null ? status === "failed" : known.lost;
  return {
    on,
    stage: stage(),
    drawing,
    pairs: on ? drawing?.pairs ?? NO_PAIRS : null,
    graph: on ? drawing ?? NO_CARDS : null,
    framed: !on || drawing !== null,
    of: mark,
    shown: known.ids.length,
    total: items.total,
    centre: items.centre,
    nodeOf,
    missing,
    waits,
    shows,
    lacks,
    gone,
    under,
    after,
    retry: on && isLost ? reread : null
  };
}, "useNetworkMap");
export {
  useFramedShape,
  useNetworkMap
};
//# sourceMappingURL=usenetworkmap.dev.js.map
