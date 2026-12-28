var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How the map stands over its foot: the first view, framed once the foot has been measured, and again when the legend of the
 * lens the page opened with has its answer; the way back to it; and the least move that keeps the current card in sight when the
 * foot grows over it or the map gets smaller round it, which waits for whoever has the map in their hand (usehand.ts).
 *
 * A card is asked for as the map was before the change, by its size and by what stood on it and on the page's foot then, and as the
 * page is scrolled now: one that somebody left out of sight, by moving the map or by scrolling the page, stays there.
 *
 * Nothing here is a constant of the foot's: it is as tall as the lens, the overview map and the map's width make it, and it
 * stands higher while the bulk dock or the window's own foot is over the map's (styles.css).
 *
 * @module     local_dimensions/hubv2/useframing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CARD } from "./graph";
import { branchTarget } from "./keynav";
import { openingView } from "./openingview";
import { fitOptions } from "./toolgroups";
import { viewMotion } from "./motion";
import { pageShift } from "./outlinerows";
import { pageSight } from "./scroller";
import { useHand } from "./usehand";
const OVERLAYS = ".local-dimensions-hubv2-colheads, .local-dimensions-hubv2-capsule--map, .local-dimensions-hubv2-fartools, .local-dimensions-hubv2-maptools, .local-dimensions-hubv2-legend, .react-flow__minimap, .local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast, .local-dimensions-hubv2-linetools";
const FOOT = ".local-dimensions-hubv2-mapfoot";
const FOOT_STANDS = 16;
const LEAST_SIGHT = CARD.height + 32;
const mapSight = /* @__PURE__ */ __name((sight, top, height) => {
  const from = Math.max(0, sight.top - top);
  const to = Math.min(height, sight.bottom - top);
  return to - from < LEAST_SIGHT ? { from: 0, to: height } : { from, to };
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
  const sight = pageSight(canvas);
  return { view: { width: box.width, height: box.height, ...mapSight(sight, box.top, box.height) }, obstacles, sight };
}, "measureMap");
const SIZE_RESTS = 120;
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
const LOW_SIGHT = 480;
const useLowMap = /* @__PURE__ */ __name((canvas, on) => {
  const [low, setLow] = useState(false);
  useLayoutEffect(() => {
    const box = canvas.current;
    if (!on || !box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => {
      const view = measureMap(box)?.view;
      setLow(view !== void 0 && (view.to ?? view.height) - (view.from ?? 0) < LOW_SIGHT);
    }, "measure");
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [canvas, on]);
  return on && low;
}, "useLowMap");
const NARROW_MARGIN = 16;
const sameView = /* @__PURE__ */ __name((left, now) => left !== null && left.x === now.x && left.y === now.y && left.zoom === now.zoom, "sameView");
const isResized = /* @__PURE__ */ __name((before, now) => before !== null && now !== null && (before.view.width !== now.view.width || before.view.height !== now.view.height), "isResized");
const asItWas = /* @__PURE__ */ __name(({ view, sight }, canvas) => {
  const top = canvas?.querySelector(".react-flow")?.getBoundingClientRect().top ?? 0;
  return { width: view.width, height: view.height, ...mapSight(sight, top, view.height) };
}, "asItWas");
const AT_ONCE = { duration: 0 };
const PLACING = { way: 300, step: 150, after: 50 };
const useFraming = /* @__PURE__ */ __name((options) => {
  const { foot, dock, shows } = options;
  const latest = useRef(options);
  latest.current = options;
  const stood = useRef(null);
  const early = useRef(null);
  const waited = useRef(false);
  const framing = useRef(false);
  const whole = useRef(null);
  const over = useRef(0);
  const fit = useCallback((motion) => {
    const { flow, canvas, opening, reserve, head = 0, beside, onView } = latest.current;
    over.current = coveredFoot(canvas.current) + (reserve?.() ?? 0);
    const width = canvas.current?.clientWidth ?? 0;
    const margin = opening?.() ? NARROW_MARGIN : void 0;
    return flow.fitView({ ...fitOptions(over.current, { width, ...beside() }, margin, head), ...motion }).then(() => {
      whole.current = flow.getViewport();
      return onView(flow.getViewport());
    });
  }, []);
  const show = useCallback((motion) => {
    const { flow, canvas, opening, rtl = false, onView } = latest.current;
    const column = opening?.() ?? null;
    const measure = column && measureMap(canvas.current);
    if (!column || !measure) {
      return fit(motion);
    }
    return flow.setViewport(openingView(column, measure, rtl), motion).then(() => onView(flow.getViewport()));
  }, [fit]);
  const reframe = useCallback(() => {
    const { flow, settled } = latest.current;
    framing.current = false;
    waited.current = !settled;
    if (stood.current !== null && sameView(early.current, flow.getViewport())) {
      show(AT_ONCE).then(() => {
        early.current = flow.getViewport();
        return null;
      }).catch(() => null);
    }
  }, [show]);
  const seenBefore = useCallback((viewport, before) => {
    const { canvas, current, bare } = latest.current;
    const was = asItWas(before, canvas.current);
    return [current(), bare?.() ?? null].find((box) => box !== null && branchTarget(box, [], viewport, was, before.obstacles) === null);
  }, []);
  const frame = useCallback(() => {
    const { flow, canvas, current, first } = latest.current;
    const back = first?.() ?? null;
    if (back) {
      const measure = measureMap(canvas.current);
      const card = back.follow ? current() : back.stood && seenBefore(back.view, back.stood);
      const target = card && measure ? branchTarget(card, [], back.view, measure.view, measure.obstacles) : null;
      const view = target && measure ? {
        x: measure.view.width / 2 - target.x * back.view.zoom,
        y: measure.view.height / 2 - target.y * back.view.zoom,
        zoom: back.view.zoom
      } : back.view;
      flow.setViewport(view).then(() => latest.current.onView(flow.getViewport())).catch(() => null);
      return;
    }
    framing.current = true;
    show(AT_ONCE).then(() => {
      early.current = latest.current.flow.getViewport();
      window.requestAnimationFrame(reframe);
      return null;
    }).catch(() => {
      framing.current = false;
    });
  }, [show, reframe, seenBefore]);
  const owed = useRef(false);
  const placing = useRef(0);
  const held = useRef(() => false);
  const staysWhole = useCallback((viewport) => {
    const { canvas, opening } = latest.current;
    if (!opening?.() || !sameView(whole.current, viewport)) {
      return false;
    }
    if (coveredFoot(canvas.current) > over.current) {
      fit(viewMotion(200, latest.current.cards ?? 0)).catch(() => null);
    }
    return true;
  }, [fit]);
  const take = useCallback((rests) => {
    const { flow, canvas, settled } = latest.current;
    const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
    const before = stood.current;
    owed.current = measure !== null && before !== null && (placing.current !== 0 || held.current());
    if (owed.current) {
      return;
    }
    if (!rests && isResized(before, measure)) {
      return;
    }
    stood.current = measure;
    if (!measure || before !== null && framing.current) {
      return;
    }
    const viewport = flow.getViewport();
    if (before === null || waited.current && settled && sameView(early.current, viewport)) {
      frame();
      return;
    }
    waited.current = waited.current && !settled;
    if (staysWhole(viewport)) {
      return;
    }
    const card = seenBefore(viewport, before);
    const target = card ? branchTarget(card, [], viewport, measure.view, measure.obstacles) : null;
    if (target) {
      flow.setCenter(target.x, target.y, { zoom: viewport.zoom, ...viewMotion(200, latest.current.cards ?? 0) }).catch(() => null);
    }
  }, [frame, staysWhole, seenBefore]);
  held.current = useHand(options.canvas, foot > 0, () => {
    if (owed.current) {
      take(true);
    }
  });
  useEffect(() => take(typeof ResizeObserver === "undefined"), [foot, dock, shows, take]);
  const drawn = foot > 0;
  useEffect(() => {
    const canvas = latest.current.canvas.current;
    if (!drawn || !canvas || typeof ResizeObserver === "undefined") {
      return void 0;
    }
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => take(true), SIZE_RESTS);
    });
    observer.observe(canvas);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      if (stood.current) {
        latest.current.onStands?.(stood.current);
      }
    };
  }, [drawn, take]);
  const travel = useCallback((way, move) => {
    const motion = viewMotion(way, latest.current.cards ?? 0);
    window.clearTimeout(placing.current);
    placing.current = window.setTimeout(() => {
      placing.current = 0;
      if (owed.current) {
        take(true);
      }
    }, motion.duration + PLACING.after);
    move(motion).catch(() => null);
  }, [take]);
  useEffect(() => () => window.clearTimeout(placing.current), []);
  return useMemo(() => ({
    /**
     * Over the whole tree, or back from there where the first view is another: on a narrow workspace, or in a low window.
     *
     * @returns {void}
     */
    fit: /* @__PURE__ */ __name(() => {
      const { flow, opening } = latest.current;
      travel(PLACING.way, opening?.() && sameView(whole.current, flow.getViewport()) ? show : fit);
    }, "fit"),
    /**
     * To a view.
     *
     * @param {object} view The view.
     * @returns {void}
     */
    place: /* @__PURE__ */ __name((view) => travel(PLACING.way, (motion) => latest.current.flow.setViewport(view, motion)), "place"),
    /**
     * By a step of the zoom.
     *
     * @param {Function} move What takes it.
     * @returns {void}
     */
    zoom: /* @__PURE__ */ __name((move) => travel(PLACING.step, ({ duration }) => move(duration)), "zoom"),
    /**
     * Whether a view is that of the whole tree.
     *
     * @param {object} view The view.
     * @returns {boolean} Whether it is.
     */
    isWhole: /* @__PURE__ */ __name((view) => sameView(whole.current, view), "isWhole")
  }), [travel, fit, show]);
}, "useFraming");
export {
  OVERLAYS,
  coveredFoot,
  measureMap,
  sameView,
  showMap,
  useFraming,
  useLowMap
};
//# sourceMappingURL=useframing.dev.js.map
