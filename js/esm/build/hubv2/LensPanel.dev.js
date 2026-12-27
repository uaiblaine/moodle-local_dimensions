var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The "Check" button of the workspace's bar, and what the checker (Checker.tsx) shares with a lens's list (LensList.tsx): the
 * insights' states, a name that may not be known yet, and a list's pages.
 *
 * A list names competencies the tree may not have loaded: a name the workspace does not know yet is a grey block until it
 * does (the component asks for the names it shows, a page at a time, through `need`).
 *
 * @module     local_dimensions/hubv2/LensPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect } from "react";
import { BAR_TIP } from "./barfit";
import { useHeldFocus } from "./heldfocus";
import { fill, fillCount } from "./strings";
const LIST_PAGE = 50;
const Name = /* @__PURE__ */ __name(({ name }) => name !== null ? /* @__PURE__ */ jsxDEV(Fragment, { children: name }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
  lineNumber: 48,
  columnNumber: 84
}) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-name", "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
  lineNumber: 49,
  columnNumber: 5
}), "Name");
const useNames = /* @__PURE__ */ __name((ids, need) => {
  const key = ids.join(",");
  useEffect(() => {
    if (key !== "") {
      need(key.split(",").map(Number));
    }
  }, [key, need]);
}, "useNames");
const ShowMore = /* @__PURE__ */ __name(({ labels, left, onMore }) => left > 0 ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 align-self-start", "data-control": "more", onClick: onMore, children: fill(labels.hubv2_showmore, String(Math.min(left, LIST_PAGE))) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
  lineNumber: 75,
  columnNumber: 5
}) : null, "ShowMore");
const CheckButton = /* @__PURE__ */ __name(({ labels, findings, open, buttonRef, onToggle }) => /* @__PURE__ */ jsxDEV(
  "button",
  {
    ref: buttonRef,
    type: "button",
    className: `${BAR_TIP} local-dimensions-hubv2-checkbtn local-dimensions-hubv2-bartool local-dimensions-hubv2-iconbtn`,
    "data-dim-tip": labels.hubv2_checker,
    "aria-label": [labels.hubv2_checker, ...findings ? [fillCount(labels, "hubv2_findings", findings)] : []].join(", "),
    "aria-pressed": open,
    onClick: onToggle,
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list-check", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 107,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-toolword", children: labels.hubv2_checker }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 108,
        columnNumber: 9
      }),
      findings ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-checkcount", children: findings }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 109,
        columnNumber: 21
      }) : null
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
    lineNumber: 98,
    columnNumber: 5
  }
), "CheckButton");
const InsightsStatus = /* @__PURE__ */ __name((props) => {
  const { labels, state, onRetry, headingRef, quiet = false, told = false } = props;
  const held = useHeldFocus(() => headingRef?.current);
  const role = quiet ? "status" : "alert";
  if (state.status === "failed") {
    return /* @__PURE__ */ jsxDEV(
      "div",
      {
        className: quiet ? "local-dimensions-hubv2-failed" : "local-dimensions-hubv2-insights-failed",
        role: told ? void 0 : role,
        ...held,
        children: [
          /* @__PURE__ */ jsxDEV("p", { className: quiet ? "mb-0" : "mb-2", children: labels.hubv2_insights_failed }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
            lineNumber: 141,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              onClick: onRetry,
              className: quiet ? "btn btn-link btn-sm p-0 text-start" : "btn btn-sm btn-outline-secondary",
              children: labels.hubv2_insights_retry
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
              lineNumber: 142,
              columnNumber: 17
            }
          )
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 139,
        columnNumber: 13
      }
    );
  }
  if (state.index === null) {
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-insights-loading", "aria-busy": "true", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 153,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 154,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 155,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 152,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: labels.hubv2_insights_loading }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 157,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 151,
      columnNumber: 13
    });
  }
  return null;
}, "InsightsStatus");
export {
  CheckButton,
  InsightsStatus,
  LIST_PAGE,
  Name,
  ShowMore,
  useNames
};
//# sourceMappingURL=LensPanel.dev.js.map
