var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What says over the map that one branch stands alone there, with the way out of it; and, once it does not, what became of it, with
 * the way back. Both stand in one place, at the map's start under its headings: where the first was pressed the second is read.
 *
 * It gives way to what says that a press links two (LinkCapsule.tsx), which has the middle: beside it where both have room, else
 * under it. That is measured, since the words of both are in the viewer's language.
 *
 * What became of it stays until something else is chosen or it is closed, as what leads somewhere else than back does in the
 * message of the moves. With no way back it goes by itself. It is no message of theirs: that has one "Undo" at a time, and a
 * competency moved out of the branch would lose it to this.
 *
 * It says nothing to a screen reader by itself: the workspace's own region says it, once (usebranchalone.ts).
 *
 * @module     local_dimensions/hubv2/BranchCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TOLD } from "./MoveToast";
import { fill } from "./strings";
import { OVER_MAP } from "./useframing";
const GAP = 8;
const TOP = "--local-dimensions-hubv2-branchtop";
const underOf = /* @__PURE__ */ __name((box) => {
  const other = box.parentElement?.querySelector(OVER_MAP);
  if (!other) {
    return 0;
  }
  const [own, its] = [box.getBoundingClientRect(), other.getBoundingClientRect()];
  const clear = own.right + GAP <= its.left || its.right + GAP <= own.left;
  return clear ? 0 : other.offsetTop + other.offsetHeight + GAP;
}, "underOf");
const LEAST = 320;
const besideOf = /* @__PURE__ */ __name((box, cards) => {
  const [width, left, right] = [box.parentElement?.clientWidth ?? 0, box.offsetLeft, box.offsetLeft + box.offsetWidth];
  const level = cards.filter((card) => box.offsetTop < card.y + card.height + GAP && box.offsetTop + box.offsetHeight + GAP > card.y);
  if (level.every((card) => left >= card.x + card.width + GAP || right + GAP <= card.x)) {
    return null;
  }
  const [first, last] = [Math.min(...level.map(({ x }) => x)), Math.max(...level.map((card) => card.x + card.width))];
  const rtl = window.getComputedStyle(box).direction === "rtl";
  const edge = rtl ? width - right : left;
  const rooms = [first - GAP - edge, width - edge - last - GAP];
  const [start, end] = rtl ? rooms.reverse() : rooms;
  if (start >= LEAST) {
    return { side: "start", width: start };
  }
  return end >= LEAST ? { side: "end", width: end } : null;
}, "besideOf");
const TOOLS = ".local-dimensions-hubv2-maptools";
const cornerOf = /* @__PURE__ */ __name((box, under) => {
  const tools = under > 0 ? box.parentElement?.querySelector(TOOLS) : null;
  if (!tools || !box.parentElement) {
    return 0;
  }
  const top = tools.getBoundingClientRect().top - box.parentElement.getBoundingClientRect().top;
  return under + box.offsetHeight + GAP > top ? Math.round(Math.max(top, under)) : 0;
}, "cornerOf");
const usePlace = /* @__PURE__ */ __name((box, { onRoom, beside, left, alone, shuns }) => {
  const sided = useRef(null);
  const message = alone ? null : left?.text ?? null;
  const latest = useRef({ onRoom, beside });
  latest.current = { onRoom, beside };
  const place = useRef(() => void 0);
  place.current = () => {
    const element = box.current;
    if (!element) {
      return;
    }
    if (sided.current !== message) {
      sided.current = message;
      delete element.dataset.side;
      element.style.removeProperty("max-width");
      const place2 = message === null ? null : besideOf(element, shuns?.() ?? []);
      if (place2) {
        element.dataset.side = place2.side;
        element.style.setProperty("max-width", `${Math.floor(place2.width)}px`);
      }
    }
    delete element.dataset.place;
    element.removeAttribute("title");
    const under = underOf(element);
    const corner = alone ? cornerOf(element, under) : 0;
    if (under > 0) {
      element.style.setProperty(TOP, `${corner || under}px`);
    } else {
      element.style.removeProperty(TOP);
    }
    const { beside: other, onRoom: tell } = latest.current;
    if (corner > 0) {
      element.dataset.place = "corner";
      element.title = element.getAttribute("aria-label") ?? "";
      tell(other);
      return;
    }
    tell(under > 0 ? other + GAP + element.offsetHeight : Math.max(other, element.offsetHeight));
  };
  useLayoutEffect(() => place.current());
  useLayoutEffect(() => {
    const map = box.current?.parentElement;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place.current());
    if (map) {
      observer?.observe(map);
    }
    return () => {
      observer?.disconnect();
      latest.current.onRoom(0);
    };
  }, [box]);
}, "usePlace");
const useTold = /* @__PURE__ */ __name((text, held, onTold) => {
  const latest = useRef(onTold);
  latest.current = onTold;
  useEffect(() => {
    if (text === null || held) {
      return void 0;
    }
    const timer = window.setTimeout(() => latest.current?.(), TOLD);
    return () => window.clearTimeout(timer);
  }, [text, held]);
}, "useTold");
const BranchCapsule = /* @__PURE__ */ __name((props) => {
  const { labels, alone, left, heads } = props;
  const box = useRef(null);
  const [held, setHeld] = useState(false);
  usePlace(box, props);
  useTold(!alone && left?.back === null ? left.text : null, held, left?.onTold);
  const words = alone ? fill(labels.hubv2_branch_only, alone.name) : left?.text ?? "";
  const close = alone ? alone.onLeave : left?.onClose;
  const [before = "", after = ""] = labels.hubv2_branch_again.split("{$a}");
  const closes = alone ? labels.hubv2_cmd_wholetree : labels["core:closebuttontitle"];
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (!alone && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      left?.onClose();
    }
  }, "onKeyDown");
  const classes = [
    "local-dimensions-hubv2-branchcapsule",
    ...alone ? [] : ["local-dimensions-hubv2-branchcapsule--left"],
    ...heads ? ["local-dimensions-hubv2-branchcapsule--heads"] : [],
    // On a narrow page what can be done is on the last line, with the way out, and the words have theirs for themselves.
    ...[left, alone?.onRetry].some((act) => act) ? ["local-dimensions-hubv2-branchcapsule--acts"] : []
  ];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "group",
      "aria-label": words,
      "data-region": alone ? "branch-capsule" : "branch-left",
      className: classes.join(" "),
      onKeyDown,
      onMouseEnter: () => setHeld(true),
      onMouseLeave: () => setHeld(false),
      onFocus: () => setHeld(true),
      onBlur: () => setHeld(false),
      children: [
        alone ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-code-branch", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
          lineNumber: 261,
          columnNumber: 22
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-branchcapsule-words", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-branchcapsule-name", title: words, children: words }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
            lineNumber: 263,
            columnNumber: 17
          }),
          alone && alone.note !== "" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-branchcapsule-note", "data-region": "branch-note", title: alone.note, children: alone.note }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
            lineNumber: 265,
            columnNumber: 21
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
          lineNumber: 262,
          columnNumber: 13
        }),
        alone?.onRetry ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-branchcapsule-back",
            "data-action": "branch-retry",
            onClick: alone.onRetry,
            children: labels.hubv2_insights_retry
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
            lineNumber: 271,
            columnNumber: 17
          }
        ) : null,
        left && left.back !== null ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-branchcapsule-back",
            "data-action": "branch-again",
            title: left.back,
            "aria-label": left.back,
            dir: "auto",
            onClick: left.onBack,
            children: left.of === void 0 ? /* @__PURE__ */ jsxDEV("span", { children: left.back }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
              lineNumber: 280,
              columnNumber: 46
            }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
              /* @__PURE__ */ jsxDEV("span", { children: before }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
                lineNumber: 282,
                columnNumber: 29
              }),
              /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-branchcapsule-of", children: left.of }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
                lineNumber: 283,
                columnNumber: 29
              }),
              /* @__PURE__ */ jsxDEV("span", { children: after }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
                lineNumber: 284,
                columnNumber: 29
              })
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
              lineNumber: 281,
              columnNumber: 25
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
            lineNumber: 277,
            columnNumber: 17
          }
        ) : null,
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            "data-action": alone ? "whole-structure" : "branch-close",
            className: "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-branchcapsule-close",
            "aria-label": closes,
            title: closes,
            onClick: close,
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
              lineNumber: 292,
              columnNumber: 17
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
            lineNumber: 289,
            columnNumber: 13
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BranchCapsule.tsx",
      lineNumber: 258,
      columnNumber: 9
    }
  );
}, "BranchCapsule");
var BranchCapsule_default = BranchCapsule;
export {
  besideOf,
  cornerOf,
  BranchCapsule_default as default,
  underOf
};
//# sourceMappingURL=BranchCapsule.dev.js.map
