var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A row of the outline dragged by the mouse: from the press to the place it is let go over.
 *
 * It only finds a place. What the place means is droptarget.ts's, and a drop is a move like any other, asked of the workspace
 * (moves.move()), which reads the branches again before anything is written. "Move to" reaches every place a drag does, by
 * keyboard, so a finger and a pen keep their scroll and their long press.
 *
 * A press is a click until the pointer has gone further than a hand that means to stay still and QUICK has passed: let go
 * before that it selects the row pressed, wherever it ends, so a trembling or hurried click moves nothing. The list takes hold
 * of the pointer only then, or a plain click would never reach its row. The click the browser sends after a drag is swallowed.
 * A row taken hold of while a move is out waits with words, and becomes a drag where the pointer is once that move has ended. The
 * rows may have moved under it at that moment, so it is dropped nowhere until the person has gone on with it. Escape gives it up,
 * waiting or not.
 *
 * Near an edge the list scrolls, but only for a pointer that went towards it: the last row in sight is at the edge, and would run
 * away under a hand that has not moved.
 *
 * A list with no levels drags by the same rules (`flat`): a place there is before or after a row, and nothing opens.
 *
 * The rows are measured where they are drawn, each time: the list scrolls under a pointer that stands still. React hears of a
 * drag only when its target changes; the copy that follows the pointer is moved by its style.
 *
 * @module     local_dimensions/hubv2/usetreedrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { DWELL_MS, EDGE_EVERY, EDGE_WAIT, dropTarget, edgeStep, flatTarget, meansEdge, opensOnRest, pointAt } from "./droptarget";
import { ownsPress, withinReach } from "./gestures";
import { ghostPlace } from "./ghostplace";
import { competencyKey } from "./graph";
import { pageScroller, scrollerOf } from "./scroller";
const QUICK = 200;
const shownOf = /* @__PURE__ */ __name((element) => {
  const box = element.getBoundingClientRect();
  return { top: Math.max(0, box.top), bottom: Math.min(window.innerHeight, box.bottom) };
}, "shownOf");
const childAt = /* @__PURE__ */ __name((list, y) => {
  let from = 0;
  let to = list.children.length;
  while (from < to) {
    const middle = Math.floor((from + to) / 2);
    if (list.children[middle].getBoundingClientRect().bottom > y) {
      to = middle;
    } else {
      from = middle + 1;
    }
  }
  return list.children[from] ?? null;
}, "childAt");
const lookAt = /* @__PURE__ */ __name((list, { x, y }, rtl) => {
  const box = list.getBoundingClientRect();
  const shown = shownOf(list);
  if (x < box.left || x > box.right || y < shown.top || y > shown.bottom) {
    return null;
  }
  const child = childAt(list, y);
  if (!child) {
    return "below";
  }
  const { key = child.dataset.after, after } = child.dataset;
  if (key === void 0) {
    return null;
  }
  const row = child.getBoundingClientRect();
  return { key, ratio: after ? 1 : Math.max(0, (y - row.top) / row.height), inset: rtl ? box.right - x : x - box.left };
}, "lookAt");
const swallowClick = /* @__PURE__ */ __name(() => {
  const stop = /* @__PURE__ */ __name((event) => {
    event.preventDefault();
    event.stopPropagation();
  }, "stop");
  document.addEventListener("click", stop, true);
  window.setTimeout(() => document.removeEventListener("click", stop, true), 0);
}, "swallowClick");
const indexOf = /* @__PURE__ */ __name((host, key) => host.flat ? host.flat.findIndex((id) => String(id) === key) : host.rows.findIndex((row) => row.key === key), "indexOf");
const isDrawn = /* @__PURE__ */ __name((host, id) => indexOf(host, host.flat ? String(id) : competencyKey(id)) >= 0, "isDrawn");
const judge = /* @__PURE__ */ __name((host, id, pointed) => host.flat ? flatTarget(host.flat, id, pointed) : dropTarget(host.rows, host.tree, id, pointed), "judge");
const useTreeDrag = /* @__PURE__ */ __name((list, ghost, host, rows, working) => {
  const [dragged, setDragged] = useState(null);
  const [barred, setBarred] = useState(null);
  const [drag] = useState(() => {
    let phase = "none";
    let press2 = { id: 0, pointerid: 0, x: 0, y: 0, at: 0 };
    let pointer = { x: 0, y: 0 };
    let far = false;
    let gap = null;
    let target = { kind: "none" };
    let waiting = 0;
    let edge = 0;
    let step = 0;
    let been = { high: 0, low: 0 };
    let why = null;
    let woke = null;
    let resting = { on: "", timer: 0 };
    const heard = [];
    const at = /* @__PURE__ */ __name(() => host.current, "at");
    const note = /* @__PURE__ */ __name((event) => {
      pointer = { x: event.clientX, y: event.clientY };
      been = { high: Math.min(been.high, pointer.y), low: Math.max(been.low, pointer.y) };
      if (woke && !withinReach(woke, pointer)) {
        woke.left = true;
      }
    }, "note");
    const place2 = /* @__PURE__ */ __name(() => {
      const element = ghost.current;
      if (element) {
        const size = { width: element.offsetWidth, height: element.offsetHeight };
        const view = { width: window.innerWidth, height: window.innerHeight };
        const { left, top } = ghostPlace(pointer, size, view, at().rtl);
        element.style.left = `${left}px`;
        element.style.top = `${top}px`;
      }
    }, "place");
    const clear = /* @__PURE__ */ __name(() => {
      window.clearTimeout(waiting);
      window.clearTimeout(resting.timer);
      window.clearTimeout(edge);
      waiting = 0;
      edge = 0;
      resting = { on: "", timer: 0 };
      setBarred(null);
      if (phase === "dragging") {
        setDragged(null);
        if (list.current?.hasPointerCapture?.(press2.pointerid)) {
          list.current.releasePointerCapture(press2.pointerid);
        }
        at().ended();
      }
    }, "clear");
    const stop = /* @__PURE__ */ __name(() => {
      clear();
      phase = "none";
      heard.forEach(([type, listener]) => document.removeEventListener(type, listener, true));
    }, "stop");
    const spend = /* @__PURE__ */ __name(() => {
      clear();
      phase = "spent";
    }, "spend");
    const rest = /* @__PURE__ */ __name((pointed) => {
      const ground = at();
      if (ground.flat) {
        return;
      }
      const opens = opensOnRest(ground.rows, ground.tree, press2.id, pointed);
      const on = opens ? `${opens.kind} ${opens.parent}` : "";
      if (on === resting.on) {
        return;
      }
      window.clearTimeout(resting.timer);
      resting = { on, timer: opens ? window.setTimeout(() => {
        const now = at();
        if (!now.flat) {
          now[opens.kind](opens.parent);
        }
      }, DWELL_MS) : 0 };
    }, "rest");
    const aim = /* @__PURE__ */ __name(() => {
      const seen = list.current ? lookAt(list.current, pointer, at().rtl) : null;
      const row = seen === null || seen === "below" ? -1 : indexOf(at(), seen.key);
      let pointed = seen === "below" ? seen : null;
      if (seen !== null && seen !== "below" && row >= 0) {
        ({ gap, pointed } = pointAt(gap, row, seen.ratio, seen.inset));
      } else {
        gap = null;
      }
      const next = judge(at(), press2.id, pointed);
      if (JSON.stringify(next) !== JSON.stringify(target)) {
        target = next;
        setDragged({ id: press2.id, target });
      }
      rest(pointed);
    }, "aim");
    const nearEdge = /* @__PURE__ */ __name(() => {
      const element = list.current;
      if (!element) {
        return;
      }
      const scroller = scrollerOf(element);
      const { left, right } = element.getBoundingClientRect();
      const { top, bottom } = scroller === pageScroller() ? { top: 0, bottom: window.innerHeight } : shownOf(scroller);
      const near = edgeStep(pointer.y, top, bottom);
      step = pointer.x < left || pointer.x > right || !meansEdge(been, pointer.y, top, bottom) ? 0 : near;
      const roll = /* @__PURE__ */ __name(() => {
        scroller.scrollBy({ top: step, behavior: "instant" });
        aim();
        edge = window.setTimeout(roll, EDGE_EVERY);
      }, "roll");
      if (step === 0) {
        window.clearTimeout(edge);
        edge = 0;
      } else if (edge === 0) {
        edge = window.setTimeout(roll, EDGE_WAIT);
      }
    }, "nearEdge");
    const follow = /* @__PURE__ */ __name(() => {
      aim();
      nearEdge();
      place2();
    }, "follow");
    const start = /* @__PURE__ */ __name(() => {
      waiting = 0;
      const bar = at().bar();
      if (bar === "silent" || !list.current || !isDrawn(at(), press2.id)) {
        stop();
        return;
      }
      if (bar !== null) {
        phase = "barred";
        why = bar;
        setBarred(bar);
        return;
      }
      phase = "dragging";
      gap = null;
      target = { kind: "none" };
      list.current.setPointerCapture?.(press2.pointerid);
      at().began(press2.id);
      setDragged({ id: press2.id, target });
      follow();
    }, "start");
    const onMove = /* @__PURE__ */ __name((event) => {
      if (event.pointerId !== press2.pointerid) {
        return;
      }
      if (event.buttons !== 1) {
        if (phase === "dragging" && event.buttons % 2 === 1) {
          spend();
        } else if (phase !== "spent" || event.buttons % 2 === 0) {
          stop();
        }
        return;
      }
      note(event);
      if (phase === "dragging") {
        follow();
      } else if (phase === "barred") {
        place2();
      } else if (phase === "pressed" && waiting === 0) {
        far = far || !withinReach(press2, pointer);
        const left = QUICK - (event.timeStamp - press2.at);
        if (far && left <= 0) {
          start();
        } else if (far) {
          waiting = window.setTimeout(start, left);
        }
      }
    }, "onMove");
    const onUp = /* @__PURE__ */ __name((event) => {
      if (event.pointerId !== press2.pointerid) {
        return;
      }
      const { id } = press2;
      const was = phase;
      const quick = event.timeStamp - press2.at < QUICK;
      if (was === "dragging") {
        note(event);
        aim();
      }
      const unmeant = woke !== null && (!woke.left || event.timeStamp - woke.at < QUICK);
      const last = target;
      stop();
      if (was === "barred" || was === "pressed" && !far) {
        return;
      }
      swallowClick();
      if (unmeant) {
        return;
      }
      if (was === "pressed" || was === "dragging" && (quick || last.kind === "same")) {
        at().select(id);
      } else if (was === "dragging" && last.kind === "place") {
        at().drop(id, last.place);
      }
    }, "onUp");
    const onCancel = /* @__PURE__ */ __name(() => stop(), "onCancel");
    const onLost = /* @__PURE__ */ __name(() => {
      if (phase === "dragging") {
        spend();
      }
    }, "onLost");
    const onKey = /* @__PURE__ */ __name((event) => {
      if (phase === "barred" && event.key === "Escape") {
        spend();
        if (why === "moves") {
          event.stopPropagation();
          event.preventDefault();
        }
        return;
      }
      if (phase !== "dragging") {
        return;
      }
      event.stopPropagation();
      if (!event.ctrlKey && !event.metaKey) {
        event.preventDefault();
      }
      if (event.key === "Escape") {
        spend();
        at().cancelled();
      }
    }, "onKey");
    const onMenu = /* @__PURE__ */ __name((event) => {
      if (phase === "dragging" || phase === "spent") {
        event.preventDefault();
        event.stopPropagation();
      }
    }, "onMenu");
    const onScroll = /* @__PURE__ */ __name(() => {
      if (phase === "dragging") {
        aim();
      }
    }, "onScroll");
    heard.push(
      ["pointermove", onMove],
      ["pointerup", onUp],
      ["pointercancel", onCancel],
      ["lostpointercapture", onLost],
      ["keydown", onKey],
      ["contextmenu", onMenu],
      ["scroll", onScroll]
    );
    return {
      place: place2,
      stop,
      /**
       * Whether a row is being dragged.
       *
       * @returns {boolean} Whether one is.
       */
      active: /* @__PURE__ */ __name(() => phase === "dragging", "active"),
      /**
       * Take a press on a competency's row: the main button of a mouse, with no key held, on no control of the row's.
       *
       * @param {number} id The competency.
       * @param {object} event The pointer event.
       * @returns {void}
       */
      press: /* @__PURE__ */ __name((id, event) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || ownsPress(event.target) || at().bar() === "silent") {
          return;
        }
        stop();
        phase = "pressed";
        far = false;
        woke = null;
        pointer = { x: event.clientX, y: event.clientY };
        been = { high: pointer.y, low: pointer.y };
        press2 = { id, pointerid: event.pointerId, ...pointer, at: event.timeStamp };
        heard.forEach(([type, listener]) => document.addEventListener(type, listener, true));
      }, "press"),
      /**
       * Take up the row that waited for a move to end, with the button still down.
       *
       * @returns {void}
       */
      freed: /* @__PURE__ */ __name(() => {
        if (phase === "barred") {
          setBarred(null);
          woke = { ...pointer, at: performance.now(), left: false };
          start();
        }
      }, "freed"),
      /**
       * Look again after the rows changed: a branch opened, a page came, or the competency went.
       *
       * @returns {void}
       */
      redrawn: /* @__PURE__ */ __name(() => {
        if (phase !== "dragging") {
          return;
        }
        if (isDrawn(at(), press2.id)) {
          aim();
        } else {
          spend();
        }
      }, "redrawn")
    };
  });
  useEffect(() => drag.redrawn(), [drag, rows]);
  useEffect(() => {
    if (!working) {
      drag.freed();
    }
  }, [drag, working]);
  useEffect(() => () => drag.stop(), [drag]);
  const { active, press, place } = drag;
  return { dragged, barred, active, press, place };
}, "useTreeDrag");
export {
  QUICK,
  swallowClick,
  useTreeDrag
};
//# sourceMappingURL=usetreedrag.dev.js.map
