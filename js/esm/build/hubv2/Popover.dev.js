var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * A popover of the workspace's bar: a dialogue that is not modal, hung from the button that opened it. The context's list, the
 * structures' and, where the bar has no room for its field, the search.
 *
 * It has three parts: the head, which holds the search and is always in sight; the list, which scrolls; the foot. Where the
 * window is too short for the head, a list worth the name and the foot, the list and the foot scroll together under the head
 * (menukeys.placePopover() says where it goes).
 *
 * Escape closes it and gives the focus back to its button, and so does Tab past either end: what follows it on the page is not
 * what follows its button. A press outside closes it and leaves the focus where the press puts it. A press in a menu that hangs
 * from one of its rows, or in the message about the last action, is not outside. In a short window it lies over its own button:
 * a second press of a mouse that has not moved is meant for that, and closes it, whatever row is there by then.
 *
 * One that is tied to its button (`tied`) stays where it was put while what is done in it moves that button, and is placed again in
 * a window of another size alone: a list that slid under a pointer that did not move would have the next press land on something
 * else. Over its button it ends right at it, however little it holds yet, and once it was taller it stays so, or its field would
 * dance.
 *
 * It keeps every key it hears, but one its content says is the workspace's. React hands a portal's keys to the workspace, whose
 * Escape would release the picks and whose other keys are the tree's. A control inside that uses Escape itself stops it before it
 * gets here.
 *
 * @module     local_dimensions/hubv2/Popover
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { stands } from "./layerfocus";
import { putLayer, useFresh } from "./layerplace";
import { placePopover } from "./menukeys";
import { inSight, useInSight } from "./visibleheight";
const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex="0"]';
const ALONGSIDE = '.local-dimensions-hubv2-menu, [data-region="move-toast"]';
const Popover = /* @__PURE__ */ __name((props) => {
  const {
    label,
    region,
    id,
    anchor,
    width,
    listroom,
    initialFocus,
    rtl,
    tied = false,
    head,
    children,
    foot,
    passes,
    onClose
  } = props;
  const box = useRef(null);
  const headbox = useRef(null);
  const footbox = useRef(null);
  const listbox = useRef(null);
  const fresh = useFresh();
  const [short, setShort] = useState(false);
  const still = useRef(true);
  const needed = useRef(0);
  const at = useRef(null);
  const tallest = useRef(0);
  const latest = useRef({ onClose, anchor, width, listroom, rtl, tied });
  latest.current = { onClose, anchor, width, listroom, rtl, tied };
  const position = useCallback(() => {
    const { anchor: from, width: wide, listroom: room, rtl: backwards, tied: holds } = latest.current;
    const element = box.current;
    if (!element) {
      return;
    }
    if (!stands(from)) {
      latest.current.onClose();
      return;
    }
    if (fresh.current) {
      putLayer(element, { left: 0, top: 0, bottom: null, width: wide, minHeight: null }, false);
    }
    const frame = element.offsetHeight - element.clientHeight;
    const least = Math.max(
      needed.current,
      frame + (headbox.current?.offsetHeight ?? 0) + room + (footbox.current?.offsetHeight ?? 0)
    );
    needed.current = least;
    const view = { width: window.innerWidth, height: inSight().height };
    at.current = (holds ? at.current : null) ?? from.getBoundingClientRect();
    const next = placePopover(at.current, { width: wide, least }, view, backwards);
    const over = holds ? next.foot : null;
    tallest.current = over === null ? 0 : Math.max(tallest.current, element.offsetHeight);
    putLayer(element, {
      left: next.left,
      top: over === null ? next.top : null,
      bottom: over === null ? null : window.innerHeight - over,
      width: next.width,
      minHeight: over === null ? null : Math.min(tallest.current, next.maxheight),
      maxHeight: next.maxheight
    }, fresh.current);
    setShort(next.maxheight < least);
  }, [fresh]);
  useLayoutEffect(() => {
    position();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    [headbox.current, footbox.current, latest.current.tied ? listbox.current : null].forEach((part) => part && observer?.observe(part));
    const onResize = /* @__PURE__ */ __name(() => {
      needed.current = 0;
      at.current = null;
      position();
    }, "onResize");
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", position, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", position, true);
    };
  }, [position, anchor]);
  useInSight(position);
  useEffect(() => {
    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    (coarse ? box.current : initialFocus.current ?? box.current)?.focus({ preventScroll: true });
  }, [initialFocus]);
  useEffect(() => {
    const onPointer = /* @__PURE__ */ __name((event) => {
      const target = event.target;
      if (target && (box.current?.contains(target) || latest.current.anchor.contains(target) || target.closest(ALONGSIDE))) {
        return;
      }
      latest.current.onClose();
    }, "onPointer");
    const onMove = /* @__PURE__ */ __name((event) => {
      if (event.movementX || event.movementY) {
        still.current = false;
      }
    }, "onMove");
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("pointermove", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("pointermove", onMove, true);
    };
  }, []);
  const onClickCapture = /* @__PURE__ */ __name((event) => {
    const { left, right, top, bottom } = (tied ? at.current : null) ?? anchor.getBoundingClientRect();
    const over = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
    if (still.current && over && event.nativeEvent.pointerType === "mouse") {
      event.preventDefault();
      event.stopPropagation();
      anchor.focus();
      onClose();
    }
  }, "onClickCapture");
  const leaves = /* @__PURE__ */ __name((backwards) => {
    const stops = [...box.current?.querySelectorAll(FOCUSABLE) ?? []].filter(stands);
    const active = document.activeElement;
    return stops.length === 0 || (backwards ? active === stops[0] || active === box.current : active === stops[stops.length - 1]);
  }, "leaves");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (passes?.(event)) {
      return;
    }
    event.stopPropagation();
    if (event.defaultPrevented || !(event.key === "Escape" || event.key === "Tab" && leaves(event.shiftKey))) {
      return;
    }
    event.preventDefault();
    anchor.focus();
    onClose();
  }, "onKeyDown");
  return createPortal(
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: box,
        id,
        className: short ? "local-dimensions-hubv2-popover local-dimensions-hubv2-popover-short" : "local-dimensions-hubv2-popover",
        role: "dialog",
        "aria-label": label,
        "data-region": region,
        tabIndex: -1,
        onKeyDown,
        onClickCapture,
        children: [
          /* @__PURE__ */ jsxDEV("div", { ref: headbox, className: "local-dimensions-hubv2-popover-head", children: head }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Popover.tsx",
            lineNumber: 282,
            columnNumber: 13
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-popover-body", children: [
            /* @__PURE__ */ jsxDEV("div", { ref: listbox, className: "local-dimensions-hubv2-popover-list", children }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Popover.tsx",
              lineNumber: 284,
              columnNumber: 17
            }),
            foot ? /* @__PURE__ */ jsxDEV("div", { ref: footbox, className: "local-dimensions-hubv2-popover-foot", children: foot }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Popover.tsx",
              lineNumber: 285,
              columnNumber: 25
            }) : null
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Popover.tsx",
            lineNumber: 283,
            columnNumber: 13
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Popover.tsx",
        lineNumber: 270,
        columnNumber: 9
      }
    ),
    document.body
  );
}, "Popover");
var Popover_default = Popover;
export {
  Popover_default as default
};
//# sourceMappingURL=Popover.dev.js.map
