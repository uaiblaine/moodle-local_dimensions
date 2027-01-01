var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The panel beside the outline and the map: it reads. What is selected, the numbers that open their lists, how it is
 * completed, its text, its relations, and the rest folded; or the framework, when nothing is selected. During a move it
 * holds the move's own controls, which no item does.
 *
 * It holds no action on the item: the item itself acts (Toolbar.tsx, its menu, its keys). What is empty is not drawn, and a
 * reader's panel differs from a manager's only in what there is to say: a viewer with no access to the uses reads so in the
 * numbers' place (PanelUsage.tsx), never a zero.
 *
 * Every related competency is listed in words, each a button that goes to it; the map draws, besides, a line to each
 * (relationlines.ts). A relation is never said by the drawing alone.
 *
 * With nothing selected, each number of the framework's summary leads to where it is told: the checker or a lens. They are
 * the insights the workspace reads anyway, and a zero is not drawn.
 *
 * The checker (Checker.tsx), a lens's list (LensList.tsx) or the picks (PicksList.tsx) are the panel's whole content while one
 * of them fills it (panelstate.ts). What is selected meanwhile is described with the way back over its name.
 *
 * Last come the sections other plugins add (sections.ts), folded, one each in the order received: a definition list of
 * plain rows (a tone drawn as a status label around its text, never colour alone), a muted note and one link to a page of
 * this site in the same tab. No section draws nothing at all; a failed read says so in one muted line.
 *
 * What is unfolded, and which list is open, stay from one competency to the next: comparing neighbours is what for.
 *
 * @module     local_dimensions/hubv2/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useId, useRef } from "react";
import { appearanceOf } from "./appearance";
import { completionOf, ruleAt } from "./completion";
import { useHeldFocus } from "./heldfocus";
import { InsightsStatus } from "./LensPanel";
import PanelUsage from "./PanelUsage";
import { valuesOf } from "./scalefacts";
import { headingId, toneClass } from "./sections";
import SimPanel from "./SimPanel";
import { fill, fillCount, fillObject } from "./strings";
import { offeredKinds } from "./usage";
const PANEL_ID = "local-dimensions-hubv2-panel";
const Pair = /* @__PURE__ */ __name(({ label, children }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("dt", { className: "local-dimensions-hubv2-kv-label", children: label }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 143,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("dd", { className: "local-dimensions-hubv2-kv-value", children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 144,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 142,
  columnNumber: 5
}), "Pair");
const Swatch = /* @__PURE__ */ __name(({ colour }) => colour === "" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-swatch", "aria-hidden": "true", style: { backgroundColor: colour } }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 155,
  columnNumber: 5
}), "Swatch");
const Fold = /* @__PURE__ */ __name(({ title, value, open, onToggle, headingid, region, regionkey, children }) => {
  const id = useId();
  const heading = headingid ?? `${id}-heading`;
  const words = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-title", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 184,
      columnNumber: 13
    }),
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-value", children: value }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 185,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 183,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-fold", "data-region": region, "data-key": regionkey, "aria-labelledby": heading, children: [
    /* @__PURE__ */ jsxDEV("h4", { id: heading, className: "local-dimensions-hubv2-fold-head", children: children === null ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-row", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 191,
      columnNumber: 38
    }) : /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-fold-row",
        "aria-expanded": open,
        "aria-controls": `${id}-body`,
        onClick: onToggle,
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
              fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
              lineNumber: 194,
              columnNumber: 25
            }
          ),
          words
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 192,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 190,
      columnNumber: 13
    }),
    open && children !== null ? /* @__PURE__ */ jsxDEV("div", { id: `${id}-body`, className: "local-dimensions-hubv2-fold-body", children }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 201,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 189,
    columnNumber: 9
  });
}, "Fold");
const SheetCross = /* @__PURE__ */ __name(({ labels, onClose }) => /* @__PURE__ */ jsxDEV(
  "button",
  {
    type: "button",
    "data-action": "close-sheet",
    className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
    "aria-label": labels["core:closebuttontitle"],
    "data-dim-tip": labels["core:closebuttontitle"],
    onClick: onClose,
    children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 217,
      columnNumber: 9
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 214,
    columnNumber: 5
  }
), "SheetCross");
const Head = /* @__PURE__ */ __name(({
  labels,
  joined = false,
  eyebrow,
  idnumber,
  name,
  nameRef,
  hideRef,
  canhide,
  onHide,
  onClose,
  onLocate,
  children
}) => /* @__PURE__ */ jsxDEV("section", { className: joined ? "local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined" : "local-dimensions-hubv2-sec local-dimensions-hubv2-head", children: [
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker", children: [
      eyebrow,
      idnumber ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        " \xB7 ",
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
          labels["core:idnumber"],
          " "
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 251,
          columnNumber: 26
        }),
        /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 251,
          columnNumber: 93
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 251,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 248,
      columnNumber: 13
    }),
    onLocate ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
        "aria-label": labels.hubv2_panel_locate,
        "data-dim-tip": labels.hubv2_panel_locate,
        onClick: onLocate,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-crosshairs", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 257,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 255,
        columnNumber: 17
      }
    ) : null,
    canhide ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: hideRef,
        type: "button",
        "data-action": "hide-panel",
        className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
        "aria-label": labels.hubv2_panel_hide,
        "data-dim-tip": labels.hubv2_panel_hide,
        onClick: onHide,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 264,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 261,
        columnNumber: 17
      }
    ) : null,
    onClose ? /* @__PURE__ */ jsxDEV(SheetCross, { labels, onClose }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 267,
      columnNumber: 24
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 247,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("h3", { ref: nameRef, tabIndex: -1, className: "local-dimensions-hubv2-name", children: name }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 269,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-place", children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 270,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 244,
  columnNumber: 5
}), "Head");
const Description = /* @__PURE__ */ __name(({ labels, html }) => html === "" ? null : /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", children: [
  /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_description }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 282,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-description", dangerouslySetInnerHTML: { __html: html } }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 286,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 281,
  columnNumber: 5
}), "Description");
const ScaleFold = /* @__PURE__ */ __name(({ labels, name, values, open, onToggle }) => {
  if (name === "") {
    return null;
  }
  const words = labels[values.length === 1 ? "hubv2_scale_values_one" : "hubv2_scale_values"];
  return /* @__PURE__ */ jsxDEV(
    Fold,
    {
      title: labels.hubv2_scale,
      open,
      onToggle,
      value: values.length === 0 ? name : fillObject(words, { name, count: String(values.length) }),
      children: values.length === 0 ? null : /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-scalevalues list-unstyled mb-0", children: values.map((value) => /* @__PURE__ */ jsxDEV("li", { children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-scalevalue", children: value.name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 314,
          columnNumber: 29
        }),
        value.proficient ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--success", children: labels.central_frameworks_scaleproficient }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 316,
          columnNumber: 33
        }) : null,
        value.isdefault ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: labels.central_frameworks_scaledefault }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 321,
          columnNumber: 33
        }) : null
      ] }, value.id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 313,
        columnNumber: 25
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 311,
        columnNumber: 17
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 308,
      columnNumber: 9
    }
  );
}, "ScaleFold");
const Summary = /* @__PURE__ */ __name(({ labels, insights, lenson, actions, summaryRef }) => {
  const numbers = insights.index?.answer.summary;
  const rows = numbers ? [
    { key: "hubv2_goto_findings", count: numbers.findings, lens: null },
    { key: "hubv2_goto_rules", count: numbers.withrule, lens: "rules" },
    { key: "hubv2_goto_relations", count: numbers.relations, lens: "relations" }
  ].filter((row) => row.count > 0) : null;
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", children: [
    /* @__PURE__ */ jsxDEV("h4", { ref: summaryRef, tabIndex: -1, className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_summary_title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 352,
      columnNumber: 13
    }),
    rows ? /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-gotos list-unstyled mb-0", children: rows.map((row) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-goto",
        onClick: () => row.lens ? actions.lens(row.lens) : actions.check(),
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-goto-count", children: row.count }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 359,
            columnNumber: 33
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-goto-words", children: fillCount(labels, row.key, row.count) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 360,
            columnNumber: 33
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 361,
            columnNumber: 33
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 357,
        columnNumber: 29
      }
    ) }, row.key, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 356,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 354,
      columnNumber: 17
    }) : null,
    rows && rows.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: labels.hubv2_goto_none }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 367,
      columnNumber: 42
    }) : null,
    /* @__PURE__ */ jsxDEV(
      InsightsStatus,
      {
        labels,
        state: insights,
        onRetry: actions.retryInsights,
        headingRef: summaryRef,
        quiet: true,
        told: lenson
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 368,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 351,
    columnNumber: 9
  });
}, "Summary");
const CompanionSection = /* @__PURE__ */ __name(({ section, open, onToggle }) => /* @__PURE__ */ jsxDEV(
  Fold,
  {
    title: section.title,
    value: section.rows[0]?.value ?? "",
    open,
    onToggle,
    headingid: headingId(section.key),
    region: "companion-section",
    regionkey: section.key,
    children: section.rows.length === 0 && !section.note && !section.linkurl ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
      section.rows.length > 0 ? /* @__PURE__ */ jsxDEV("dl", { className: "local-dimensions-hubv2-kv mb-0", children: section.rows.map((row, index) => /* @__PURE__ */ jsxDEV(Pair, { label: row.label, children: row.tone ? /* @__PURE__ */ jsxDEV("span", { className: toneClass(row.tone), children: row.value }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 394,
        columnNumber: 45
      }) : row.value }, index, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 393,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 391,
        columnNumber: 21
      }) : null,
      section.note ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: section.note }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 399,
        columnNumber: 33
      }) : null,
      section.linkurl ? /* @__PURE__ */ jsxDEV("a", { className: "btn btn-link btn-sm p-0 text-start", href: section.linkurl, children: section.linklabel }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 401,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 389,
      columnNumber: 13
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 386,
    columnNumber: 5
  }
), "CompanionSection");
const CompanionSections = /* @__PURE__ */ __name(({ labels, state, folds, onToggle, onRetry, nameRef }) => {
  const held = useHeldFocus(() => nameRef.current);
  if (!state) {
    return null;
  }
  if (state.status === "failed") {
    return /* @__PURE__ */ jsxDEV(
      "div",
      {
        className: "local-dimensions-hubv2-sec local-dimensions-hubv2-failed",
        "data-region": "companion-sections-failed",
        role: "status",
        ...held,
        children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-muted mb-0", children: labels.hubv2_sections_failed }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 431,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 432,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 429,
        columnNumber: 13
      }
    );
  }
  return state.sections.map((section) => {
    const key = `companion:${section.key}`;
    return /* @__PURE__ */ jsxDEV(CompanionSection, { section, open: folds.includes(key), onToggle: () => onToggle(key) }, section.key, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 438,
      columnNumber: 16
    });
  });
}, "CompanionSections");
const Related = /* @__PURE__ */ __name(({ labels, related, actions, nameRef }) => {
  const title = useRef(null);
  const held = useHeldFocus(() => title.current ?? nameRef.current);
  if (related.status !== "failed" && related.items.length === 0) {
    return null;
  }
  const [before, after = ""] = (labels.hubv2_related_in || "").split("{$a}");
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "related", ...held, children: [
    /* @__PURE__ */ jsxDEV("h4", { ref: title, tabIndex: -1, className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_lens_related }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 464,
      columnNumber: 13
    }),
    related.status === "failed" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-failed", role: "status", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_related_failed }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 467,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 text-start", onClick: actions.retryRelated, children: labels.hubv2_insights_retry }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 468,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 466,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-related list-unstyled mb-0", children: related.items.map((item) => /* @__PURE__ */ jsxDEV("li", { children: [
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-link btn-sm p-0 text-start",
          onClick: () => actions.reveal(item),
          children: /* @__PURE__ */ jsxDEV("bdi", { children: item.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 478,
            columnNumber: 33
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 476,
          columnNumber: 29
        }
      ),
      item.path ? /* @__PURE__ */ jsxDEV("span", { className: "text-muted", children: [
        " ",
        before,
        /* @__PURE__ */ jsxDEV("bdi", { children: item.path }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 480,
          columnNumber: 80
        }),
        after
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 480,
        columnNumber: 42
      }) : null
    ] }, item.id, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 475,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 473,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 463,
    columnNumber: 9
  });
}, "Related");
const Completion = /* @__PURE__ */ __name(({ labels, node, rule, values, onSimulate = null }) => {
  const { main, more, never } = completionOf(labels, node, rule, values);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "completion", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_done }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 501,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mainfact", children: main }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 502,
      columnNumber: 13
    }),
    more.length > 0 ? /* @__PURE__ */ jsxDEV("div", { children: more.map((line) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: line }, line, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 504,
      columnNumber: 42
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 504,
      columnNumber: 17
    }) : null,
    never ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--warning mb-0", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 508,
        columnNumber: 21
      }),
      labels.hubv2_lens_rule_cannotfire
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 507,
      columnNumber: 17
    }) : null,
    rule && onSimulate ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-outline-secondary btn-sm align-self-start",
        "data-action": "panel-simulate",
        "aria-label": labels.hubv2_sim,
        onClick: onSimulate,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-flask", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 514,
            columnNumber: 21
          }),
          " ",
          labels.hubv2_sim_go
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 512,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 500,
    columnNumber: 9
  });
}, "Completion");
const AppearanceFold = /* @__PURE__ */ __name(({ labels, node, open, onToggle }) => {
  const { value, code, colour, lines } = appearanceOf(labels, node);
  if (lines.length === 0) {
    return node.canmanage ? /* @__PURE__ */ jsxDEV(Fold, { title: labels.hubv2_appearance, value: labels.hubv2_nocolour, open: false, onToggle, children: null }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 537,
      columnNumber: 13
    }) : null;
  }
  return /* @__PURE__ */ jsxDEV(
    Fold,
    {
      title: labels.hubv2_appearance,
      open,
      onToggle,
      value: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV(Swatch, { colour }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 542,
          columnNumber: 22
        }),
        code ? /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 542,
          columnNumber: 56
        }) : /* @__PURE__ */ jsxDEV("bdi", { children: value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 542,
          columnNumber: 87
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 542,
        columnNumber: 20
      }),
      children: /* @__PURE__ */ jsxDEV("dl", { className: "local-dimensions-hubv2-kv mb-0", children: lines.map((line) => /* @__PURE__ */ jsxDEV(Pair, { label: line.label, children: [
        /* @__PURE__ */ jsxDEV(Swatch, { colour: line.colour }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 546,
          columnNumber: 25
        }),
        line.colour ? /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: line.value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 547,
          columnNumber: 40
        }) : line.value
      ] }, line.key, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 545,
        columnNumber: 21
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 543,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 541,
      columnNumber: 9
    }
  );
}, "AppearanceFold");
const FrameworkBody = /* @__PURE__ */ __name((props) => {
  const { labels, framework, folds, insights, lenson, actions, canhide, onClose, nameRef, hideRef, summaryRef } = props;
  const terms = framework.taxonomies;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      Head,
      {
        labels,
        eyebrow: labels.central_browseframeworks_framework,
        idnumber: framework.idnumber,
        name: framework.shortname,
        nameRef,
        hideRef,
        canhide,
        onHide: actions.hide,
        onClose,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${framework.visible ? "fa-eye" : "fa-eye-slash"} me-1`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 569,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_fw_visibility,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 570,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { "data-region": "framework-visibility", title: framework.visible ? void 0 : labels.hubv2_fw_hiddentip, children: framework.visible ? labels["tool_lp:visible"] : labels.hubv2_fw_hidden }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 571,
            columnNumber: 17
          }),
          " \xB7 ",
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_fw_context,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 575,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("bdi", { children: framework.contextname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 576,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 566,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(Description, { labels, html: framework.description ?? "" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 578,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Summary, { labels, insights, lenson, actions, summaryRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 579,
      columnNumber: 13
    }),
    terms.length > 0 ? /* @__PURE__ */ jsxDEV(
      Fold,
      {
        title: labels.hubv2_summary_levels,
        value: terms.slice(0, 3).join(", "),
        open: folds.includes("levels"),
        onToggle: () => actions.fold("levels"),
        children: /* @__PURE__ */ jsxDEV("dl", { className: "local-dimensions-hubv2-kv mb-0", children: terms.map((term, index) => /* @__PURE__ */ jsxDEV(Pair, { label: fill(labels.hubv2_fw_level, String(index + 1)), children: term }, index, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 585,
          columnNumber: 29
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 583,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 581,
        columnNumber: 17
      }
    ) : null,
    /* @__PURE__ */ jsxDEV(
      ScaleFold,
      {
        labels,
        name: framework.scale.name,
        values: framework.scale.values,
        open: folds.includes("scale"),
        onToggle: () => actions.fold("scale")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 590,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 565,
    columnNumber: 9
  });
}, "FrameworkBody");
const CompetencyBody = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    framework,
    node,
    path,
    usage,
    list,
    folds,
    related,
    insights,
    actions,
    canhide,
    onClose,
    asrows,
    astable,
    nameRef,
    hideRef,
    sections,
    onSimulate,
    simulated
  } = props;
  const values = valuesOf(node, framework.scale.values);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      Head,
      {
        labels,
        joined: offeredKinds(usage.access).length > 0,
        eyebrow: node.taxonomy,
        idnumber: node.idnumber,
        name: node.shortname,
        nameRef,
        hideRef,
        canhide,
        onHide: actions.hide,
        onClose,
        onLocate: actions.locate,
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_path,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 611,
            columnNumber: 17
          }),
          path.length === 0 ? labels.hubv2_rootlevel : path.map((name, index) => /* @__PURE__ */ jsxDEV(Fragment2, { children: [
            index > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-pathsep", children: " \u203A " }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
              lineNumber: 614,
              columnNumber: 38
            }) : null,
            /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
              lineNumber: 615,
              columnNumber: 25
            })
          ] }, index, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 613,
            columnNumber: 21
          }))
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 608,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      PanelUsage,
      {
        labels,
        state: usage,
        coursecount: node.coursecount,
        chosen: list,
        onChoose: actions.list,
        onWindow: actions.window,
        onRetry: actions.retryUsage,
        asrows,
        astable,
        nameRef
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 619,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      Completion,
      {
        labels,
        node,
        rule: ruleAt(node, insights.index),
        values,
        onSimulate
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 621,
        columnNumber: 13
      }
    ),
    simulated ? /* @__PURE__ */ jsxDEV(SimPanel, { labels, id: node.id, simulated }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 623,
      columnNumber: 26
    }) : null,
    /* @__PURE__ */ jsxDEV(Description, { labels, html: node.description }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 624,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Related, { labels, related, actions, nameRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 625,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      ScaleFold,
      {
        labels,
        name: node.scale,
        values,
        open: folds.includes("scale"),
        onToggle: () => actions.fold("scale")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 626,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      AppearanceFold,
      {
        labels,
        node,
        open: folds.includes("appearance"),
        onToggle: () => actions.fold("appearance")
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 628,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(
      CompanionSections,
      {
        labels,
        state: sections,
        folds,
        onToggle: actions.fold,
        onRetry: actions.retrySections,
        nameRef
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 630,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 607,
    columnNumber: 9
  });
}, "CompetencyBody");
const Back = /* @__PURE__ */ __name(({ words, count, onBack }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-back", children: /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm", "data-action": "back-to-list", onClick: onBack, children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 645,
    columnNumber: 13
  }),
  /* @__PURE__ */ jsxDEV("span", { children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 646,
    columnNumber: 13
  }),
  count === void 0 ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: count }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 647,
      columnNumber: 50
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 647,
    columnNumber: 43
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 644,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 643,
  columnNumber: 5
}), "Back");
const Panel = /* @__PURE__ */ __name((props) => {
  const { framework, node, filled, back, held } = props;
  const label = filled ? filled.label : (node ?? framework).shortname;
  return /* @__PURE__ */ jsxDEV("aside", { id: PANEL_ID, className: "local-dimensions-hubv2-panel", "aria-label": label, ...held, children: filled ? filled.content : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    back ? /* @__PURE__ */ jsxDEV(Back, { ...back }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 665,
      columnNumber: 29
    }) : null,
    node ? /* @__PURE__ */ jsxDEV(CompetencyBody, { ...props, node }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 666,
      columnNumber: 29
    }) : /* @__PURE__ */ jsxDEV(FrameworkBody, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 666,
      columnNumber: 73
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 664,
    columnNumber: 17
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 662,
    columnNumber: 9
  });
}, "Panel");
var Panel_default = Panel;
export {
  PANEL_ID,
  SheetCross,
  Panel_default as default
};
//# sourceMappingURL=Panel.dev.js.map
