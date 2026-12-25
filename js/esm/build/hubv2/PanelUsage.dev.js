var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * Where the selected competency is used, at the head of the panel: a number for each kind the viewer is told of, and what
 * opens from it.
 *
 * Up to five uses are listed under the numbers, one kind at a time; more, or a number that is only a floor, open in the
 * window. A kind the viewer has no access to has no number, never a zero: a line names it, and one sentence stands for
 * them all when that is every kind (Design System, docked-panel.md).
 *
 * @module     local_dimensions/hubv2/PanelUsage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef } from "react";
import { useHeldFocus } from "./heldfocus";
import { FEW, isScoped, openBox, usageBoxes, withheldLines } from "./usage";
import { UsageLines, UsageSkeleton, UsageTable } from "./UsageRows";
import { Floor } from "./UsageWindow";
const Box = /* @__PURE__ */ __name(({ labels, box, open, listid, onPress }) => {
  if (box.form === "loading") {
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-number", "aria-busy": "true", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-number" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 74,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 73,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-number-noun", children: labels[`hubv2_usage_${box.kind}`] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 76,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 72,
      columnNumber: 13
    });
  }
  const one = box.total === 1 && !box.partial;
  const words = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-number-count", children: /* @__PURE__ */ jsxDEV(Floor, { labels, total: box.total, partial: box.partial }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 84,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 83,
      columnNumber: 13
    }),
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-number-noun", children: labels[`hubv2_usage_${box.kind}${one ? "_one" : ""}`] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 86,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
    lineNumber: 82,
    columnNumber: 9
  });
  if (box.form === "zero") {
    return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-number", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 90,
      columnNumber: 16
    });
  }
  if (box.form === "window") {
    return /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-number local-dimensions-hubv2-number--opens",
        "data-kind": box.kind,
        "aria-haspopup": "dialog",
        onClick: onPress,
        children: [
          words,
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            ", ",
            labels.hubv2_usage_opens
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 97,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa-regular fa-window-maximize local-dimensions-hubv2-number-icon", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 98,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 94,
        columnNumber: 13
      }
    );
  }
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "local-dimensions-hubv2-number local-dimensions-hubv2-number--opens",
      "data-kind": box.kind,
      "aria-expanded": open,
      "aria-controls": listid,
      onClick: onPress,
      children: [
        words,
        /* @__PURE__ */ jsxDEV(
          "i",
          {
            className: `fa ${open ? "fa-chevron-up" : "fa-chevron-down"} local-dimensions-hubv2-number-icon`,
            "aria-hidden": "true"
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 106,
            columnNumber: 13
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 103,
      columnNumber: 9
    }
  );
}, "Box");
const PanelUsage = /* @__PURE__ */ __name((props) => {
  const { labels, state, coursecount, chosen, onChoose, onWindow, onRetry, asrows, astable, nameRef } = props;
  const id = useId();
  const section = useRef(null);
  const boxes = usageBoxes(state, coursecount);
  const open = openBox(boxes, chosen);
  const withheld = withheldLines(state.access);
  const openkind = open?.kind ?? null;
  const held = useHeldFocus((gone) => {
    const kind = gone.closest("[data-kind]")?.dataset.kind;
    return (kind ? section.current?.querySelector(`button[data-kind="${kind}"]`) : null) ?? nameRef.current;
  });
  if (boxes.length === 0 && withheld.length === 1 && withheld[0] === "hubv2_usage_noaccess") {
    return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "usage", children: [
      /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_usage }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 137,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubv2_usage_noaccess }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
        lineNumber: 138,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 136,
      columnNumber: 13
    });
  }
  const failed = Object.values(state.cells).some((cell) => cell.status === "failed");
  return /* @__PURE__ */ jsxDEV(
    "section",
    {
      ref: section,
      className: "local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec",
      "data-region": "usage",
      "aria-label": labels.hubv2_usage,
      ...held,
      children: [
        boxes.length > 0 ? /* @__PURE__ */ jsxDEV("div", { className: asrows ? "local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows" : "local-dimensions-hubv2-numbers", children: boxes.map((box) => /* @__PURE__ */ jsxDEV(
          Box,
          {
            labels,
            box,
            open: box.kind === openkind,
            listid: `${id}-list`,
            onPress: () => {
              if (box.form === "window") {
                onWindow(box.kind);
              } else {
                onChoose(box.kind === openkind ? null : box.kind);
              }
            }
          },
          box.kind,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 150,
            columnNumber: 25
          }
        )) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
          lineNumber: 147,
          columnNumber: 17
        }) : null,
        open ? /* @__PURE__ */ jsxDEV("div", { id: `${id}-list`, className: "local-dimensions-hubv2-few", "data-region": "usage-list", "data-kind": open.kind, children: [
          open.rows === null ? /* @__PURE__ */ jsxDEV(UsageSkeleton, { labels, lines: Math.min(open.total, FEW) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 163,
            columnNumber: 43
          }) : null,
          open.rows !== null && astable ? /* @__PURE__ */ jsxDEV(UsageTable, { labels, kind: open.kind, rows: open.rows, label: labels[`hubv2_usage_${open.kind}`] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 165,
            columnNumber: 25
          }) : null,
          open.rows !== null && !astable ? /* @__PURE__ */ jsxDEV(UsageLines, { labels, kind: open.kind, rows: open.rows }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 167,
            columnNumber: 55
          }) : null,
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 text-start", onClick: () => onWindow(open.kind), children: labels.hubv2_usage_seewindow }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 168,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
          lineNumber: 162,
          columnNumber: 17
        }) : null,
        failed ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-failed", role: "status", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_usage_failed }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 175,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 text-start", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
            lineNumber: 176,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
          lineNumber: 174,
          columnNumber: 17
        }) : null,
        withheld.map((key) => /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: labels[key] }, key, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
          lineNumber: 181,
          columnNumber: 36
        })),
        boxes.length > 0 && isScoped(state.access) ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: labels.hubv2_usage_scoped }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
          lineNumber: 183,
          columnNumber: 17
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PanelUsage.tsx",
      lineNumber: 144,
      columnNumber: 9
    }
  );
}, "PanelUsage");
var PanelUsage_default = PanelUsage;
export {
  PanelUsage_default as default
};
//# sourceMappingURL=PanelUsage.dev.js.map
