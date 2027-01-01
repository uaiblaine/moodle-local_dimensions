var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map shows (mapview.ts), wired to the workspace: its items, the board they stand on, who is drawn, and the walk of each
 * pane as of now.
 *
 * One branch alone hangs from a competency that may leave the tree for a moment, or lose what was read under it, as when it is
 * moved: a move forgets it and reads it again where it is now. The map holds what it showed until that has come, and never takes
 * what is not read for what is gone; who knows that is usebranchalone.ts. With nothing to hold, as while the tab is drawn again, it
 * shows the whole structure meanwhile.
 *
 * The network of relations is no part of the tree: what it draws comes whole from usenetworkmap.ts, with no structure's card.
 *
 * @module     local_dimensions/hubv2/usemapview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useMemo, useRef } from "react";
import { boardLayout } from "./boardlayout";
import { boardItems } from "./graph";
import { mapOrder, navOrder } from "./keynav";
import { drawnSet } from "./lenses";
import { hasCard, mapItems, topLevel, viewFor } from "./mapview";
import { ROOT, hasBranch } from "./tree";
const networkDrawing = /* @__PURE__ */ __name((tree, { drawing }, only) => ({
  of: tree,
  tree: drawing?.tree ?? tree,
  only,
  plan: null,
  order: drawing?.order ?? [],
  shown: { root: "", items: drawing?.items ?? [] }
}), "networkDrawing");
const drawingOf = /* @__PURE__ */ __name((tree, { view, adrift, rtl }, of = tree) => {
  const { only } = view;
  const shown = mapItems(tree, view, adrift);
  const top = only === null ? null : { key: shown.root, depth: topLevel(tree, only) };
  const plan = view.arrangement === "board" ? boardLayout(shown.root, boardItems(tree, shown.items), rtl, top) : null;
  return { of, tree, only, shown, plan, order: mapOrder(tree, shown, plan?.heads ?? null) };
}, "drawingOf");
const standing = /* @__PURE__ */ __name((tree, only, adrift) => {
  const node = only === null ? null : tree.nodes[only];
  if (only === null || !node) {
    return { there: only === null, read: only === null };
  }
  return { there: true, read: !node.haschildren || hasBranch(tree, only) || tree.failed.includes(only) || adrift.has(only) };
}, "standing");
const drawingNow = /* @__PURE__ */ __name((tree, facts, last) => {
  const { view, adrift, network } = facts;
  if (network?.on) {
    return networkDrawing(tree, network, view.only);
  }
  const { there, read } = standing(tree, view.only, adrift);
  const held = !read && last && standing(last.tree, view.only, adrift).read ? last.tree : null;
  if (held) {
    return drawingOf(held, facts, tree);
  }
  return there ? drawingOf(tree, facts) : drawingOf(tree, { ...facts, view: { ...view, only: null } });
}, "drawingNow");
const useMapView = /* @__PURE__ */ __name((facts) => {
  const { tree, treeRef, view, adrift, rtl, network } = facts;
  const latest = useRef(facts);
  latest.current = facts;
  const now = useRef(null);
  const isNetwork = network?.on === true;
  const drawing = useMemo(() => drawingNow(
    tree,
    { view, adrift, rtl, network: latest.current.network },
    now.current
  ), [tree, view, adrift, rtl, isNetwork, network?.drawing]);
  const { shown: { items }, only, plan, order } = drawing;
  const intree = useMemo(() => drawnSet(tree), [tree]);
  const drawn = useMemo(() => {
    if (isNetwork) {
      return drawnSet(tree, items);
    }
    if (only !== null) {
      return drawnSet(tree, items).add(only);
    }
    return plan ? drawnSet(tree, items) : intree;
  }, [tree, items, only, plan, intree, isNetwork]);
  now.current = drawing;
  const stops = useCallback((pane) => {
    if (pane === "outline") {
      return navOrder(treeRef.current);
    }
    if (now.current?.of !== treeRef.current) {
      now.current = drawingNow(treeRef.current, latest.current, now.current);
    }
    return now.current.order;
  }, [treeRef]);
  const lead = useCallback((id) => {
    const { view: shows, show, adrift: lost, network: net, kept } = latest.current;
    if (net?.on && id !== ROOT && net.shows(shows, id) === null) {
      if (net.stage === "lost") {
        latest.current.untold?.();
      }
      return net.stage !== "lost";
    }
    const led = viewFor(shows, id, {
      kept: kept ?? shows.arrangement,
      /**
       * Whether it has a card under a view.
       *
       * @param {object} one The view.
       * @returns {boolean} Whether it has.
       */
      shows: /* @__PURE__ */ __name((one) => one.arrangement === "network" ? id !== ROOT && net?.shows(one, id) === true : hasCard(mapItems(treeRef.current, one, lost), id), "shows")
    });
    if (led && led.view !== shows) {
      show(led.view, id, led.why);
    }
    return led !== null;
  }, [treeRef]);
  const has = useCallback((id) => stops("map").some((stop) => stop.id === id), [stops]);
  return { items, only, tree: drawing.tree, plan, drawn, intree, order, stops, lead, has };
}, "useMapView");
export {
  useMapView
};
//# sourceMappingURL=usemapview.dev.js.map
