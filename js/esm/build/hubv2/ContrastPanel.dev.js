var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What two colours do to the text drawn with them (the fleet Design System's contrast-panel.md, D212): the ratio, a
 * verdict in a word, levels AA and AAA, and, while AA fails, the colour that would pass.
 *
 * It takes the pairs it measures and says which colour was chosen; where the colours come from and are written is the
 * caller's (ColourFields.tsx for a form of core's, AppearanceWindow.tsx for the workspace's window). Of several it shows the
 * lowest ratio and whose it is, how many pass each level, each of them in its own two colours, and suggests what serves them
 * all: only of a colour that is being set, since changing another would write over what each of them has.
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
import { ENHANCED_CONTRAST, MIN_CONTRAST, contrastRatio, lowestRatio, ratioText, suggestionsFor, verdictOf } from "./contrast";
import { fill, fillObject } from "./strings";
const VERDICTS = {
  excellent: { tone: "success", icon: "fa-check", means: "meansexcellent" },
  pass: { tone: "success", icon: "fa-check", means: "meanspass" },
  attention: { tone: "warning", icon: "fa-triangle-exclamation", means: "meansattention" },
  fail: { tone: "danger", icon: "fa-xmark", means: "meansfail" }
};
const LIST_ROWS = 5;
const Each = /* @__PURE__ */ __name(({ pairs, names, label, spell }) => (
  // One that scrolls is reached by the keyboard, which scrolls it.
  /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-contrast-each", "aria-label": label, tabIndex: pairs.length > LIST_ROWS ? 0 : void 0, children: pairs.map((pair, index) => {
    const ratio = contrastRatio(pair.background, pair.text) ?? 0;
    const low = ratio < MIN_CONTRAST;
    return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-contrast-one", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-name", style: { backgroundColor: pair.background, color: pair.text }, children: /* @__PURE__ */ jsxDEV("bdi", { children: names[index] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 103,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 102,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: low ? "local-dimensions-contrast-own local-dimensions-contrast-own--low" : "local-dimensions-contrast-own", children: [
        low ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 107,
          columnNumber: 32
        }) : null,
        /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: spell(ratio) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 108,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 105,
        columnNumber: 21
      })
    ] }, `${index}-${names[index]}`, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 101,
      columnNumber: 17
    });
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
    lineNumber: 96,
    columnNumber: 5
  })
), "Each");
const ContrastPanel = /* @__PURE__ */ __name(({ labels, pairs, refused = "", several, onApply }) => {
  const id = useId();
  const ratio = refused === "" ? lowestRatio(pairs) : null;
  const suggestions = refused === "" ? suggestionsFor(pairs, several?.parts) : [];
  const missing = several ? several.labels.nonemeasured : labels.missing;
  const spell = /* @__PURE__ */ __name((value) => `${ratioText(value, 2, labels.decsep)}:1`, "spell");
  const passing = /* @__PURE__ */ __name((minimum) => fillObject(several?.labels.passing, {
    passing: String(pairs.filter((pair) => (contrastRatio(pair.background, pair.text) ?? 0) >= minimum).length),
    count: String(pairs.length)
  }), "passing");
  const measure = /* @__PURE__ */ __name((lowest) => {
    if (!several) {
      return labels.ratio;
    }
    const name = several.names[pairs.findIndex((pair) => contrastRatio(pair.background, pair.text) === lowest)];
    return pairs.length === 1 ? name : fillObject(several.labels.lowest, { count: String(pairs.length), name });
  }, "measure");
  const level = /* @__PURE__ */ __name((name, minimum, measured) => {
    const passes = measured >= minimum;
    const failing = measured < MIN_CONTRAST ? "danger" : "neutral";
    return /* @__PURE__ */ jsxDEV("li", { className: `local-dimensions-contrast-level local-dimensions-contrast--${passes ? "success" : failing}`, children: [
      /* @__PURE__ */ jsxDEV("i", { className: `fa ${passes ? "fa-check" : "fa-xmark"}`, "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 174,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-level-name", children: name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 176,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: passes ? labels.pass : labels.fail }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 177,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-level-min", children: several ? passing(minimum) : fill(labels.min, spell(minimum)) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 178,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 175,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 173,
      columnNumber: 13
    });
  }, "level");
  const verdict = ratio === null ? null : verdictOf(ratio);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-contrast", "aria-labelledby": `${id}-heading`, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-head", children: [
      /* @__PURE__ */ jsxDEV("span", { id: `${id}-heading`, className: "local-dimensions-contrast-heading", children: labels.heading }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 190,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-status local-dimensions-contrast--neutral", children: labels.standard }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 191,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 189,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-result", "aria-live": "polite", "aria-atomic": "true", children: ratio === null || verdict === null ? /* @__PURE__ */ jsxDEV("span", { children: refused || missing }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 195,
      columnNumber: 55
    }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-score", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-ratio", children: /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: spell(ratio) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 199,
          columnNumber: 79
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 199,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-measure", children: measure(ratio) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 200,
          columnNumber: 29
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 197,
        columnNumber: 25
      }),
      /* @__PURE__ */ jsxDEV("span", { className: `local-dimensions-contrast-status local-dimensions-contrast--${VERDICTS[verdict].tone}`, children: [
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${VERDICTS[verdict].icon}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 203,
          columnNumber: 29
        }),
        labels[verdict]
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 202,
        columnNumber: 25
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-means", children: labels[VERDICTS[verdict].means] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 206,
        columnNumber: 25
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 196,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 194,
      columnNumber: 13
    }),
    ratio === null ? null : /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-contrast-levels", children: [
      level(labels.aa, MIN_CONTRAST, ratio),
      level(labels.aaa, ENHANCED_CONTRAST, ratio)
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 211,
      columnNumber: 17
    }),
    several && ratio !== null ? /* @__PURE__ */ jsxDEV(Each, { pairs, names: several.names, label: labels.ratio, spell }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 217,
      columnNumber: 19
    }) : null,
    several?.unmeasured,
    several && ratio !== null && ratio < MIN_CONTRAST && suggestions.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-contrast-suggestions mb-0", children: several.parts.length === 0 ? several.labels.setone : several.labels.noneserves }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 220,
      columnNumber: 17
    }) : null,
    suggestions.length === 0 ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-suggestions", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-suggest", children: fill(several ? several.labels.suggestall : labels.suggest, spell(MIN_CONTRAST)) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 226,
        columnNumber: 21
      }),
      suggestions.map(({ part, colour, ratio: reached }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-contrast-suggestion", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-swatch local-dimensions-contrast-swatch", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-colour-fill", style: { backgroundColor: colour } }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 232,
          columnNumber: 33
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 231,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-change", children: [
          labels[`suggest${part}`],
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-contrast-value", children: /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: `${colour} \xB7 ${spell(reached)}` }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
            lineNumber: 237,
            columnNumber: 37
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
            lineNumber: 236,
            columnNumber: 33
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
          lineNumber: 234,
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
            lineNumber: 240,
            columnNumber: 29
          }
        )
      ] }, part, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
        lineNumber: 230,
        columnNumber: 25
      }))
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
      lineNumber: 225,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContrastPanel.tsx",
    lineNumber: 188,
    columnNumber: 9
  });
}, "ContrastPanel");
var ContrastPanel_default = ContrastPanel;
export {
  ContrastPanel_default as default
};
//# sourceMappingURL=ContrastPanel.dev.js.map
