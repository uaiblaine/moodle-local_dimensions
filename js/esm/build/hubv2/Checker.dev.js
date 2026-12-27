var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The checker, which fills the panel: what is wrong in the structure, by kind and within a kind by first-level branch, in the
 * order the tree is read in.
 *
 * It leads to the competency and mends nothing: a finding is a button that goes to it, and a line names the action that mends
 * its kind, in the competency's own menu (Design System D201: the item acts, the panel reads).
 *
 * It draws what it is told of where the person left it (usefilling.ts), since the panel draws it anew each time it is gone back
 * to. Only the parts unfolded are drawn, a page of each: there may be a finding for every competency of a structure of
 * thousands, whose names are asked for as they are shown.
 *
 * @module     local_dimensions/hubv2/Checker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef } from "react";
import { specOf } from "./commands";
import {
  FINDINGS_PAGE,
  absentCodes,
  codeMeaning,
  codeTitle,
  findingFacts,
  fixFor,
  openParts,
  shownBranches,
  spanOf,
  togglePart,
  widen
} from "./findings";
import { useHeldFocus } from "./heldfocus";
import { InsightsStatus, Name, useNames } from "./LensPanel";
import { showInPart } from "./scroller";
import { fill, fillCount, fillObject } from "./strings";
const BUTTON = "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom";
const Row = /* @__PURE__ */ __name(({ labels, check, at, chosen, name, onFinding }) => {
  const facts = findingFacts(labels, check);
  return /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "local-dimensions-hubv2-listname",
      "data-finding": at,
      "aria-current": chosen ? "true" : void 0,
      "aria-busy": name === null ? true : void 0,
      onClick: () => onFinding(at),
      children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-body", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-text", children: [
          /* @__PURE__ */ jsxDEV("bdi", { children: /* @__PURE__ */ jsxDEV(Name, { name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 94,
            columnNumber: 30
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 94,
            columnNumber: 25
          }),
          facts.length > 0 ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-sub", children: facts.map(({ words, number }, index) => /* @__PURE__ */ jsxDEV("span", { children: [
              index > 0 ? " \xB7 " : "",
              /* @__PURE__ */ jsxDEV("bdi", { dir: number ? "ltr" : void 0, children: words }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
                lineNumber: 99,
                columnNumber: 65
              })
            ] }, index, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 98,
              columnNumber: 37
            })) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 96,
              columnNumber: 36
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 96,
            columnNumber: 29
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 93,
          columnNumber: 21
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 92,
          columnNumber: 17
        }),
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 106,
          columnNumber: 17
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 89,
      columnNumber: 13
    }
  ) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
    lineNumber: 88,
    columnNumber: 9
  });
}, "Row");
const Part = /* @__PURE__ */ __name((props) => {
  const { labels, view, onTurn, frameworkname, canmanage, touch, nameOf, onFinding, index, part, open, onWiden } = props;
  const id = useId();
  const span = spanOf(view, part);
  const fix = fixFor(part.code, canmanage);
  const meaning = codeMeaning(labels, part.code);
  const place = view.place?.on ? view.place.at : null;
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-fold", "data-part": part.code, "aria-labelledby": `${id}-heading`, children: [
    /* @__PURE__ */ jsxDEV("h5", { id: `${id}-heading`, className: "local-dimensions-hubv2-fold-head", children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-fold-row",
        "aria-expanded": open,
        "aria-controls": open ? `${id}-body` : void 0,
        onClick: () => onTurn((current) => togglePart(current, index.parts, part.code)),
        children: [
          /* @__PURE__ */ jsxDEV(
            "i",
            {
              className: `fa ${open ? "fa-chevron-down" : "fa-chevron-right"} local-dimensions-hubv2-chevron`,
              "aria-hidden": "true"
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 140,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation local-dimensions-hubv2-checksign", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 142,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-checktitle", children: codeTitle(labels, part.code) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 143,
            columnNumber: 21
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: part.count }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 144,
            columnNumber: 21
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 137,
        columnNumber: 17
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 136,
      columnNumber: 13
    }),
    open ? /* @__PURE__ */ jsxDEV("div", { id: `${id}-body`, className: "local-dimensions-hubv2-checkbody", children: [
      meaning ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: meaning }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 149,
        columnNumber: 32
      }) : null,
      fix ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: fill(touch ? labels.hubv2_check_fix_touch : labels.hubv2_check_fix, labels[specOf(fix).label]) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 151,
        columnNumber: 25
      }) : null,
      span.from > 0 ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-link btn-sm p-0 align-self-start",
          "data-control": "before",
          onClick: () => onWiden(part, "before", part.start + span.from - 1),
          children: fill(labels.hubv2_showbefore, String(Math.min(span.from, FINDINGS_PAGE)))
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 156,
          columnNumber: 25
        }
      ) : null,
      shownBranches(index.findings, part, span).map((group) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-checkbranch", children: [
        /* @__PURE__ */ jsxDEV("h6", { className: "local-dimensions-hubv2-kicker", children: /* @__PURE__ */ jsxDEV("bdi", { children: fillObject(labels.hubv2_check_branch, {
          name: index.branches.get(group.branchid) ?? frameworkname,
          count: String(group.total)
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 164,
          columnNumber: 33
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 163,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-lenslist list-unstyled mb-0", children: group.rows.map(({ check, at }) => /* @__PURE__ */ jsxDEV(
          Row,
          {
            labels,
            check,
            at,
            chosen: at === place,
            name: nameOf(check.competencyid),
            onFinding
          },
          check.competencyid,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 170,
            columnNumber: 37
          }
        )) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 168,
          columnNumber: 29
        })
      ] }, group.branchid, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 162,
        columnNumber: 25
      })),
      span.to < part.count ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-link btn-sm p-0 align-self-start",
          "data-control": "more",
          onClick: () => onWiden(part, "after", part.start + span.to),
          children: fill(labels.hubv2_showmore, String(Math.min(part.count - span.to, FINDINGS_PAGE)))
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 177,
          columnNumber: 25
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 148,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
    lineNumber: 135,
    columnNumber: 9
  });
}, "Part");
const cleanWords = /* @__PURE__ */ __name((labels, { answer }) => {
  const absent = absentCodes(answer.checks, answer.usagelevel === "exact");
  return absent.length === 0 ? "" : fill(labels.hubv2_checker_clean, absent.map((code) => codeTitle(labels, code)).join(", "));
}, "cleanWords");
const Checker = /* @__PURE__ */ __name((props) => {
  const { labels, state, told, view, onTurn, need, onAgain, onClose, headingRef } = props;
  const { index } = state;
  const root = useRef(null);
  const next = useRef(-1);
  const held = useHeldFocus((gone) => gone.dataset.control ? root.current?.querySelector(`[data-finding="${next.current}"]`) ?? headingRef.current : headingRef.current);
  const parts = index?.parts ?? [];
  const open = openParts(view, parts);
  useNames(parts.filter(({ code }) => open.includes(code)).flatMap((part) => {
    const { from, to } = spanOf(view, part);
    return index?.findings.slice(part.start + from, part.start + to).map((check) => check.competencyid) ?? [];
  }), need);
  const { place } = view;
  useEffect(() => {
    const row = place?.on ? root.current?.querySelector(`[data-finding="${place.at}"]`) : null;
    if (row) {
      showInPart(row);
    }
  }, [place]);
  const clean = index ? cleanWords(labels, index) : "";
  const reading = state.status === "loading";
  const nothing = index !== null && parts.length === 0;
  return /* @__PURE__ */ jsxDEV("section", { ref: root, "data-region": "checker", ...held, children: [
    /* @__PURE__ */ jsxDEV("div", { className: nothing || !index ? "local-dimensions-hubv2-sec local-dimensions-hubv2-checkhead" : "local-dimensions-hubv2-sec", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker", children: labels.hubv2_checker_title }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
          lineNumber: 236,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: BUTTON,
            "aria-label": labels.hubv2_checker_again,
            "data-dim-tip": labels.hubv2_checker_again,
            "aria-disabled": reading ? true : void 0,
            onClick: () => reading ? void 0 : onAgain(),
            children: reading ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 240,
              columnNumber: 36
            }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 241,
              columnNumber: 31
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 237,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: BUTTON,
            "aria-label": labels.hubv2_checker_close,
            "data-dim-tip": labels.hubv2_checker_close,
            onClick: onClose,
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
              lineNumber: 245,
              columnNumber: 25
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
            lineNumber: 243,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 235,
        columnNumber: 17
      }),
      nothing ? null : /* @__PURE__ */ jsxDEV("h4", { ref: headingRef, tabIndex: -1, className: "local-dimensions-hubv2-mainfact", children: index ? fillCount(labels, "hubv2_findings", index.findings.length) : labels.hubv2_checker_title }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 249,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV(InsightsStatus, { labels, state, onRetry: onAgain, headingRef, told }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 253,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 233,
      columnNumber: 13
    }),
    nothing ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-check" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 258,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 257,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("h4", { ref: headingRef, tabIndex: -1, className: "local-dimensions-hubv2-oempty-title", children: labels.hubv2_checker_none }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 260,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: clean }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 263,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 256,
      columnNumber: 17
    }) : null,
    index ? parts.map((part) => /* @__PURE__ */ jsxDEV(
      Part,
      {
        ...props,
        index,
        part,
        open: open.includes(part.code),
        onWiden: (widened, side, finding) => {
          next.current = finding;
          onTurn((current) => widen(current, widened, side));
        }
      },
      part.code,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
        lineNumber: 267,
        columnNumber: 17
      }
    )) : null,
    clean && !nothing ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact local-dimensions-hubv2-checkclean", children: clean }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
      lineNumber: 273,
      columnNumber: 34
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Checker.tsx",
    lineNumber: 232,
    columnNumber: 9
  });
}, "Checker");
var Checker_default = Checker;
export {
  Checker_default as default
};
//# sourceMappingURL=Checker.dev.js.map
