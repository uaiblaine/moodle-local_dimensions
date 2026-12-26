var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own.
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { useRoom } from "./useroom";
const TOLD = 2e4;
const classOf = /* @__PURE__ */ __name(({ failed, notice, undo }) => {
  if (!failed && !notice) {
    return "local-dimensions-hubv2-movetoast";
  }
  return failed || undo ? "local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole" : "local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told";
}, "classOf");
const MoveToast = /* @__PURE__ */ __name((props) => {
  const { labels, toast, onUndo, onAgain, onClose, onRoom } = props;
  const box = useRef(null);
  const latest = useRef(onClose);
  latest.current = onClose;
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const kept = toast.failed || toast.going || pointed || focused;
  const tail = toast.tail ?? "";
  useEffect(() => {
    if (kept) {
      return void 0;
    }
    const timer = window.setTimeout(() => latest.current(false), TOLD);
    return () => window.clearTimeout(timer);
  }, [kept, toast.serial]);
  useRoom(box, onRoom);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    }
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      "data-region": "move-toast",
      className: classOf(toast),
      onMouseEnter: () => setPointed(true),
      onMouseLeave: () => setPointed(false),
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
      onKeyDown,
      children: [
        tail === "" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-movetoast-text", title: toast.said, children: toast.text }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 118,
          columnNumber: 17
        }) : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split", title: toast.said, children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-movetoast-where", children: toast.text.slice(0, -tail.length).trimEnd() }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
            lineNumber: 121,
            columnNumber: 21
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-movetoast-tail", children: tail }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
            lineNumber: 125,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 120,
          columnNumber: 17
        }),
        toast.undo ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-movetoast-button", onClick: onUndo, children: labels.hubv2_undo }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 129,
          columnNumber: 17
        }) : null,
        toast.flight ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-movetoast-button", onClick: onAgain, children: labels.hubv2_move_readagain }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 134,
          columnNumber: 17
        }) : null,
        toast.going ? null : /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-movetoast-close",
            "aria-label": labels["core:closebuttontitle"],
            onClick: () => onClose(true),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
              lineNumber: 142,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
            lineNumber: 140,
            columnNumber: 17
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 110,
      columnNumber: 9
    }
  );
}, "MoveToast");
var MoveToast_default = MoveToast;
export {
  TOLD,
  MoveToast_default as default
};
//# sourceMappingURL=MoveToast.dev.js.map
