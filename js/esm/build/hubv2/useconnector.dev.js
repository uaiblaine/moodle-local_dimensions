var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The line somebody draws from a card while a press links two: what follows the pointer, what it says of the card it is over, how
 * the map moves near an edge, and what its end does (uselinkmode.ts), by the same rule as a press.
 *
 * Over a card that can be the parent of the one it began on it is drawn as the hierarchy is, with corners, from the child to the
 * parent's own side, since that is what letting go makes of the two.
 *
 * The press is uselinkpress.ts's, which begins a line once the pointer is off the card. Its end is kept in the map's own measure,
 * so it stays where it is as the map moves under it; and it stays drawn for as long as the search it opened is there.
 *
 * Cards move under it with nobody meaning it: a branch opens, a page comes, the map is fitted anew. Where something else is under a
 * pointer that did not move since, letting go is not meant for it: the line says nothing then, and counts for nothing, until the
 * pointer has gone on and QUICK has passed, as a row's drag does (usetreedrag.ts). The map it moves itself near an edge is another
 * matter. A workspace that is laid out in another way gives it up.
 *
 * It is drawn past React, one write a move; only another card under it, or another word, is drawn anew.
 *
 * @module     local_dimensions/hubv2/useconnector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EDGE_WAIT, ROUND, WORDS, cardNear, edgePoint, edgeStep, jointOf, spreadOf } from "./connector";
import { withinReach } from "./gestures";
import { CARD, competencyKey, parentKey } from "./graph";
import { pageSight } from "./scroller";
import { QUICK } from "./usetreedrag";
const PANE = ".react-flow__renderer";
const FRAME = 1e3 / 60;
const LATE = 3;
const GROUND = { kind: "ground" };
const OFF = { kind: "off" };
const spotOf = /* @__PURE__ */ __name((aim) => aim.kind === "card" ? String(aim.id) : aim.kind, "spotOf");
const nameOf = /* @__PURE__ */ __name((aim) => aim.kind === "card" ? `${aim.id} ${JSON.stringify(aim.verdict)}` : aim.kind, "nameOf");
const seenOf = /* @__PURE__ */ __name((box) => {
  const [room, sight] = [box.getBoundingClientRect(), pageSight(box)];
  return { left: room.left, right: room.right, top: Math.max(room.top, sight.top), bottom: Math.min(room.bottom, sight.bottom) };
}, "seenOf");
const useConnector = /* @__PURE__ */ __name((canvas, searching, host) => {
  const latest = useRef(host);
  latest.current = host;
  const [drawn, setDrawn] = useState(null);
  const held = useRef(null);
  const layer = useRef(null);
  const end = useRef({ x: 0, y: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const beneath = useRef("");
  const woke = useRef(null);
  const pans = useRef(false);
  const originOf = useCallback(() => {
    const box = (canvas.current?.querySelector(".react-flow") ?? canvas.current)?.getBoundingClientRect();
    return { x: box?.left ?? 0, y: box?.top ?? 0 };
  }, [canvas]);
  const place = useCallback(() => {
    const [element, box, from] = [layer.current, canvas.current?.getBoundingClientRect(), held.current?.from];
    const at = from === void 0 ? void 0 : latest.current.positions()[competencyKey(from)];
    if (!element || !box) {
      return;
    }
    const [{ x, y, zoom }, origin] = [latest.current.read(), originOf()];
    const start = at ? edgePoint({ ...at, ...CARD }, end.current) : null;
    const seen = /* @__PURE__ */ __name((point) => ({ x: origin.x - box.left + x + point.x * zoom, y: origin.y - box.top + y + point.y * zoom }), "seen");
    const [one, other] = [seen(start ?? end.current), seen(end.current)];
    const aim = held.current?.aim;
    const parent = latest.current.joins && aim?.kind === "card" && aim.verdict.kind === "ok" ? latest.current.positions()[parentKey(aim.id)] : void 0;
    const boxOf = /* @__PURE__ */ __name((card) => ({ ...seen(card), width: CARD.width * zoom, height: CARD.height * zoom }), "boxOf");
    const joint = at && parent ? jointOf(boxOf(at), boxOf(parent), latest.current.rtl, zoom) : null;
    element.querySelectorAll(":scope > :not(svg)").forEach((part) => {
      const stands = joint && part.tagName === "SPAN" ? joint.to : other;
      part.style.left = `${stands.x}px`;
      part.style.top = `${stands.y}px`;
    });
    element.querySelector("path")?.setAttribute("d", joint?.path ?? "");
    element.toggleAttribute("data-joined", joint !== null);
    const line = element.querySelector("line");
    Object.entries({ x1: one.x, y1: one.y, x2: other.x, y2: other.y }).forEach(([name, value]) => line?.setAttribute(name, String(value)));
    element.toggleAttribute("data-inside", start === null && joint === null);
    element.toggleAttribute("data-before", latest.current.rtl ? other.x > WORDS.wide : other.x > box.width - WORDS.wide);
    element.toggleAttribute("data-over", box.top + other.y > seenOf(canvas.current).bottom - WORDS.high);
  }, [canvas, originOf]);
  const acts = useMemo(() => {
    const hold2 = /* @__PURE__ */ __name((next) => {
      held.current = next;
      setDrawn(next);
    }, "hold");
    const under = /* @__PURE__ */ __name((from) => {
      const { x, y } = pointer.current;
      if (!document.elementFromPoint(x, y)?.closest(PANE) || !canvas.current?.contains(document.elementFromPoint(x, y))) {
        return OFF;
      }
      const key = cardNear(end.current, latest.current.positions());
      const id = key === null ? null : latest.current.itemOf(key);
      if (id === null) {
        return GROUND;
      }
      const verdict = id === from ? null : latest.current.verdict(id);
      return verdict ? { kind: "card", id, verdict } : { kind: "home" };
    }, "under");
    const look = /* @__PURE__ */ __name((from) => {
      const [{ x, y, zoom }, origin] = [latest.current.read(), originOf()];
      end.current = { x: (pointer.current.x - origin.x - x) / zoom, y: (pointer.current.y - origin.y - y) / zoom };
      return under(from);
    }, "look");
    const stir = /* @__PURE__ */ __name(() => {
      if (held.current && !pans.current && spotOf(look(held.current.from)) !== beneath.current) {
        woke.current = { ...pointer.current, at: performance.now(), left: false };
      }
    }, "stir");
    const aim = /* @__PURE__ */ __name(() => {
      const now = held.current;
      if (!now) {
        return;
      }
      const seen = look(now.from);
      beneath.current = spotOf(seen);
      const next = woke.current ? OFF : seen;
      place();
      if (nameOf(next) !== nameOf(now.aim)) {
        hold2({ ...now, aim: next });
      }
    }, "aim");
    const go = /* @__PURE__ */ __name((at) => {
      stir();
      pointer.current = at;
      if (woke.current && !withinReach(woke.current, at)) {
        woke.current.left = true;
      }
      settle();
    }, "go");
    const settle = /* @__PURE__ */ __name(() => {
      if (woke.current?.left && performance.now() - woke.current.at >= QUICK) {
        woke.current = null;
      }
    }, "settle");
    const pan = /* @__PURE__ */ __name((since, came = null) => (now) => {
      const box = canvas.current;
      if (frame.current === 0 || !box) {
        return;
      }
      const view = latest.current.read();
      const step = edgeStep(pointer.current, seenOf(box), spreadOf(latest.current.positions(), view, originOf()));
      const near = step.x !== 0 || step.y !== 0 ? came ?? now : null;
      if (near !== null && now - near >= EDGE_WAIT) {
        const frames = Math.min(LATE, Math.max(0, now - since) / FRAME);
        pans.current = true;
        latest.current.move({ ...view, x: view.x + step.x * frames, y: view.y + step.y * frames });
        pans.current = false;
        aim();
      } else if (woke.current?.left) {
        settle();
        aim();
      }
      frame.current = window.requestAnimationFrame(pan(now, near));
    }, "pan");
    const rest2 = /* @__PURE__ */ __name(() => {
      window.cancelAnimationFrame(frame.current);
      frame.current = 0;
    }, "rest");
    const line = {
      /**
       * Begin a line.
       *
       * @param {number} id The item.
       * @param {object} at The pointer.
       * @param {boolean} moved Whether it was the item that went, and not the pointer.
       * @returns {boolean} Whether there is one.
       */
      begin: /* @__PURE__ */ __name((id, at, moved) => {
        const draws = latest.current.draw(id);
        if (draws) {
          pointer.current = at;
          woke.current = moved ? { ...at, at: performance.now(), left: false } : null;
          hold2({ from: id, aim: GROUND });
          beneath.current = spotOf(look(id));
          frame.current = window.requestAnimationFrame(pan(performance.now()));
        }
        return draws;
      }, "begin"),
      /**
       * Follow the pointer.
       *
       * @param {object} at The pointer.
       * @returns {void}
       */
      follow: /* @__PURE__ */ __name((at) => {
        go(at);
        aim();
      }, "follow"),
      /**
       * Whether letting go is meant for nothing: something else came under a pointer that has not gone on since, or the line
       * is given up already.
       *
       * @param {object} at The pointer.
       * @returns {boolean} Whether it is.
       */
      strayed: /* @__PURE__ */ __name((at) => {
        go(at);
        return held.current === null || woke.current !== null;
      }, "strayed"),
      /**
       * Take where it is let go of: on a card, on the ground, which opens the search, or where there is no map.
       *
       * @param {object} at The pointer.
       * @returns {void}
       */
      end: /* @__PURE__ */ __name((at) => {
        pointer.current = at;
        aim();
        rest2();
        const last = held.current?.aim ?? GROUND;
        if (last.kind === "card") {
          hold2(null);
          latest.current.drop(last.id);
        } else if (last.kind === "ground") {
          latest.current.drop(null);
        } else {
          hold2(null);
          latest.current.giveUp();
        }
      }, "end"),
      /**
       * Give it up.
       *
       * @returns {void}
       */
      drop: /* @__PURE__ */ __name(() => {
        rest2();
        hold2(null);
        latest.current.giveUp();
      }, "drop")
    };
    return {
      line,
      hold: hold2,
      rest: rest2,
      /**
       * Place it where the map and the cards are now, and look again at what is under it while the pointer has it.
       *
       * @returns {void}
       */
      again: /* @__PURE__ */ __name(() => {
        if (frame.current === 0) {
          place();
        } else if (!pans.current) {
          stir();
          aim();
        }
      }, "again"),
      /**
       * Whether one is being drawn.
       *
       * @returns {boolean} Whether it is.
       */
      drawing: /* @__PURE__ */ __name(() => frame.current !== 0, "drawing"),
      /**
       * How far round a card counts as the card.
       *
       * @returns {number} It, in pixels of the screen.
       */
      round: /* @__PURE__ */ __name(() => ROUND * latest.current.read().zoom, "round")
    };
  }, [canvas, originOf, place]);
  const { hold, rest, line: { drop } } = acts;
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !searching) {
      hold(null);
    }
    was.current = searching;
  }, [searching, hold]);
  useEffect(() => rest, [rest]);
  const { drawn: onmap, laid } = host;
  const stood = useRef(laid);
  useEffect(() => {
    if (stood.current !== laid && frame.current !== 0) {
      drop();
    }
    stood.current = laid;
  }, [laid, drop]);
  useEffect(() => {
    if (searching && !onmap) {
      latest.current.close();
    }
  }, [searching, onmap]);
  return {
    line: acts.line,
    drawing: acts.drawing,
    round: acts.round,
    from: drawn?.from ?? null,
    held: drawn !== null && !searching,
    aim: drawn?.aim ?? GROUND,
    layer,
    place: acts.again
  };
}, "useConnector");
export {
  useConnector
};
//# sourceMappingURL=useconnector.dev.js.map
