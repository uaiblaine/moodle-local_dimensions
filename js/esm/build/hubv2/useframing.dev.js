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
 * A first view is owed for as long as what it is framed over is still to come, the legend's answer or what a board reads by itself:
 * it is framed again as that comes, until somebody moves the map. And the map has one for each shape it is arranged in: a new shape
 * goes to where it was left, or to its first view, and never to what the other one's was.
 *
 * While the cards glide to other places (useglide.ts), the map goes by their clock and not by React Flow's, and to where the cards
 * will be: a way that was begun before they set out goes on by it, and where the map stands is where it will once that is over.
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
import { stepOf } from "./cardstep";
import { branchTarget, middleTarget, overlaps, panTarget, roomTop } from "./keynav";
import { openingView } from "./openingview";
import { ZOOM, beginningView, fitOptions, wholeView } from "./toolgroups";
import { viewMotion } from "./motion";
import { pageShift } from "./outlinerows";
import { pageHead, pageSight } from "./scroller";
import { useHand } from "./usehand";
const OVER_MAP = ".local-dimensions-hubv2-capsule--map";
const OVERLAYS = ".local-dimensions-hubv2-colheads, .local-dimensions-hubv2-capsule--map, .local-dimensions-hubv2-branchcapsule, .local-dimensions-hubv2-fartools, .local-dimensions-hubv2-maptools, .local-dimensions-hubv2-mapnote, .local-dimensions-hubv2-legend, .react-flow__minimap, .local-dimensions-hubv2-mapslot > .local-dimensions-hubv2-movetoast, .local-dimensions-hubv2-linetools";
const FOOT = ".local-dimensions-hubv2-mapfoot";
const FOOT_STANDS = 16;
const CANVAS = ".local-dimensions-hubv2-canvas";
const BRANCH_LINE = '.local-dimensions-hubv2-branchcapsule:not([data-place="corner"])';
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
  const line = canvas.querySelector(BRANCH_LINE)?.getBoundingClientRect().bottom;
  return {
    view: { width: box.width, height: box.height, ...mapSight(sight, box.top, box.height) },
    obstacles,
    sight,
    ...line === void 0 ? {} : { line: line - box.top }
  };
}, "measureMap");
const SIZE_RESTS = 120;
const showMap = /* @__PURE__ */ __name((canvas, narrow) => {
  if (!canvas) {
    return;
  }
  const [box, sight] = [canvas.getBoundingClientRect(), pageSight(canvas)];
  const shift = pageShift(box.top, box.bottom, pageHead(canvas), sight.bottom);
  if (shift !== 0 && (narrow || Math.min(box.bottom, sight.bottom) - Math.max(box.top, sight.top) < LEAST_SIGHT)) {
    window.scrollBy({ top: shift, behavior: "instant" });
  }
}, "showMap");
const coveredFoot = /* @__PURE__ */ __name((canvas, few = false) => {
  const foot = canvas?.querySelector(FOOT);
  if (!canvas || !foot) {
    return 0;
  }
  const box = canvas.getBoundingClientRect();
  return Math.round(Math.min(
    box.bottom - foot.getBoundingClientRect().top - FOOT_STANDS,
    few ? box.height - LEAST_SIGHT : box.height / 2
  ));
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
const SCANT_SIGHT = 22;
const useScantMap = /* @__PURE__ */ __name((foot) => {
  const [scant, setScant] = useState(false);
  const latest = useRef(() => void 0);
  latest.current = () => {
    const canvas = foot.current?.closest(CANVAS) ?? null;
    const box = canvas?.getBoundingClientRect();
    const { from, to } = canvas && box ? mapSight(pageSight(canvas), box.top, box.height) : { from: 0, to: Infinity };
    const text = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
    setScant(to - from < SCANT_SIGHT * text);
  };
  useLayoutEffect(() => latest.current());
  useEffect(() => {
    const again = /* @__PURE__ */ __name(() => latest.current(), "again");
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);
  return scant;
}, "useScantMap");
const NARROW_MARGIN = 16;
const opensNarrow = /* @__PURE__ */ __name(({ opening, board }) => board ? board.narrow : !!opening?.(), "opensNarrow");
const sameView = /* @__PURE__ */ __name((left, now) => left !== null && left.x === now.x && left.y === now.y && left.zoom === now.zoom, "sameView");
const isResized = /* @__PURE__ */ __name((before, now) => before !== null && now !== null && (before.view.width !== now.view.width || before.view.height !== now.view.height), "isResized");
const asItWas = /* @__PURE__ */ __name(({ view, sight }, canvas) => {
  const top = canvas?.querySelector(".react-flow")?.getBoundingClientRect().top ?? 0;
  return { width: view.width, height: view.height, ...mapSight(sight, top, view.height) };
}, "asItWas");
const EDGE = 8;
const READ_ZOOM = 0.8;
const cardAim = /* @__PURE__ */ __name((card, bare, by) => (from, { view, obstacles }) => {
  const box = card(from.zoom);
  if (!box) {
    return null;
  }
  return by === "least" ? branchTarget(box, [], from, view, obstacles) : panTarget(box, from, view, obstacles, void 0, bare);
}, "cardAim");
const outAim = /* @__PURE__ */ __name((card, bare) => (from, measure) => cardAim(card, bare, "least")(from, measure) ?? cardAim(card, bare, "middle")(from, measure), "outAim");
const stillAim = /* @__PURE__ */ __name((card, bare) => (from, measure) => panTarget(bare, from, measure.view, measure.obstacles, 1) === null ? null : outAim(card, bare)(from, measure), "stillAim");
const UNDER = 12 + 20;
const clearAim = /* @__PURE__ */ __name((card, bare, boxes, over) => (from, measure) => {
  const { view } = measure;
  const obstacles = over === null ? measure.obstacles : [...measure.obstacles, over];
  const { zoom } = from;
  const box = card(zoom);
  const covered = over !== null && box !== null && overlaps({
    x: box.x * zoom + from.x,
    y: box.y * zoom + from.y,
    width: box.width * zoom,
    height: box.height * zoom
  }, over);
  const first = (covered ? outAim : stillAim)(card, bare)(from, { ...measure, obstacles });
  const there = first ? { x: view.width / 2 - first.x * zoom, y: view.height / 2 - first.y * zoom, zoom } : from;
  const tops = over === null ? [] : boxes.filter((box2) => box2.x * zoom + there.x < over.x + over.width && (box2.x + box2.width) * zoom + there.x > over.x).map((box2) => box2.y * zoom + there.y);
  const top = Math.min(...tops);
  const foot = over === null ? 0 : over.y + over.height;
  const down = foot + UNDER - top;
  if (!Number.isFinite(top) || top < (view.from ?? 0) - foot || down <= UNDER) {
    return first;
  }
  const lower = { ...there, y: there.y + down };
  return panTarget(bare, lower, view, obstacles, 1) === null ? { x: (view.width / 2 - lower.x) / zoom, y: (view.height / 2 - lower.y) / zoom } : first;
}, "clearAim");
const leadAim = /* @__PURE__ */ __name((card, bare) => (from, { view, obstacles }) => {
  const named = stepOf(from.zoom) !== "blocks";
  const zoom = named ? from.zoom : READ_ZOOM;
  const box = card(zoom);
  if (!box) {
    return null;
  }
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const near = named ? from : { x: from.x + x * (from.zoom - zoom), y: from.y + y * (from.zoom - zoom), zoom };
  const least = branchTarget(box, [], near, view, obstacles);
  if (least === null && named) {
    return null;
  }
  const to = least ?? { x: (view.width / 2 - near.x) / zoom, y: (view.height / 2 - near.y) / zoom };
  const there = { x: view.width / 2 - to.x * zoom, y: view.height / 2 - to.y * zoom, zoom };
  const clear = panTarget(bare ?? box, there, view, obstacles, EDGE) === null;
  return { ...clear ? to : middleTarget(box, zoom, view, obstacles, void 0, bare), zoom };
}, "leadAim");
const AT_ONCE = { duration: 0 };
const ZOOM_STEP = 1.2;
const firstView = /* @__PURE__ */ __name(() => {
  let end;
  const over = new Promise((resolve) => {
    end = resolve;
  });
  return { over, end };
}, "firstView");
const PLACING = { way: 300, card: 200, step: 150 };
const viewOf = /* @__PURE__ */ __name((point, zoom, view) => ({ x: view.width / 2 - point.x * zoom, y: view.height / 2 - point.y * zoom, zoom }), "viewOf");
const useFraming = /* @__PURE__ */ __name((options) => {
  const { foot, dock, shows, shape } = options;
  const cardsread = options.board?.cards;
  const latest = useRef(options);
  latest.current = options;
  const stood = useRef(null);
  const early = useRef(null);
  const waited = useRef(false);
  const framedat = useRef(cardsread);
  const framing = useRef(null);
  const placing = useRef(null);
  const wholeway = useRef(null);
  const waiting = useRef(null);
  const late = useRef(false);
  const whole = useRef(null);
  const over = useRef(0);
  const bound = useRef(null);
  const shaped = useRef(shape);
  const reframes = useRef(false);
  const putback = useRef(null);
  const standsAt = useCallback(() => {
    const { flow, glide: glide2 } = latest.current;
    return glide2?.runs() ? glide2.ends() : flow.getViewport();
  }, []);
  const rests = useCallback(() => {
    const { flow, canvas, glide: glide2, restores, shape: drawn2 } = latest.current;
    if (canvas.current === null || stood.current === null || drawn2 === null || shaped.current !== drawn2 || restores?.() || glide2?.runs()) {
      return false;
    }
    return framing.current === null && placing.current === null && !reframes.current && !(waited.current && sameView(early.current, flow.getViewport()));
  }, []);
  const tellRest = useCallback(() => {
    if (rests()) {
      latest.current.onView(latest.current.flow.getViewport());
    }
  }, [rests]);
  const move = useCallback(({ to, again }, motion, own) => {
    const { glide: glide2 } = latest.current;
    const way = /* @__PURE__ */ __name(() => {
      const end = to ?? again?.();
      return end ? { to: end, again, time: motion.duration } : null;
    }, "way");
    const next = glide2?.runs() ? way() : null;
    if (glide2 && next) {
      return glide2.take(next);
    }
    if (!glide2) {
      return own();
    }
    bound.current = way;
    return own().then(() => {
      bound.current = bound.current === way ? null : bound.current;
      return glide2.arrives();
    });
  }, []);
  const wholeOptions = useCallback(() => {
    const { canvas, reserve, head = 0, board, beside } = latest.current;
    over.current = coveredFoot(canvas.current, latest.current.few) + (reserve?.() ?? 0);
    const width = canvas.current?.clientWidth ?? 0;
    const margin = opensNarrow(latest.current) ? NARROW_MARGIN : void 0;
    return fitOptions(over.current, { width, ...beside() }, margin, head, !board);
  }, []);
  const beginning = useCallback(() => {
    const { canvas, boxes, board, rtl = false } = latest.current;
    const [measure, all] = [board ? measureMap(canvas.current) : null, Object.values(boxes?.() ?? {})];
    return measure && all.length > 0 ? beginningView(all, measure.view, wholeOptions(), rtl) : null;
  }, [wholeOptions]);
  const wholeEnd = useCallback(() => {
    const { canvas, boxes } = latest.current;
    const [measure, all] = [measureMap(canvas.current), Object.values(boxes?.() ?? {})];
    if (!measure || all.length === 0) {
      return standsAt();
    }
    return beginning() ?? wholeView(all, measure.view, wholeOptions());
  }, [wholeOptions, standsAt, beginning]);
  const fit = useCallback((motion) => {
    const { flow, onView } = latest.current;
    const start = beginning();
    return move({ to: start, again: wholeEnd }, motion, () => start ? flow.setViewport(start, motion) : flow.fitView({ ...wholeOptions(), ...motion })).then(() => {
      whole.current = flow.getViewport();
      return onView(flow.getViewport());
    });
  }, [move, wholeEnd, wholeOptions, beginning]);
  const show = useCallback((motion) => {
    const { flow, onView } = latest.current;
    const at = /* @__PURE__ */ __name(() => {
      const { canvas, opening, board, later, head = 0, reserve, rtl = false } = latest.current;
      const column = opening?.() ?? null;
      const measure = column || board || late.current ? measureMap(canvas.current) : null;
      const covered = coveredFoot(canvas.current, latest.current.few) + (reserve?.() ?? 0);
      const map = measure && !column ? { ...measure, head, foot: covered } : null;
      const domain = (map && (board ? board.view : later)?.(map)) ?? null;
      return measure && column ? openingView(column, measure, rtl) : domain;
    }, "at");
    const to = at();
    const again = /* @__PURE__ */ __name(() => at() ?? wholeEnd(), "again");
    return to ? move({ to, again }, motion, () => flow.setViewport(to, motion)).then(() => onView(flow.getViewport())) : fit(motion);
  }, [fit, move, wholeEnd]);
  const reframe = useCallback(() => {
    const { flow, settled } = latest.current;
    framing.current = null;
    waited.current = !settled;
    if (stood.current !== null && placing.current === null && sameView(early.current, standsAt())) {
      reframes.current = true;
      show(AT_ONCE).then(() => {
        early.current = flow.getViewport();
        return null;
      }).catch(() => null).finally(() => {
        reframes.current = false;
        tellRest();
      });
      return;
    }
    tellRest();
  }, [show, standsAt, tellRest]);
  const seenBefore = useCallback((viewport, before) => {
    const { canvas, current, bare } = latest.current;
    const was = asItWas(before, canvas.current);
    return [current(), bare?.() ?? null].find((box) => box !== null && branchTarget(box, [], viewport, was, before.obstacles) === null);
  }, []);
  const seenFrom = useCallback(({ x, y, zoom }) => {
    const { canvas } = latest.current;
    const measure = measureMap(canvas.current);
    if (!measure) {
      return null;
    }
    const { view, obstacles } = measure;
    const covered = coveredFoot(canvas.current, latest.current.few);
    const top = roomTop(obstacles, view, 0);
    const bottom = Math.min(view.to ?? view.height, view.height - (covered > 0 ? covered + FOOT_STANDS : 0));
    return { x: (0 - x) / zoom, y: (top - y) / zoom, width: view.width / zoom, height: Math.max(0, bottom - top) / zoom };
  }, []);
  const isEmpty = useCallback((from) => {
    const [seen, all] = [seenFrom(from), Object.values(latest.current.boxes?.() ?? {})];
    return seen !== null && all.length > 0 && !all.some(({ x, y, width, height }) => x < seen.x + seen.width && x + width > seen.x && y < seen.y + seen.height && y + height > seen.y);
  }, [seenFrom]);
  const nearest = useCallback((from) => {
    const { canvas, boxes, restores } = latest.current;
    const taken = placing.current !== null || framing.current !== null || held.current() || restores?.();
    if (taken || waited.current && sameView(early.current, from) || !isEmpty(from)) {
      return null;
    }
    const [seen, measure] = [seenFrom(from), measureMap(canvas.current)];
    const away = /* @__PURE__ */ __name((box) => seen ? Math.hypot(
      Math.max(0, seen.x - box.x - box.width, box.x - seen.x - seen.width),
      Math.max(0, seen.y - box.y - box.height, box.y - seen.y - seen.height)
    ) : 0, "away");
    const card = Object.values(boxes?.() ?? {}).reduce((best, box) => away(box) < away(best) ? box : best);
    const target = measure && branchTarget(card, [], from, measure.view, measure.obstacles);
    return target && measure ? { to: viewOf(target, from.zoom, measure.view), again: null, time: 0 } : null;
  }, [isEmpty, seenFrom]);
  const viewBack = useCallback((back) => {
    const { canvas, current } = latest.current;
    const measure = measureMap(canvas.current);
    const card = back.follow ? current() : back.stood && seenBefore(back.view, back.stood);
    const target = card && measure ? branchTarget(card, [], back.view, measure.view, measure.obstacles) : null;
    return target && measure ? viewOf(target, back.view.zoom, measure.view) : back.view;
  }, [seenBefore]);
  const noteWhole = useCallback((back) => {
    if (back.whole) {
      [whole.current, over.current] = [back.view, coveredFoot(latest.current.canvas.current, latest.current.few)];
    }
  }, []);
  const frame = useCallback(() => {
    const { flow, first } = latest.current;
    const back = first?.() ?? null;
    if (back) {
      flow.setViewport(viewBack(back)).then(() => {
        putback.current = flow.getViewport();
        noteWhole(back);
        return latest.current.onView(putback.current);
      }).catch(() => null);
      return;
    }
    const begun = firstView();
    framing.current = begun;
    show(AT_ONCE).then(() => {
      early.current = latest.current.flow.getViewport();
      window.requestAnimationFrame(reframe);
      return begun.end();
    }).catch(() => {
      framing.current = null;
      begun.end();
    });
  }, [show, reframe, viewBack, noteWhole]);
  const owed = useRef(false);
  const retake = useRef(() => void 0);
  const held = useRef(() => false);
  const travel = useCallback((time, plan) => {
    const leave = /* @__PURE__ */ __name(async () => {
      const way = plan();
      if (way) {
        placing.current = way;
        const end = way.move(viewMotion(time, latest.current.cards ?? 0)).catch(() => null);
        wholeway.current = way.to ? null : end;
        await end;
        if (wholeway.current === end) {
          wholeway.current = null;
        }
        if (placing.current !== way) {
          return;
        }
        placing.current = null;
      }
      retake.current();
      tellRest();
    }, "leave");
    const first = framing.current?.over;
    if (!first && !wholeway.current) {
      return leave();
    }
    const waits = waiting.current ?? { to: null };
    waiting.current = waits;
    placing.current = waits;
    const leaveAfter = /* @__PURE__ */ __name(async () => {
      await first;
      while (wholeway.current) {
        await wholeway.current;
      }
      if (waiting.current !== waits) {
        return;
      }
      if (placing.current === waits) {
        placing.current = null;
      }
      await leave();
    }, "leaveAfter");
    return leaveAfter();
  }, [tellRest]);
  const staysWhole = useCallback((viewport) => {
    const { canvas } = latest.current;
    if (!opensNarrow(latest.current) || !sameView(whole.current, viewport)) {
      return false;
    }
    if (coveredFoot(canvas.current, latest.current.few) > over.current) {
      travel(PLACING.card, () => ({ to: null, move: fit })).catch(() => null);
    }
    return true;
  }, [fit, travel]);
  const bringBack = useCallback((viewport, before, measure) => {
    const card = seenBefore(viewport, before);
    const target = card ? branchTarget(card, [], viewport, measure.view, measure.obstacles) : null;
    if (target) {
      const { x, y } = target;
      travel(PLACING.card, () => ({
        to: viewOf(target, viewport.zoom, measure.view),
        /**
         * Take it there.
         *
         * @param {object} motion How it goes.
         * @returns {Promise} Resolves then.
         */
        move: /* @__PURE__ */ __name((motion) => move(
          { to: viewOf(target, viewport.zoom, measure.view), again: null },
          motion,
          () => latest.current.flow.setCenter(x, y, { zoom: viewport.zoom, ...motion })
        ), "move")
      })).catch(() => null);
    }
  }, [seenBefore, travel, move]);
  const take = useCallback((rests2) => {
    const { canvas, settled, board } = latest.current;
    const measure = latest.current.foot > 0 ? measureMap(canvas.current) : null;
    const before = stood.current;
    if (!measure) {
      placing.current = null;
      waiting.current = null;
      wholeway.current = null;
      framing.current?.end();
      framing.current = null;
    }
    owed.current = measure !== null && before !== null && (placing.current !== null || held.current());
    if (owed.current) {
      return;
    }
    if (!rests2 && isResized(before, measure)) {
      return;
    }
    stood.current = measure;
    if (!measure || placing.current !== null || before !== null && framing.current) {
      return;
    }
    const viewport = standsAt();
    const more = framedat.current !== board?.cards;
    framedat.current = board?.cards;
    if (before === null || waited.current && (settled || more) && sameView(early.current, viewport)) {
      frame();
      return;
    }
    waited.current = waited.current && !settled;
    if (staysWhole(viewport)) {
      return;
    }
    bringBack(viewport, before, measure);
  }, [frame, staysWhole, bringBack, standsAt]);
  retake.current = () => {
    if (owed.current) {
      take(true);
    }
  };
  const sendTo = useCallback((way, aim) => travel(PLACING[way], () => {
    const { flow, canvas, glide: clock } = latest.current;
    const measure = measureMap(canvas.current);
    const from = clock?.runs() ? clock.ends() : placing.current?.to ?? flow.getViewport();
    const point = measure && aim(from, measure);
    if (!measure || !point) {
      return null;
    }
    const to = viewOf(point, point.zoom ?? from.zoom, measure.view);
    return {
      to,
      /**
       * Take it there.
       *
       * @param {object} motion How it goes.
       * @returns {Promise} Resolves then.
       */
      move: /* @__PURE__ */ __name((motion) => move({ to, again: null }, motion, () => flow.setViewport(to, motion)), "move")
    };
  }), [travel, move]);
  const unseen = useRef(false);
  const seek = useCallback(() => {
    if (!unseen.current || held.current()) {
      return;
    }
    unseen.current = false;
    const to = rests() ? nearest(latest.current.flow.getViewport())?.to : null;
    if (to) {
      sendTo("card", (from, { view }) => ({ x: (view.width / 2 - to.x) / to.zoom, y: (view.height / 2 - to.y) / to.zoom })).catch(() => null);
    }
  }, [rests, nearest, sendTo]);
  held.current = useHand(options.canvas, foot > 0, () => {
    retake.current();
    seek();
  });
  useEffect(() => {
    late.current = latest.current.canvas.current === null;
  }, []);
  const { glide } = options;
  useLayoutEffect(() => {
    glide?.follow({
      /**
       * The way it is on.
       *
       * @returns {object|null} It, null for none.
       */
      way: /* @__PURE__ */ __name(() => bound.current?.() ?? null, "way"),
      /**
       * Whether its first view is still to be framed again.
       *
       * @returns {boolean} Whether it is.
       */
      owes: /* @__PURE__ */ __name(() => framing.current !== null || waited.current && sameView(early.current, standsAt()), "owes"),
      /**
       * Whether it is being put back as it was before, until somebody moves it.
       *
       * @returns {boolean} Whether it is.
       */
      still: /* @__PURE__ */ __name(() => {
        const framed = putback.current ?? early.current;
        return (latest.current.restores?.() ?? false) && (framed === null || sameView(framed, latest.current.flow.getViewport()));
      }, "still"),
      /**
       * Take that nothing is on its way any more.
       *
       * @returns {void}
       */
      rested: /* @__PURE__ */ __name(() => {
        unseen.current = true;
        seek();
        tellRest();
      }, "rested"),
      /**
       * The current card.
       *
       * @returns {string|null} Its key.
       */
      current: /* @__PURE__ */ __name(() => latest.current.stop?.() ?? null, "current"),
      /**
       * What is seen of it, where it stands now.
       *
       * @returns {object|null} The box, in the map's coordinates.
       */
      sight: /* @__PURE__ */ __name(() => seenFrom(latest.current.flow.getViewport()), "sight"),
      nearest
    });
    return () => glide?.follow(null);
  }, [glide, standsAt, tellRest, seenFrom, nearest, seek]);
  useEffect(() => {
    if (shaped.current === shape) {
      return;
    }
    shaped.current = shape;
    [whole.current, waited.current] = [null, false];
    if (shape === null || stood.current === null) {
      return;
    }
    const { flow, was, clears } = latest.current;
    const back = was?.() ?? null;
    const go = /* @__PURE__ */ __name(async (motion) => {
      if (back) {
        const again = /* @__PURE__ */ __name(() => {
          const left = viewBack({ ...back, follow: back.follow || isEmpty(back.view) });
          const measure = measureMap(latest.current.canvas.current);
          const clear = measure && clears?.()?.(left, measure);
          return clear && measure ? viewOf(clear, left.zoom, measure.view) : left;
        }, "again");
        const to = again();
        await move({ to, again }, motion, () => flow.setViewport(to, motion));
        stood.current = back.follow ? stood.current : measureMap(latest.current.canvas.current) ?? stood.current;
        noteWhole(back);
        latest.current.onView(flow.getViewport());
        return;
      }
      waited.current = !latest.current.settled;
      late.current = true;
      await show(motion);
      early.current = flow.getViewport();
    }, "go");
    const stop = latest.current.stop?.();
    travel(PLACING.way, () => ({ to: null, move: go })).then(() => {
      take(true);
      return latest.current.stop?.() !== stop && rests() ? sendTo("card", cardAim(() => latest.current.current(), null, "least")) : null;
    }).catch(() => null);
  }, [shape, show, take, travel, viewBack, move, isEmpty, noteWhole, rests, sendTo]);
  useEffect(() => take(typeof ResizeObserver === "undefined"), [foot, dock, shows, cardsread, take]);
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
      late.current = true;
      if (stood.current) {
        latest.current.onStands?.(stood.current);
      }
    };
  }, [drawn, take]);
  return useMemo(() => ({
    /**
     * Over the whole tree, or back from there where the first view is another: on a narrow workspace, or in a low window.
     *
     * @returns {void}
     */
    fit: /* @__PURE__ */ __name(() => {
      const back = opensNarrow(latest.current) && sameView(whole.current, latest.current.flow.getViewport());
      travel(PLACING.way, () => ({ to: null, move: back ? show : fit })).catch(() => null);
    }, "fit"),
    /**
     * To an aim.
     *
     * @param {Function} aim The aim.
     * @param {string} way Whether it leads somebody there, or brings a card into sight.
     * @returns {Promise} Resolves once it is there; at once where it stays.
     */
    go: /* @__PURE__ */ __name((aim, way = "card") => sendTo(way, aim), "go"),
    /**
     * For a card that came.
     *
     * @param {Array} before Where those were that were there before it.
     * @param {Function} aim The aim to it.
     * @returns {void}
     */
    join: /* @__PURE__ */ __name((before, aim) => {
      const seen = seenFrom(latest.current.flow.getViewport());
      const all = seen !== null && before.every(({ x, y, width, height }) => x >= seen.x && y >= seen.y && x + width <= seen.x + seen.width && y + height <= seen.y + seen.height);
      (all ? travel(PLACING.way, () => ({ to: null, move: fit })) : sendTo("card", aim)).catch(() => null);
    }, "join"),
    /**
     * To another zoom, over the map's middle: of the zoom it will have, since the next press comes before the step is over.
     *
     * @param {Function} by The zoom, given that one.
     * @returns {void}
     */
    zoom: /* @__PURE__ */ __name((by) => {
      sendTo("step", (from, { view }) => {
        const zoom = Math.min(ZOOM.max, Math.max(ZOOM.min, by(from.zoom)));
        return zoom === from.zoom ? null : { x: (view.width / 2 - from.x) / from.zoom, y: (view.height / 2 - from.y) / from.zoom, zoom };
      }).catch(() => null);
    }, "zoom"),
    /**
     * Whether a view is that of the whole tree.
     *
     * @param {object} view The view.
     * @returns {boolean} Whether it is.
     */
    isWhole: /* @__PURE__ */ __name((view) => sameView(whole.current, view), "isWhole"),
    rests
  }), [travel, sendTo, fit, show, rests, seenFrom]);
}, "useFraming");
export {
  OVERLAYS,
  OVER_MAP,
  ZOOM_STEP,
  cardAim,
  clearAim,
  coveredFoot,
  leadAim,
  measureMap,
  sameView,
  showMap,
  stillAim,
  useFraming,
  useLowMap,
  useScantMap
};
//# sourceMappingURL=useframing.dev.js.map
