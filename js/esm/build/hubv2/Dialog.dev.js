var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace's modal dialogue: the frame of the command palette, of "Move to", of the questions (Question.tsx) and of the
 * windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace. One over another is written beside it, and makes it inert (dialogstack.ts).
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * A press on the veil of a question that comes by itself (sudden) closes nothing either: it comes while the person presses one item
 * after another, and the press was meant for the one under it.
 *
 * One that is a sheet (PanelSheet.tsx) stands at the window's foot, and keeps the page behind it from scrolling, though not from
 * the focus: nothing takes it there.
 *
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 * As that gets less, what has the focus in it is brought back into sight. And the page behind it is put back where that keyboard
 * took it from, before the focus returns (pagekept.ts).
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { enter } from "./dialogstack";
import { watchFocus } from "./layerfocus";
import { keepPage } from "./pagekept";
import { WINDOW, markLow, useBroughtBack, useInSight } from "./visibleheight";
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]';
const pageOf = /* @__PURE__ */ __name((element) => {
  let page = element;
  while (page && page.parentElement !== document.body) {
    page = page.parentElement;
  }
  return page;
}, "pageOf");
const Dialog = /* @__PURE__ */ __name((props) => {
  const {
    labelledby,
    describedby,
    className,
    initialFocus,
    returnTo,
    holds = "controls",
    sudden = false,
    rises = false,
    sheet = false,
    onClose,
    onEscape,
    onLostFocus,
    held,
    children
  } = props;
  const veil = useRef(null);
  const box = useRef(null);
  const place = useRef(null);
  const latest = useRef({ onLostFocus, returnTo });
  latest.current = { onLostFocus, returnTo };
  const { ask, moved } = useBroughtBack(() => {
    const active = document.activeElement;
    if (box.current?.contains(active)) {
      active?.scrollIntoView?.({ block: "nearest" });
    }
  });
  const tall = useRef(Infinity);
  useInSight(({ height, top }) => {
    const layer2 = veil.current;
    if (!layer2) {
      return;
    }
    layer2.style.setProperty(WINDOW, `${height}px`);
    layer2.style.setProperty("top", `${top}px`);
    const another = markLow(layer2, height);
    if ((another || height < tall.current) && box.current?.contains(document.activeElement)) {
      ask();
    } else {
      moved();
    }
    tall.current = height;
  });
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const back = keepPage();
    initialFocus.current?.focus();
    const inform = holds === "form";
    const page = sheet ? null : void 0;
    const leave = enter(veil.current, inform ? pageOf(place.current) : page);
    const unwatch = inform ? watchFocus(() => initialFocus.current) : void 0;
    return () => {
      leave();
      unwatch?.();
      back();
      if (latest.current.returnTo === "opener" && opener && opener !== document.body && opener.isConnected) {
        opener.focus({ preventScroll: true });
      } else {
        latest.current.onLostFocus();
      }
    };
  }, [initialFocus, holds, sheet]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      if (event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (!onEscape?.()) {
        onClose();
      }
      return;
    }
    if (event.key !== "Tab" || !box.current) {
      return;
    }
    const focusable = [...box.current.querySelectorAll(FOCUSABLE)].filter((element) => !element.hidden);
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    const inside = [box.current, ...box.current.querySelectorAll("*")];
    if (event.shiftKey && inside.indexOf(active) <= inside.indexOf(first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }, "onKeyDown");
  const onVeil = /* @__PURE__ */ __name((event) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    event.preventDefault();
    if (holds !== "form" && !sudden) {
      onClose();
    }
  }, "onVeil");
  const layer = createPortal(
    /* @__PURE__ */ jsxDEV("div", { ref: veil, className: [
      "local-dimensions-hubv2-scrim",
      ...holds === "form" ? ["moodle-has-zindex"] : [],
      ...rises ? ["local-dimensions-hubv2-scrim--rises"] : [],
      ...sheet ? ["local-dimensions-hubv2-scrim--sheet"] : []
    ].join(" "), onMouseDown: onVeil, children: /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: box,
        className,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": labelledby,
        "aria-describedby": describedby,
        "data-region": "modal",
        tabIndex: holds === "form" ? -1 : void 0,
        ...held,
        onKeyDown,
        children
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
        lineNumber: 230,
        columnNumber: 13
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
      lineNumber: 227,
      columnNumber: 9
    }),
    document.body
  );
  return holds === "form" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { ref: place, hidden: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
      lineNumber: 242,
      columnNumber: 33
    }),
    layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
    lineNumber: 242,
    columnNumber: 31
  }) : layer;
}, "Dialog");
var Dialog_default = Dialog;
export {
  Dialog_default as default
};
//# sourceMappingURL=Dialog.dev.js.map
