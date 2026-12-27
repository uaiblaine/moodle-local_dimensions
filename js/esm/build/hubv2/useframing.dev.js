var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How the map stands over its foot: the first view, framed once the foot has been measured, and again when the legend of the
 * lens the page opened with has its answer; the way back to it; and the least move that uncovers the current card when the
 * foot grows over it, which waits for whoever has the map in their hand (usehand.ts).
 *
 * Nothing here is a constant of the foot's: it is as tall as the lens, the overview map and the map's width make it, and it
 * stands higher while the bulk dock or the window's own foot is over the map's (styles.css).
 *
 * @module     local_dimensions/hubv2/useframing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
import { branchTarget } from "./keynav";
import { fitOptions } from "./toolgroups";
import { motionDuration } from "./motion";
import { pageShift } from "./outlinerows";
import { pageSight } from "./scroller";
import { useHand } from "./usehand";
const OVERLAYS = ".local-dimensions-hubv2-colheads, .local-dimensions-hubv2-maptools, .local-dimensions-hubv2-legend, .react-flow__minimap, .local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast, .local-dimensions-hubv2-linetools";
const FOOT = ".local-dimensions-hubv2-mapfoot";
const FOOT_STANDS = 16;
const LEAST_SIGHT = 160;
const mapSight = /* @__PURE__ */ __name((canvas, box) => {
  const sight = pageSight(canvas);
  const from = Math.max(0, sight.top - box.top);
  const to = Math.min(box.height, sight.bottom - box.top);
  return to - from < LEAST_SIGHT ? { from: 0, to: box.height } : { from, to };
}, "mapSight");
const measureMap = /* @__PURE__ */ __name((canvas, but = null) => {
  const map = canvas?.querySelector(".react-flow");
  if (!canvas || !map) {
    return null;
  }
  const box = map.getBoundingClientRect();
  const obstacles = [...canvas.querySelectorAll(OVERLAYS)].filter((overlay) => overlay !== but).map((overlay) => {
    const rect = overlay.getBoundingClientRect();
    return { x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height };
  });
  return { view: { width: box.width, height: box.height, ...mapSight(canvas, box) }, obstacles };
}, "measureMap");
const showMap = /* @__PURE__ */ __name((canvas, narrow) => {
  if (!canvas) {
    return;
  }
  const [box, sight] = [canvas.getBoundingClientRect(), pageSight(canvas)];
  const shift = pageShift(box.top, box.bottom, sight.top, sight.bottom);
  if (shift !== 0 && (narrow || Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) < LEAST_SIGHT)) {
    window.scrollBy({ top: shift, behavior: "instant" });
  }
}, "showMap");
const coveredFoot = /* @__PURE__ */ __name((canvas) => {
  const foot = canvas?.querySelector(FOOT);
  if (!canvas || !foot) {
    return 0;
  }
  const box = canvas.getBoundingClientRect();
  return Math.round(Math.min(box.bottom - foot.getBoundingClientRect().top - FOOT_STANDS, box.height / 2));
}, "coveredFoot");
const sameView = /* @__PURE__ */ __name((left, now) => left !== null && left.x === now.x && left.y === now.y && left.zoom === now.zoom, "sameView");
const useFraming = /* @__PURE__ */ __name((options) => {
  const { foot, dock, shows } = options;
  const latest = useRef(options);
  latest.current = options;
  const stood = useRef(null);
  const early = useRef(null);
  const waited = useRef(false);
  const framing = useRef(false);
  const fit = useCallback((duration) => {
    const { flow, canvas, beside, onView } = latest.current;
    const width = canvas.current?.clientWidth ?? 0;
    return flow.fitView({ ...fitOptions(coveredFoot(canvas.current), { width, ...beside() }), duration }).then(() => onView(flow.getViewport()));
  }, []);
  const reframe = useCallback(() => {
    const { flow, settled } = latest.current;
    framing.current = false;
    waited.current = !settled;
    if (stood.current !== null && sameView(early.current, flow.getViewport())) {
      fit(0).then(() => {
        early.current = flow.getViewport();
        return null;
      }).catch(() => null);
    }
  }, [fit]);
  const frame = useCallback(() => {
    framing.current = true;
    fit(0).then(() => {
      early.current = latest.current.flow.getViewport();
      window.requestAnimationFrame(reframe);
      return null;
    }).catch(() => {
      framing.current = false;
    });
  }, [fit, reframe]);
  const owed = useRef(false);
  const held = useRef(() => false);
  const take = useCallback(() => {
    const { flow, canvas, current, settled } = latest.current;
    const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
    const before = stood.current;
    owed.current = measure !== null && before !== null && held.current();
    if (owed.current) {
      return;
    }
    stood.current = measure ? measure.obstacles : null;
    if (!measure || before !== null && framing.current) {
      return;
    }
    const viewport = flow.getViewport();
    if (before === null || waited.current && settled && sameView(early.current, viewport)) {
      frame();
      return;
    }
    waited.current = waited.current && !settled;
    const card = current();
    if (!card || branchTarget(card, [], viewport, measure.view, before)) {
      return;
    }
    const target = branchTarget(card, [], viewport, measure.view, measure.obstacles);
    if (target) {
      flow.setCenter(target.x, target.y, { zoom: viewport.zoom, duration: motionDuration(200) }).catch(() => null);
    }
  }, [frame]);
  held.current = useHand(options.canvas, foot > 0, () => {
    if (owed.current) {
      take();
    }
  });
  useEffect(take, [foot, dock, shows, take]);
  return useCallback(() => {
    fit(motionDuration(300)).catch(() => null);
  }, [fit]);
}, "useFraming");
export {
  OVERLAYS,
  coveredFoot,
  measureMap,
  sameView,
  showMap,
  useFraming
};
//# sourceMappingURL=useframing.dev.js.map
