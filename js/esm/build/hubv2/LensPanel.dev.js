var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The checker's panel mode (its heading and count, the codes present, "Check again", the findings, the codes found nowhere), the
 * "Check" button of the workspace's bar, and what the checker shares with a lens's list (LensList.tsx): the insights' states, a
 * name that may not be known yet, and a list's pages.
 *
 * A list names competencies the tree may not have loaded: a name the workspace does not know yet is a grey block until it
 * does (the component asks for the names it shows, a page at a time, through `need`). Every competency is a button that reveals
 * it in both panes.
 *
 * @module     local_dimensions/hubv2/LensPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { absentCodes, codeTitle, findingGroups, findingSentence, fixFor } from "./findings";
import { useHeldFocus } from "./heldfocus";
import { fill, fillCount } from "./strings";
const LIST_PAGE = 50;
const Name = /* @__PURE__ */ __name(({ name }) => name !== null ? /* @__PURE__ */ jsxDEV(Fragment, { children: name }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
  lineNumber: 52,
  columnNumber: 84
}) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-name", "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
  lineNumber: 53,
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
  lineNumber: 79,
  columnNumber: 5
}) : null, "ShowMore");
const CheckButton = /* @__PURE__ */ __name(({ labels, findings, open, buttonRef, onToggle }) => /* @__PURE__ */ jsxDEV(
  "button",
  {
    ref: buttonRef,
    type: "button",
    className: "btn btn-sm btn-outline-secondary local-dimensions-hubv2-checkbtn",
    "aria-pressed": open,
    onClick: onToggle,
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list-check me-1", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 110,
        columnNumber: 9
      }),
      labels.hubv2_checker,
      findings !== null && findings > 0 ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-checkcount", "aria-hidden": "true", children: findings }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 113,
          columnNumber: 17
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
          ", ",
          fillCount(labels, "hubv2_findings", findings)
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 114,
          columnNumber: 17
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 112,
        columnNumber: 13
      }) : null
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
    lineNumber: 103,
    columnNumber: 5
  }
), "CheckButton");
const InsightsStatus = /* @__PURE__ */ __name(({ labels, state, onRetry, headingRef, quiet = false }) => {
  const held = useHeldFocus(() => headingRef?.current);
  if (state.status === "failed") {
    return /* @__PURE__ */ jsxDEV(
      "div",
      {
        className: quiet ? "local-dimensions-hubv2-failed" : "local-dimensions-hubv2-insights-failed",
        role: quiet ? "status" : "alert",
        ...held,
        children: [
          /* @__PURE__ */ jsxDEV("p", { className: quiet ? "mb-0" : "mb-2", children: labels.hubv2_insights_failed }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
            lineNumber: 144,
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
              lineNumber: 145,
              columnNumber: 17
            }
          )
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 142,
        columnNumber: 13
      }
    );
  }
  if (state.index === null) {
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-insights-loading", "aria-busy": "true", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 156,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 157,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 158,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 155,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: labels.hubv2_insights_loading }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 160,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 154,
      columnNumber: 13
    });
  }
  return null;
}, "InsightsStatus");
const Checker = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    state,
    findings,
    current,
    frameworkname,
    canmanage,
    nameOf,
    need,
    actionFor,
    onReveal,
    onFix,
    onAgain,
    onClose,
    headingRef
  } = props;
  const [shown, setShown] = useState(LIST_PAGE);
  const limit = Math.max(shown, current !== null ? current + 1 : 0);
  const visible = findings.slice(0, limit);
  useNames(visible.map((check) => check.competencyid).filter((id) => id > 0), need);
  const index = state.index;
  const absent = index ? absentCodes(index.answer.checks, index.answer.usagelevel === "exact") : [];
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec local-dimensions-hubv2-checker", "data-region": "checker", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-checker-head", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker mb-0", children: labels.hubv2_checker_title }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 207,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
          "aria-label": labels.hubv2_checker_close,
          "data-dim-tip": labels.hubv2_checker_close,
          onClick: onClose,
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
            lineNumber: 210,
            columnNumber: 21
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 208,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 206,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("h4", { ref: headingRef, tabIndex: -1, className: "h5 mb-1", children: index ? fillCount(labels, "hubv2_findings", index.answer.checks.length) : labels.hubv2_checker_title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 213,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(InsightsStatus, { labels, state, onRetry: onAgain, headingRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 216,
      columnNumber: 13
    }),
    index ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-2", children: labels.hubv2_checker_intro }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 219,
        columnNumber: 21
      }),
      findings.length > 0 ? /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-codes list-unstyled mb-2", children: findingGroups(findings).map((group) => /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-status", children: [
        codeTitle(labels, group.code),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: group.count }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 225,
          columnNumber: 37
        })
      ] }, group.code, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 223,
        columnNumber: 33
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 221,
        columnNumber: 25
      }) : null,
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-sm btn-outline-secondary mb-2",
          onClick: onAgain,
          disabled: state.status === "loading",
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate me-1", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
              lineNumber: 232,
              columnNumber: 25
            }),
            labels.hubv2_checker_again
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
          lineNumber: 230,
          columnNumber: 21
        }
      ),
      findings.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-empty--compact mb-0", children: labels.hubv2_checker_none }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 235,
        columnNumber: 25
      }) : null,
      /* @__PURE__ */ jsxDEV("ol", { className: "local-dimensions-hubv2-findings list-unstyled mb-0", children: visible.map((check, position) => {
        const fix = fixFor(check, canmanage);
        const fixstate = fix ? actionFor(fix, check.competencyid) : "hidden";
        const chosen = position === current;
        const name = check.competencyid > 0 ? nameOf(check.competencyid) : frameworkname;
        const sentence = findingSentence(labels, check);
        return /* @__PURE__ */ jsxDEV(
          "li",
          {
            className: chosen ? "local-dimensions-hubv2-finding local-dimensions-hubv2-finding--chosen" : "local-dimensions-hubv2-finding",
            "aria-current": chosen ? "true" : void 0,
            children: [
              /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-finding-title mb-0", children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation me-1", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                  lineNumber: 250,
                  columnNumber: 41
                }),
                codeTitle(labels, check.code)
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                lineNumber: 249,
                columnNumber: 37
              }),
              /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-finding-name mb-1", children: /* @__PURE__ */ jsxDEV(Name, { name }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                lineNumber: 253,
                columnNumber: 93
              }) }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                lineNumber: 253,
                columnNumber: 37
              }),
              sentence ? /* @__PURE__ */ jsxDEV("p", { className: "small mb-1", children: sentence }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                lineNumber: 254,
                columnNumber: 49
              }) : null,
              /* @__PURE__ */ jsxDEV("div", { className: "d-flex flex-wrap gap-2", children: [
                fix && fixstate !== "hidden" ? /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-sm btn-outline-secondary",
                    disabled: fixstate === "disabled",
                    title: fixstate === "disabled" ? labels.central_rule_nochildren : void 0,
                    onClick: () => onFix(fix, check.competencyid),
                    children: [
                      fix === "rule" ? labels.hubv2_cmd_rule : null,
                      fix === "edit" ? labels.hubv2_edit : null,
                      fix === "links" ? labels.hubv2_cmd_links : null
                    ]
                  },
                  void 0,
                  true,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                    lineNumber: 257,
                    columnNumber: 45
                  }
                ) : null,
                /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-sm btn-outline-secondary",
                    "aria-pressed": chosen,
                    "aria-label": name !== null ? fill(labels.hubv2_checker_revealname, name) : void 0,
                    onClick: () => onReveal(position),
                    children: labels.hubv2_checker_reveal
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                    lineNumber: 266,
                    columnNumber: 41
                  }
                )
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
                lineNumber: 255,
                columnNumber: 37
              })
            ]
          },
          `${check.code}-${check.competencyid}`,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
            lineNumber: 245,
            columnNumber: 33
          }
        );
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 237,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV(ShowMore, { labels, left: findings.length - visible.length, onMore: () => setShown(limit + LIST_PAGE) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 276,
        columnNumber: 21
      }),
      absent.length > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mt-2 mb-0", children: fill(labels.hubv2_checker_clean, absent.map((code) => codeTitle(labels, code)).join(", ")) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
        lineNumber: 278,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
      lineNumber: 218,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensPanel.tsx",
    lineNumber: 205,
    columnNumber: 9
  });
}, "Checker");
export {
  CheckButton,
  Checker,
  InsightsStatus,
  LIST_PAGE,
  Name,
  ShowMore,
  useNames
};
//# sourceMappingURL=LensPanel.dev.js.map
