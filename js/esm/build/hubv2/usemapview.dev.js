var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the map shows (mapview.ts), wired to the workspace: its items, the board they stand on, who is drawn, and the walk of each
 * pane as of now.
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
import { hasCard, mapItems, viewFor } from "./mapview";
const drawingOf = /* @__PURE__ */ __name((tree, { view, adrift, rtl }) => {
  const shown = mapItems(tree, view, adrift);
  const plan = view.arrangement === "board" ? boardLayout(shown.root, boardItems(tree, shown.items), rtl) : null;
  return { tree, shown, plan, order: mapOrder(tree, shown, plan?.heads ?? null) };
}, "drawingOf");
const useMapView = /* @__PURE__ */ __name((facts) => {
  const { tree, treeRef, view, adrift, rtl } = facts;
  const latest = useRef(facts);
  latest.current = facts;
  const drawing = useMemo(() => drawingOf(tree, { view, adrift, rtl }), [tree, view, adrift, rtl]);
  const { shown: { items }, plan, order } = drawing;
  const intree = useMemo(() => drawnSet(tree), [tree]);
  const drawn = useMemo(() => plan ? drawnSet(tree, items) : intree, [tree, items, plan, intree]);
  const now = useRef(drawing);
  now.current = drawing;
  const stops = useCallback((pane) => {
    if (pane === "outline") {
      return navOrder(treeRef.current);
    }
    if (now.current.tree !== treeRef.current) {
      now.current = drawingOf(treeRef.current, latest.current);
    }
    return now.current.order;
  }, [treeRef]);
  const lead = useCallback((id) => {
    const { view: shows, show, adrift: lost } = latest.current;
    const next = viewFor(shows, (one) => hasCard(mapItems(treeRef.current, one, lost), id));
    if (next && next !== shows) {
      show(next);
    }
    return next !== null;
  }, [treeRef]);
  return { items, plan, drawn, intree, order, stops, lead };
}, "useMapView");
export {
  useMapView
};
//# sourceMappingURL=usemapview.dev.js.map
