var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace's modal dialogue: the frame of the command palette, of "Move to" and of the windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace.
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { watchFocus } from "./layerfocus";
const HELD = "local-dimensions-hubv2-held";
const SCROLLBAR = "--local-dimensions-hubv2-scrollbar";
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]';
const pageOf = /* @__PURE__ */ __name((element) => {
  let page = element;
  while (page && page.parentElement !== document.body) {
    page = page.parentElement;
  }
  return page;
}, "pageOf");
const holdPage = /* @__PURE__ */ __name((page) => {
  const { body, documentElement } = document;
  const inert = page !== null && !page.hasAttribute("inert");
  if (inert) {
    page.setAttribute("inert", "");
  }
  body.style.setProperty(SCROLLBAR, `${Math.max(0, window.innerWidth - documentElement.clientWidth)}px`);
  body.classList.add(HELD);
  return () => {
    if (inert) {
      page.removeAttribute("inert");
    }
    body.classList.remove(HELD);
    body.style.removeProperty(SCROLLBAR);
  };
}, "holdPage");
const Dialog = /* @__PURE__ */ __name((props) => {
  const {
    labelledby,
    describedby,
    className,
    initialFocus,
    returnTo,
    holds = "controls",
    rises = false,
    onClose,
    onLostFocus,
    held,
    children
  } = props;
  const box = useRef(null);
  const place = useRef(null);
  const latest = useRef({ onLostFocus, returnTo });
  latest.current = { onLostFocus, returnTo };
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    initialFocus.current?.focus();
    const letgo = holds === "form" ? [holdPage(pageOf(place.current)), watchFocus(() => initialFocus.current)] : [];
    return () => {
      letgo.forEach((release) => release());
      if (latest.current.returnTo === "opener" && opener && opener !== document.body && opener.isConnected) {
        opener.focus({ preventScroll: true });
      } else {
        latest.current.onLostFocus();
      }
    };
  }, [initialFocus, holds]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      if (event.defaultPrevented) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      onClose();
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
    if (holds === "form") {
      event.preventDefault();
    } else {
      onClose();
    }
  }, "onVeil");
  const layer = createPortal(
    /* @__PURE__ */ jsxDEV("div", { className: [
      "local-dimensions-hubv2-scrim",
      ...holds === "form" ? ["moodle-has-zindex"] : [],
      ...rises ? ["local-dimensions-hubv2-scrim--rises"] : []
    ].join(" "), onMouseDown: onVeil, children: /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: box,
        className,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": labelledby,
        "aria-describedby": describedby,
        "data-region": holds === "form" ? "modal" : void 0,
        tabIndex: holds === "form" ? -1 : void 0,
        ...held,
        onKeyDown,
        children
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
        lineNumber: 204,
        columnNumber: 13
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
      lineNumber: 202,
      columnNumber: 9
    }),
    document.body
  );
  return holds === "form" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { ref: place, hidden: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
      lineNumber: 216,
      columnNumber: 33
    }),
    layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Dialog.tsx",
    lineNumber: 216,
    columnNumber: 31
  }) : layer;
}, "Dialog");
var Dialog_default = Dialog;
export {
  Dialog_default as default
};
//# sourceMappingURL=Dialog.dev.js.map
