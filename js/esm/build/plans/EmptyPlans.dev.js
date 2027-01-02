var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What stands where templates would: that there is none, why, and what to begin with; or that they could not be read.
 *
 * Over the whole workspace where there is nothing else to show (standsAlone()), else in the list's place. It offers what makes a
 * template only to whoever may make one. What could not be read is never told as none.
 *
 * @module     local_dimensions/plans/EmptyPlans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { fill } from "../hubv2/strings";
import { emptyOf } from "./store";
const ICONS = {
  site: "fa-clipboard-list",
  place: "fa-clipboard-list",
  has: "fa-filter",
  hidden: "fa-eye-slash",
  failed: "fa-triangle-exclamation"
};
const standsAlone = /* @__PURE__ */ __name(({ list, detail }, lost) => emptyOf(list) === "site" || lost && detail.detail === null, "standsAlone");
const useLost = /* @__PURE__ */ __name((status) => {
  const was = useRef(false);
  was.current = status === "failed" || was.current && status === "reading";
  return { lost: was.current, again: was.current && status === "reading" };
}, "useLost");
const wordsOf = /* @__PURE__ */ __name(({ labels, kind, place, cancreate }) => {
  switch (kind) {
    case "failed":
      return { title: labels.hubplans_failed, text: labels.hubplans_failed_text };
    case "has":
      return { title: labels.hubplans_none_has, text: "" };
    case "hidden":
      return { title: labels.hubplans_allhidden, text: "" };
    default:
      if (!cancreate) {
        return { title: labels.hubplans_empty_reader, text: "" };
      }
      return kind === "place" ? { title: fill(labels.hubplans_none_here, place), text: "" } : { title: labels.hubplans_empty_title, text: labels.hubplans_empty_text };
  }
}, "wordsOf");
const Ways = /* @__PURE__ */ __name((props) => {
  const { labels, kind, cancreate, busy = false, onNew, onImport, onShowHidden, onWhole, onAgain } = props;
  if (kind === "failed") {
    return onAgain ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-outline-secondary",
        "aria-disabled": busy ? true : void 0,
        onClick: () => busy ? void 0 : onAgain(),
        children: [
          busy ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
            lineNumber: 125,
            columnNumber: 25
          }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
            lineNumber: 126,
            columnNumber: 23
          }),
          labels.hubv2_insights_retry
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 123,
        columnNumber: 13
      }
    ) : null;
  }
  if (kind === "site") {
    return cancreate ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      onNew ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", onClick: (event) => onNew(event.currentTarget), children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
          lineNumber: 136,
          columnNumber: 25
        }),
        labels.hubplans_new
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 135,
        columnNumber: 21
      }) : null,
      onImport ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: (event) => onImport(event.currentTarget), children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-upload me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
          lineNumber: 141,
          columnNumber: 25
        }),
        labels.hubplans_import
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 140,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
      lineNumber: 133,
      columnNumber: 13
    }) : null;
  }
  const [word, run] = kind === "hidden" ? [labels.central_plans_showdisabled, onShowHidden] : [labels.hubplans_allcontexts, onWhole];
  return run ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: run, children: word }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
    lineNumber: 149,
    columnNumber: 18
  }) : null;
}, "Ways");
const EmptyPlans = /* @__PURE__ */ __name((props) => {
  const { labels, kind, corepage, titleRef } = props;
  const { title, text } = wordsOf(props);
  const failed = kind === "failed";
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty local-dimensions-plans-empty", "data-region": "plans-empty", "data-kind": kind, children: [
    /* @__PURE__ */ jsxDEV(
      "span",
      {
        className: `local-dimensions-hubv2-oempty-icon${failed ? " local-dimensions-hubv2-oempty-icon--warning" : ""}`,
        "aria-hidden": "true",
        children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${ICONS[kind]}` }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
          lineNumber: 166,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 164,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { role: failed ? "alert" : void 0, className: "local-dimensions-hubv2-emptysaid", children: [
      /* @__PURE__ */ jsxDEV("p", { ref: titleRef, tabIndex: -1, className: "local-dimensions-hubv2-oempty-title", children: title }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 170,
        columnNumber: 17
      }),
      text ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: text }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
        lineNumber: 171,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
      lineNumber: 169,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-emptyways", children: /* @__PURE__ */ jsxDEV(Ways, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
      lineNumber: 173,
      columnNumber: 63
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
      lineNumber: 173,
      columnNumber: 13
    }),
    failed && corepage ? /* @__PURE__ */ jsxDEV("a", { href: corepage, children: labels.hubplans_corepage }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
      lineNumber: 174,
      columnNumber: 35
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/EmptyPlans.tsx",
    lineNumber: 163,
    columnNumber: 9
  });
}, "EmptyPlans");
var EmptyPlans_default = EmptyPlans;
export {
  EmptyPlans_default as default,
  standsAlone,
  useLost
};
//# sourceMappingURL=EmptyPlans.dev.js.map
