var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 * What went wrong is the exception: until it is closed it stands over what is told after it, each with its own "Read again".
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed, also once the time of what is told under it is up. So does what leads somewhere else than back.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own. What became of two is read
 * whole; in a low window while they are related one pair after another it is one line, whose names are cut (the stylesheet).
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useEffect, useRef, useState } from "react";
import { useRoom } from "./useroom";
const TOLD = 2e4;
const classOf = /* @__PURE__ */ __name(({ failed, notice, undo, standing, whole, parts }) => {
  const wrong = failed || standing.length > 0;
  if (!wrong && !notice && !whole) {
    return "local-dimensions-hubv2-movetoast";
  }
  const read = wrong || undo ? "local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole" : "local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told";
  return !wrong && parts ? `${read} local-dimensions-hubv2-movetoast--named` : read;
}, "classOf");
const Told = /* @__PURE__ */ __name(({ labels, item, tail = "", onAgain }) => {
  const { text, said, flight, parts } = item;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    tail === "" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-movetoast-text", title: said, children: parts ? parts.map((part, index) => /* @__PURE__ */ jsxDEV("span", { className: part.name ? "local-dimensions-hubv2-movetoast-name" : void 0, children: part.text }, index, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 93,
      columnNumber: 25
    })) : text }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 91,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split", title: said, children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-movetoast-where", children: text.slice(0, -tail.length).trimEnd() }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
        lineNumber: 100,
        columnNumber: 21
      }),
      " ",
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-movetoast-tail", children: tail }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
        lineNumber: 104,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 99,
      columnNumber: 17
    }),
    flight ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-movetoast-button", onClick: () => onAgain(flight), children: labels.hubv2_move_readagain }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 108,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
    lineNumber: 89,
    columnNumber: 9
  });
}, "Told");
const MoveToast = /* @__PURE__ */ __name((props) => {
  const { labels, toast, onUndo, onAgain, onClose, onTold, onRoom, onPressed } = props;
  const box = useRef(null);
  const latest = useRef(onTold);
  latest.current = onTold;
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const kept = toast.failed || toast.going || toast.notice?.way !== void 0 || pointed || focused;
  useEffect(() => {
    if (kept) {
      return void 0;
    }
    const timer = window.setTimeout(() => latest.current(), TOLD);
    return () => window.clearTimeout(timer);
  }, [kept, toast.serial]);
  useRoom(box, onRoom);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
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
      onClickCapture: onPressed,
      onKeyDown,
      children: [
        [...toast.standing, toast].map((item) => /* @__PURE__ */ jsxDEV(Fragment2, { children: /* @__PURE__ */ jsxDEV(Told, { labels, item, tail: item === toast ? toast.tail : "", onAgain }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 167,
          columnNumber: 21
        }) }, item.serial, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 166,
          columnNumber: 17
        })),
        toast.undo ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-movetoast-button", onClick: onUndo, children: toast.notice?.way ?? labels.hubv2_undo }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
          lineNumber: 171,
          columnNumber: 17
        }) : null,
        toast.going && toast.standing.length === 0 ? null : /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-movetoast-close",
            "aria-label": labels["core:closebuttontitle"],
            onClick: onClose,
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
              lineNumber: 179,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
            lineNumber: 177,
            columnNumber: 17
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MoveToast.tsx",
      lineNumber: 156,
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
