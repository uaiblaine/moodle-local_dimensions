var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What two colours do to the text drawn with them (the fleet Design System's contrast-panel.md, D212): the ratio, a
 * verdict in a word, levels AA and AAA, and, while AA fails, the colour that would pass.
 *
 * It takes the pairs it measures and says which colour was chosen; where the colours come from and are written is the
 * caller's (ColourFields.tsx for a form of core's). With several pairs it shows the lowest ratio and suggests what
 * serves them all; what names each of them is drawn by stage S6, which is the first to have several.
 *
 * Under the ratio one plain line says what it means for who reads: a verdict and two levels say it only to who knows them.
 *
 * AAA failing while AA passes is drawn neutral: AA is what the panel asks for, and an alarm on a pair that passes
 * teaches a person to ignore it.
 *
 * @module     local_dimensions/hubv2/ContrastPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId } from "react";
import { ENHANCED_CONTRAST, MIN_CONTRAST, lowestRatio, ratioText, suggestionsFor, verdictOf } from "./contrast";
import { fill } from "./strings";
const VERDICTS = {
  excellent: { tone: "success", icon: "fa-check", means: "meansexcellent" },
  pass: { tone: "success", icon: "fa-check", means: "meanspass" },
  attention: { tone: "warning", icon: "fa-triangle-exclamation", means: "meansattention" },
  fail: { tone: "danger", icon: "fa-xmark", means: "meansfail" }
};
const ContrastPanel = /* @__PURE__ */ __name(({ labels, pairs, refused = "", onApply }) => {
  const id = useId();
  const ratio = refused === "" ? lowestRatio(pairs) : null;
  const suggestions = refused === "" ? suggestionsFor(pairs) : [];
  const spell = /* @__PURE__ */ __name((value) => `${ratioText(value, 2, labels.decsep)}:1`, "spell");
  const level = /* @__PURE__ */ __name((name, minimum, measured) => {
    const passes = measured >= minimum;
    const failing = measured < MIN_CONTRAST ? "danger" : "neutral";
    return /* @__PURE__ */ jsxDEV("li", { className: `local-dimensions-contrast-level local-dimensions-contrast--${passes ? "success" : failing}`, children: [
      /* @__PURE__ */ jsxDEV("i", { className: `fa ${passes ? "fa-check" : "fa-xmark"}`, "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 100,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-level-name", children: name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 102,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: passes ? labels.pass : labels.fail }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 103,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-level-min", children: fill(labels.min, spell(minimum)) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 104,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 101,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 99,
      columnNumber: 13
    });
  }, "level");
  const verdict = ratio === null ? null : verdictOf(ratio);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-contrast", "aria-labelledby": `${id}-heading`, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-head", children: [
      /* @__PURE__ */ jsxDEV("span", { id: `${id}-heading`, className: "local-dimensions-contrast-heading", children: labels.heading }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 114,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-status local-dimensions-contrast--neutral", children: labels.standard }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 115,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 113,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-result", "aria-live": "polite", "aria-atomic": "true", children: ratio === null || verdict === null ? /* @__PURE__ */ jsxDEV("span", { children: refused || labels.missing }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 119,
      columnNumber: 55
    }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-score", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-ratio", children: /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: spell(ratio) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 123,
          columnNumber: 79
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 123,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-measure", children: labels.ratio }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 124,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 121,
        columnNumber: 25
      }),
      /* @__PURE__ */ jsxDEV("span", { className: `local-dimensions-contrast-status local-dimensions-contrast--${VERDICTS[verdict].tone}`, children: [
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${VERDICTS[verdict].icon}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 127,
          columnNumber: 29
        }),
        labels[verdict]
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 126,
        columnNumber: 25
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-means", children: labels[VERDICTS[verdict].means] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 130,
        columnNumber: 25
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 120,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 118,
      columnNumber: 13
    }),
    ratio === null ? null : /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-contrast-levels", children: [
      level(labels.aa, MIN_CONTRAST, ratio),
      level(labels.aaa, ENHANCED_CONTRAST, ratio)
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 135,
      columnNumber: 17
    }),
    suggestions.length === 0 ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-suggestions", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-suggest", children: fill(labels.suggest, spell(MIN_CONTRAST)) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 142,
        columnNumber: 21
      }),
      suggestions.map(({ part, colour, ratio: reached }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-suggestion", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-swatch local-dimensions-contrast-swatch", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-fill", style: { backgroundColor: colour } }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 146,
          columnNumber: 33
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 145,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-change", children: [
          labels[`suggest${part}`],
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-value", children: /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: `${colour} \xB7 ${spell(reached)}` }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
            lineNumber: 151,
            columnNumber: 37
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
            lineNumber: 150,
            columnNumber: 33
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 148,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-sm btn-primary",
            "aria-label": fill(labels[`apply${part}`], colour),
            onClick: () => onApply(part, colour),
            children: labels.apply
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
            lineNumber: 154,
            columnNumber: 29
          }
        )
      ] }, part, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 144,
        columnNumber: 25
      }))
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 141,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
    lineNumber: 112,
    columnNumber: 9
  });
}, "ContrastPanel");
var ContrastPanel_default = ContrastPanel;
export {
  ContrastPanel_default as default
};
//# sourceMappingURL=ContrastPanel.dev.js.map
