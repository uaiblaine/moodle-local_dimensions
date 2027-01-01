var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The legend of the lens in force: what is counted, each look with its words and its total, and the button that lists it
 * (legendview.ts says what it holds).
 *
 * On the map it is a capsule at the foot, with the swatches of the cards, which have their strip while the cards do: the key is
 * read where it is needed. A narrow map folds it to its title, a button that opens it, and the list's button, without its word.
 * With the tree alone it is the last part of the tree's column, with the signs the rows use, and covers no row; in a window too low
 * for the two it folds there too, while rows are pressed one after another (TreeLegend).
 *
 * It is no live region: the workspace says a lens once it is on (uselenssaid.ts).
 *
 * @module     local_dimensions/hubv2/Legend
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useState } from "react";
import { useHeldFocus } from "./heldfocus";
import SimSign from "./SimSign";
const SIGNLINES = {
  solid: "local-dimensions-hubv2-signline",
  dashed: "local-dimensions-hubv2-signline local-dimensions-hubv2-signline-dashed",
  dotted: "local-dimensions-hubv2-signline local-dimensions-hubv2-signline-dotted"
};
const REACHES = {
  "0": null,
  "1": "local-dimensions-hubv2-card-reach local-dimensions-hubv2-card-reach-1",
  "2": "local-dimensions-hubv2-card-reach local-dimensions-hubv2-card-reach-2",
  "3": "local-dimensions-hubv2-card-reach local-dimensions-hubv2-card-reach-3"
};
const ReachStrip = /* @__PURE__ */ __name(({ reach }) => {
  const name = REACHES[reach];
  return name === null ? null : /* @__PURE__ */ jsxDEV("span", { className: name, "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 63,
    columnNumber: 35
  });
}, "ReachStrip");
const SWATCHES = {
  whole: "local-dimensions-hubv2-swatchbox",
  names: "local-dimensions-hubv2-swatchbox local-dimensions-hubv2-swatchbox-far",
  blocks: "local-dimensions-hubv2-swatchbox local-dimensions-hubv2-swatchbox-far local-dimensions-hubv2-swatchbox-block"
};
const BESIDE_BUTTON = "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-legend-list local-dimensions-hubv2-legend-network";
const NetworkButton = /* @__PURE__ */ __name(({ labels, folded, onNetwork = null }) => onNetwork ? /* @__PURE__ */ jsxDEV(
  "button",
  {
    type: "button",
    className: folded ? `${BESIDE_BUTTON} local-dimensions-tip` : BESIDE_BUTTON,
    "data-action": "legend-network",
    "aria-label": labels.hubv2_network_see,
    "data-dim-tip": folded ? labels.hubv2_network_see : void 0,
    onClick: onNetwork,
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-nodes", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
        lineNumber: 106,
        columnNumber: 9
      }),
      folded ? null : /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_network_see }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
        lineNumber: 107,
        columnNumber: 26
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 103,
    columnNumber: 5
  }
) : null, "NetworkButton");
const SimulateButton = /* @__PURE__ */ __name(({ labels, folded, onSimulate = null }) => onSimulate ? /* @__PURE__ */ jsxDEV(
  "button",
  {
    type: "button",
    className: folded ? `${BESIDE_BUTTON} local-dimensions-tip` : BESIDE_BUTTON,
    "data-action": "legend-simulate",
    "aria-label": labels.hubv2_sim,
    "data-dim-tip": folded ? labels.hubv2_sim : void 0,
    onClick: onSimulate,
    children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-flask", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
        lineNumber: 122,
        columnNumber: 9
      }),
      folded ? null : /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_sim_go }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
        lineNumber: 123,
        columnNumber: 26
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 119,
    columnNumber: 5
  }
) : null, "SimulateButton");
const Sign = /* @__PURE__ */ __name(({ entry, tree, step }) => {
  if (entry.sign) {
    return /* @__PURE__ */ jsxDEV(SimSign, { sign: entry.sign }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 138,
      columnNumber: 16
    });
  }
  if (tree) {
    if (entry.row?.dashed) {
      return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa-unused", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
        lineNumber: 142,
        columnNumber: 20
      });
    }
    return entry.row?.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${entry.row.icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 144,
      columnNumber: 34
    }) : null;
  }
  return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-sign", "aria-hidden": "true", children: [
    entry.line ? /* @__PURE__ */ jsxDEV("span", { className: SIGNLINES[entry.line] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 149,
      columnNumber: 17
    }) : null,
    entry.swatch ? /* @__PURE__ */ jsxDEV("span", { className: `${SWATCHES[step]} ${entry.swatch}`, children: step === "whole" ? null : /* @__PURE__ */ jsxDEV(ReachStrip, { reach: entry.reach }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 153,
      columnNumber: 48
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 152,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 147,
    columnNumber: 9
  });
}, "Sign");
const Entries = /* @__PURE__ */ __name(({ entries, tree, step }) => {
  const shown = entries.filter((entry) => !tree || entry.row !== null || entry.sign);
  return shown.length === 0 ? null : /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-legend-entries list-unstyled mb-0", children: shown.map((entry) => /* @__PURE__ */ jsxDEV("li", { "data-entry": entry.key, children: [
    /* @__PURE__ */ jsxDEV(Sign, { entry, tree, step }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 172,
      columnNumber: 21
    }),
    /* @__PURE__ */ jsxDEV("span", { children: entry.label }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 173,
      columnNumber: 21
    }),
    entry.count === null ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-legend-count", children: entry.count }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 174,
      columnNumber: 52
    })
  ] }, entry.key, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 171,
    columnNumber: 17
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 169,
    columnNumber: 9
  });
}, "Entries");
const classOf = /* @__PURE__ */ __name((tree, folds) => {
  if (tree) {
    return folds ? "local-dimensions-hubv2-legend local-dimensions-hubv2-legend-tree local-dimensions-hubv2-legend-folds" : "local-dimensions-hubv2-legend local-dimensions-hubv2-legend-tree";
  }
  return folds ? "local-dimensions-hubv2-legend local-dimensions-hubv2-legend-folds" : "local-dimensions-hubv2-legend";
}, "classOf");
const Legend = /* @__PURE__ */ __name((props) => {
  const { labels, view, step = "whole", listed, listRef, onList, onNetwork, onSimulate, onRetry, lensRef } = props;
  const about = useId();
  const held = useHeldFocus(() => lensRef.current);
  const tree = props.place === "tree";
  const { fold } = props;
  const folded = fold !== null && fold.folded;
  const open = view.status === "failed" || !folded && view.status === "ready";
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: classOf(tree, fold !== null),
      role: "group",
      "aria-label": labels.hubv2_lens_legend,
      "aria-describedby": view.about ? about : void 0,
      ...held,
      children: [
        fold ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-legend-fold", "aria-expanded": !folded, onClick: fold.toggle, children: [
          view.title,
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${folded ? "fa-chevron-up" : "fa-chevron-down"}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 222,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 220,
          columnNumber: 17
        }) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-legend-title", children: view.title }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 224,
          columnNumber: 17
        }),
        view.about ? /* @__PURE__ */ jsxDEV("span", { id: about, className: "visually-hidden", children: view.about }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 225,
          columnNumber: 27
        }) : null,
        view.status === "reading" ? /* @__PURE__ */ jsxDEV("span", { role: "status", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 228,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: labels.hubv2_insights_loading }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 229,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 227,
          columnNumber: 17
        }) : null,
        open ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-legend-body", children: [
          view.status === "failed" ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-legend-failed", role: "alert", children: [
            /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_insights_failed }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
              lineNumber: 236,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
              lineNumber: 237,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 235,
            columnNumber: 25
          }) : null,
          /* @__PURE__ */ jsxDEV(Entries, { entries: view.entries, tree, step }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 242,
            columnNumber: 21
          }),
          view.notice ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-legend-notice", children: view.notice }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 243,
            columnNumber: 36
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 233,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV(NetworkButton, { labels, folded, onNetwork }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 246,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(SimulateButton, { labels, folded, onSimulate }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
          lineNumber: 247,
          columnNumber: 13
        }),
        view.list ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            ref: listRef,
            type: "button",
            className: folded ? "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-legend-list local-dimensions-tip" : "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-legend-list",
            "aria-label": view.list.label,
            "aria-pressed": listed,
            "data-dim-tip": folded ? view.list.label : void 0,
            onClick: onList,
            children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
                lineNumber: 259,
                columnNumber: 21
              }),
              folded ? null : /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_lens_list }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
                lineNumber: 260,
                columnNumber: 38
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
            lineNumber: 249,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
      lineNumber: 212,
      columnNumber: 9
    }
  );
}, "Legend");
const TreeLegend = /* @__PURE__ */ __name(({ folds, ...props }) => {
  const [folded, setFolded] = useState(true);
  useEffect(() => {
    if (folds) {
      setFolded(true);
    }
  }, [folds]);
  const toggle = /* @__PURE__ */ __name(() => setFolded(!folded), "toggle");
  return /* @__PURE__ */ jsxDEV(Legend, { ...props, place: "tree", fold: folds ? { folded, toggle } : null }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Legend.tsx",
    lineNumber: 286,
    columnNumber: 12
  });
}, "TreeLegend");
var Legend_default = Legend;
export {
  ReachStrip,
  TreeLegend,
  Legend_default as default
};
//# sourceMappingURL=Legend.dev.js.map
