var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one clock by which the map changes: the cards go to their new places by it, and so does the view while they do, whoever sends
 * it (useframing.ts). One frame draws both, or a card that is held would tremble under the pointer.
 *
 * What is held is the card somebody pressed; for a change that comes from elsewhere, as a branch opened in the tree or all of
 * them, the current card or that in the middle, chosen once for as long as nobody moves the map. A card that is moved in the tree
 * is not held for that: it goes to its place, and the map stays where the person has it, with the others. The view takes back what
 * the held card moves by, in every frame, and in one step where nothing glides: under reduced motion, on a page that is hidden,
 * and past as many cards as a map has all in the page.
 *
 * A change that comes in the middle goes on from where the cards are. A hand on the map ends what the view was on its way to, and
 * never the cards' way: a press on a card holds that one from then on, and a hand that moves the map holds none. What a hand begins
 * there that goes by where the cards end, a line, a rectangle or a press on a line, is never refused for them: it ends all of it.
 *
 * The page counts as busy meanwhile (pending.ts), until all of it is at its end, the page is hidden or the map is gone.
 *
 * @module     local_dimensions/hubv2/useglide
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { notifyError } from "./amd";
import { withinReach } from "./gestures";
import {
  GLIDE,
  anchorOf,
  between,
  eased,
  heirOf,
  heldView,
  movedBetween,
  pointBetween,
  samePlaces,
  startsOf,
  viewBetween
} from "./glide";
import { parentKey } from "./graph";
import { LAYERS } from "./maplayers";
import { isMany } from "./mapsize";
import { prefersReducedMotion } from "./motion";
import { track } from "./pending";
const FRAME = 16;
const MAP = ".react-flow";
const MOVERS = `${MAP}, .react-flow__minimap`;
const partOf = /* @__PURE__ */ __name((timed, now) => {
  if (!timed) {
    return 1;
  }
  timed.began ??= now - FRAME;
  return timed.time <= 0 ? 1 : Math.min(1, Math.max(0, (now - timed.began) / timed.time));
}, "partOf");
const glideClock = /* @__PURE__ */ __name((flow) => {
  let cards = null;
  let way = null;
  let held = null;
  let drawn = null;
  let from = null;
  let pressed = null;
  let framer = null;
  let anchor = null;
  let frame = 0;
  let settle = null;
  const heldAt = /* @__PURE__ */ __name((card, at) => pointBetween(card.start, card.end, at), "heldAt");
  let along = 0;
  const setOut = /* @__PURE__ */ __name(() => {
    from = null;
    held = held && { ...held, base: heldAt(held, cards ? along : 1) };
  }, "setOut");
  const endWay = /* @__PURE__ */ __name(() => {
    way?.end();
    way = null;
  }, "endWay");
  const end = /* @__PURE__ */ __name((gone = false) => {
    window.cancelAnimationFrame(frame);
    endWay();
    anchor = anchor && held ? { ...anchor, left: flow.getViewport() } : anchor;
    [frame, cards, held, drawn, from, along] = [0, null, null, null, null, 0];
    settle?.();
    settle = null;
    if (!gone) {
      framer?.rested();
    }
  }, "end");
  const ends = /* @__PURE__ */ __name(() => {
    const now = from ?? flow.getViewport();
    return way?.to ?? (held ? heldView(now, held.base, held.end) : now);
  }, "ends");
  const tick = /* @__PURE__ */ __name((now) => {
    const [going, sent] = [cards, way];
    frame = 0;
    from ??= flow.getViewport();
    const [part, went] = [partOf(going, now), partOf(sent, now)];
    along = eased(part);
    const view = way || held ? viewBetween(
      from,
      ends(),
      way ? eased(went) : 1,
      held && { from: held.base, now: heldAt(held, along), to: held.end }
    ) : null;
    flushSync(() => {
      if (cards) {
        drawn = part < 1 ? between(cards.from, cards.to, along) : null;
        cards.draw(drawn);
      }
      if (view) {
        flow.setViewport(view).catch(() => null);
      }
    });
    if (part === 1 && cards === going) {
      cards = null;
    }
    if (went === 1 && way === sent) {
      endWay();
    }
    if (cards || way) {
      frame ||= window.requestAnimationFrame(tick);
    } else {
      end();
    }
  }, "tick");
  const run = /* @__PURE__ */ __name(() => {
    if (!settle) {
      track("glide", new Promise((resolve) => {
        settle = resolve;
      })).catch(notifyError);
    }
    frame ||= window.requestAnimationFrame(tick);
  }, "run");
  const anchorThrough = /* @__PURE__ */ __name(({ before, to, parentOf, moves }) => {
    const current = framer?.current() ?? null;
    const [view, left] = [flow.getViewport(), anchor?.left];
    const stays = left && left.x === view.x && left.y === view.y && left.zoom === view.zoom && anchor?.current === current;
    const moved = moves();
    const last = held?.key ?? (stays ? anchor?.key : null) ?? null;
    const kept = last !== null && moved(last) ? null : last;
    const sight = kept !== null && kept in to ? null : framer?.sight() ?? null;
    const boxes = before();
    const key = kept ?? (sight && anchorOf(boxes, sight, current, moved));
    const heir = key === null ? null : heirOf(key, boxes, to, parentOf, sight);
    anchor = heir && { key: heir.key, current, left: null };
    return heir;
  }, "anchorThrough");
  const heldThrough = /* @__PURE__ */ __name((change) => {
    const { before, to, arrangement } = change;
    if (arrangement || framer?.owes() || framer?.still()) {
      anchor = null;
      return null;
    }
    const card = pressed;
    const there = !!card?.done();
    pressed = there ? null : card;
    const start = card && before()[card.key];
    anchor = card && start ? null : anchor;
    const next = card && start ? { key: there && card.lands?.() || card.key, start: { x: start.x, y: start.y } } : anchorThrough(change);
    return next && to[next.key] ? { ...next, base: next.start, end: to[next.key] } : null;
  }, "heldThrough");
  const wayOf = /* @__PURE__ */ __name((next) => {
    let arrive;
    const over = new Promise((resolve) => {
      arrive = resolve;
    });
    return { ...next, began: null, over, end: arrive };
  }, "wayOf");
  const wayToCard = /* @__PURE__ */ __name((time) => {
    const to = anchor ? null : framer?.nearest(ends()) ?? null;
    return to && wayOf({ ...to, time });
  }, "wayToCard");
  const hand = /* @__PURE__ */ __name((key) => {
    if (!cards && !way) {
      return;
    }
    anchor = null;
    endWay();
    const card = key !== null && cards && cards.to[key] ? key : null;
    held = card && cards ? { key: card, start: cards.from[card], base: cards.from[card], end: cards.to[card] } : null;
    setOut();
  }, "hand");
  const finish = /* @__PURE__ */ __name(() => {
    if (!cards && !way) {
      return;
    }
    const [draw, view] = [cards?.draw, way || held ? ends() : null];
    flushSync(() => {
      draw?.(null);
      if (view) {
        flow.setViewport(view).catch(() => null);
      }
    });
    end();
  }, "finish");
  return {
    /**
     * Whether anything is on its way.
     *
     * @returns {boolean} Whether it is.
     */
    runs: /* @__PURE__ */ __name(() => cards !== null || way !== null, "runs"),
    /**
     * Where the cards are now.
     *
     * @returns {object|null} The places, null while they are where they were drawn.
     */
    places: /* @__PURE__ */ __name(() => drawn, "places"),
    /**
     * Whether the cards are to be at their places at once.
     *
     * @returns {boolean} Whether they are.
     */
    still: /* @__PURE__ */ __name(() => framer?.still() ?? false, "still"),
    ends,
    /**
     * Have the cards go to other places, or be there.
     *
     * @param {object} change The change.
     * @returns {void}
     */
    start: /* @__PURE__ */ __name((change) => {
      const { from: starts, to, draw, glides, arrangement } = change;
      const time = arrangement ? GLIDE.arrangement : GLIDE.branch;
      held = heldThrough(change);
      [from, along] = [null, 0];
      [drawn, cards] = glides ? [starts, { from: starts, to, draw, time, began: null }] : [null, null];
      const taken = !way && (cards || held) ? framer?.way() : null;
      way = taken ? wayOf(taken) : way;
      if (way) {
        way.began = null;
        way.time = cards ? time : way.time;
        way.to = way.again?.() ?? (held ? heldView(way.to, held.base, held.end) : way.to);
      }
      way ??= arrangement ? null : wayToCard(cards ? time : 0);
      if (!cards && held) {
        flow.setViewport(heldView(flow.getViewport(), held.base, held.end)).catch(() => null);
        anchor = anchor && { ...anchor, left: flow.getViewport() };
        held = null;
      }
      if (cards || way) {
        run();
      } else {
        end();
      }
    }, "start"),
    /**
     * Send the view somewhere while they go.
     *
     * @param {object} next Where to.
     * @returns {Promise} Resolves once it is there, stopped or sent elsewhere.
     */
    take: /* @__PURE__ */ __name((next) => {
      anchor = null;
      endWay();
      setOut();
      const left = cards ? cards.time * (1 - along) : 0;
      way = wayOf({ ...next, time: (cards && cards.began === null ? cards.time : next.time) || left });
      run();
      return way.over;
    }, "take"),
    /**
     * Wait for the view.
     *
     * @returns {Promise} Resolves once it is where it is going; at once where it goes nowhere.
     */
    arrives: /* @__PURE__ */ __name(() => way?.over ?? Promise.resolve(), "arrives"),
    /**
     * Take who frames the map.
     *
     * @param {object|null} host Who does, null once nobody does.
     * @returns {void}
     */
    follow: /* @__PURE__ */ __name((host) => {
      framer = host;
    }, "follow"),
    /**
     * Take a card somebody pressed.
     *
     * @param {object} card The card.
     * @returns {void}
     */
    press: /* @__PURE__ */ __name((card) => {
      pressed = card;
    }, "press"),
    /**
     * Let go of a card whose press brings nothing.
     *
     * @param {string} key The card.
     * @returns {void}
     */
    forget: /* @__PURE__ */ __name((key) => {
      pressed = pressed?.key === key ? null : pressed;
    }, "forget"),
    hand,
    finish,
    /**
     * Be at the end for what begins on the map: the hand's own card stays under it, and with none the map does.
     *
     * @param {string|null} key The card it begins on, null for none.
     * @returns {void}
     */
    land: /* @__PURE__ */ __name((key) => {
      hand(key);
      finish();
    }, "land"),
    /**
     * End, with the map gone.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => {
      [pressed, anchor] = [null, null];
      end(true);
    }, "leave")
  };
}, "glideClock");
const hungOf = /* @__PURE__ */ __name((nodes) => new Map(nodes.map(({ id, data }) => {
  const parent = data.kind === "competency" ? data.node.parentid : null;
  const key = data.kind === "more" ? data.parent : parent;
  return [id, key === null ? null : parentKey(key)];
})), "hungOf");
const parentsOf = /* @__PURE__ */ __name((nodes) => {
  const over = hungOf(nodes);
  return (key) => over.get(key) ?? null;
}, "parentsOf");
const useGlide = /* @__PURE__ */ __name((glide, { graph, canvas }) => {
  const way = graph.network && "network" || (graph.frames ? "board" : "columns");
  const kept = useRef(graph.boxes);
  if (kept.current !== graph.boxes && !samePlaces(kept.current, graph.boxes)) {
    kept.current = graph.boxes;
  }
  const to = kept.current;
  const last = useRef(null);
  const [at, setAt] = useState(null);
  const change = useMemo(() => {
    const before = last.current && (glide.places() ?? last.current.to);
    const glides = before !== null && ![isMany(graph.nodes.length), document.hidden, prefersReducedMotion(), glide.still()].includes(true);
    const starts2 = glides ? startsOf(before, to, parentsOf(graph.nodes)) : null;
    return {
      from: starts2 ?? to,
      glides: starts2 !== null,
      comes: new Set(starts2 && before ? Object.keys(to).filter((key) => !(key in before)) : [])
    };
  }, [glide, to]);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { to, way, nodes: graph.nodes };
    if (was && was.to !== to) {
      glide.start({
        ...change,
        to,
        arrangement: was.way !== way,
        /**
         * What a card hung from.
         *
         * @param {string} key The card.
         * @returns {string|null} The key, null for the first.
         */
        parentOf: /* @__PURE__ */ __name((key) => parentsOf(was.nodes)(key), "parentOf"),
        /**
         * Which cards are moved in the tree.
         *
         * @returns {Function} What says it of one.
         */
        moves: /* @__PURE__ */ __name(() => movedBetween(hungOf(was.nodes), hungOf(graph.nodes)), "moves"),
        /**
         * The cards as they were drawn last: those on their way are where they were in the last frame.
         *
         * @returns {object} The boxes.
         */
        before: /* @__PURE__ */ __name(() => {
          const places2 = glide.places();
          return places2 ? Object.fromEntries(Object.keys(places2).filter((key) => was.to[key]).map((key) => [key, { ...was.to[key], ...places2[key] }])) : was.to;
        }, "before"),
        /**
         * Draw the cards.
         *
         * @param {object|null} places Where, null for where they end.
         * @returns {void}
         */
        draw: /* @__PURE__ */ __name((places2) => setAt({ of: change, places: places2 }), "draw")
      });
    }
  }, [glide, to]);
  useEffect(() => {
    const box = canvas.current;
    let press = null;
    const isOn = /* @__PURE__ */ __name((event, what) => event.target.closest(what) !== null, "isOn");
    const onDown = /* @__PURE__ */ __name((event) => {
      press = isOn(event, MOVERS) ? { x: event.clientX, y: event.clientY } : null;
      if (isOn(event, MAP)) {
        glide.hand(event.target.closest(".react-flow__node")?.dataset.id ?? null);
      }
    }, "onDown");
    const onMove = /* @__PURE__ */ __name((event) => {
      if (press && event.buttons > 0 && !withinReach(press, { x: event.clientX, y: event.clientY })) {
        press = null;
        glide.hand(null);
      }
    }, "onMove");
    const onWheel = /* @__PURE__ */ __name((event) => isOn(event, MOVERS) ? glide.hand(null) : void 0, "onWheel");
    const onHide = /* @__PURE__ */ __name(() => document.hidden ? glide.finish() : void 0, "onHide");
    const quiet = { capture: true, passive: true };
    box?.addEventListener("pointerdown", onDown, quiet);
    box?.addEventListener("wheel", onWheel, quiet);
    window.addEventListener("pointermove", onMove, quiet);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      box?.removeEventListener("pointerdown", onDown, quiet);
      box?.removeEventListener("wheel", onWheel, quiet);
      window.removeEventListener("pointermove", onMove, quiet);
      document.removeEventListener("visibilitychange", onHide);
      glide.leave();
    };
  }, [glide, canvas]);
  const starts = change.glides ? change.from : null;
  const places = at?.of === change ? at.places : starts;
  return useMemo(() => places && { places, comes: change.comes }, [places, change]);
}, "useGlide");
const placedNodes = /* @__PURE__ */ __name((nodes, gliding) => gliding ? nodes.map((node) => {
  const at = gliding.places[node.id];
  if (!at || at.x === node.position.x && at.y === node.position.y) {
    return node;
  }
  return { ...node, position: at, ...gliding.comes.has(node.id) ? { zIndex: LAYERS.crowd } : {} };
}) : nodes, "placedNodes");
export {
  glideClock,
  placedNodes,
  useGlide
};
//# sourceMappingURL=useglide.dev.js.map
