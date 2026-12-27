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
 * Every related competency is listed in words, each a button that goes to it; the map draws, besides, a dotted edge to
 * those it shows. A relation is never said by the drawing alone.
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
import { completionOf } from "./completion";
import { useHeldFocus } from "./heldfocus";
import { InsightsStatus } from "./LensPanel";
import PanelUsage from "./PanelUsage";
import { valuesOf } from "./scalefacts";
import { headingId, toneClass } from "./sections";
import { fill, fillCount, fillObject } from "./strings";
import { offeredKinds } from "./usage";
const PANEL_ID = "local-dimensions-hubv2-panel";
const Pair = /* @__PURE__ */ __name(({ label, children }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("dt", { className: "local-dimensions-hubv2-kv-label", children: label }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 136,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("dd", { className: "local-dimensions-hubv2-kv-value", children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 137,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 135,
  columnNumber: 5
}), "Pair");
const Swatch = /* @__PURE__ */ __name(({ colour }) => colour === "" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-swatch", "aria-hidden": "true", style: { backgroundColor: colour } }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 148,
  columnNumber: 5
}), "Swatch");
const Fold = /* @__PURE__ */ __name(({ title, value, open, onToggle, headingid, region, regionkey, children }) => {
  const id = useId();
  const heading = headingid ?? `${id}-heading`;
  const words = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-title", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 177,
      columnNumber: 13
    }),
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-value", children: value }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 178,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 176,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-fold", "data-region": region, "data-key": regionkey, "aria-labelledby": heading, children: [
    /* @__PURE__ */ jsxDEV("h4", { id: heading, className: "local-dimensions-hubv2-fold-head", children: children === null ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-row", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 184,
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
              lineNumber: 187,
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
        lineNumber: 185,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 183,
      columnNumber: 13
    }),
    open && children !== null ? /* @__PURE__ */ jsxDEV("div", { id: `${id}-body`, className: "local-dimensions-hubv2-fold-body", children }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 194,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 182,
    columnNumber: 9
  });
}, "Fold");
const Head = /* @__PURE__ */ __name(({ labels, joined = false, eyebrow, idnumber, name, nameRef, hideRef, canhide, onHide, onLocate, children }) => /* @__PURE__ */ jsxDEV("section", { className: joined ? "local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined" : "local-dimensions-hubv2-sec local-dimensions-hubv2-head", children: [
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
          lineNumber: 227,
          columnNumber: 26
        }),
        /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 227,
          columnNumber: 93
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 227,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 224,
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
          lineNumber: 233,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 231,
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
          lineNumber: 240,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 237,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 223,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("h3", { ref: nameRef, tabIndex: -1, className: "local-dimensions-hubv2-name", children: name }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 244,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-place", children }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 245,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 220,
  columnNumber: 5
}), "Head");
const Description = /* @__PURE__ */ __name(({ labels, html }) => html === "" ? null : /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", children: [
  /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_description }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 257,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-description", dangerouslySetInnerHTML: { __html: html } }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 261,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 256,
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
          lineNumber: 289,
          columnNumber: 29
        }),
        value.proficient ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--success", children: labels.central_frameworks_scaleproficient }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 291,
          columnNumber: 33
        }) : null,
        value.isdefault ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: labels.central_frameworks_scaledefault }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 296,
          columnNumber: 33
        }) : null
      ] }, value.id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 288,
        columnNumber: 25
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 286,
        columnNumber: 17
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 283,
      columnNumber: 9
    }
  );
}, "ScaleFold");
const Summary = /* @__PURE__ */ __name(({ labels, insights, actions, summaryRef }) => {
  const numbers = insights.index?.answer.summary;
  const rows = numbers ? [
    { key: "hubv2_goto_findings", count: numbers.findings, lens: null },
    { key: "hubv2_goto_rules", count: numbers.withrule, lens: "rules" },
    { key: "hubv2_goto_relations", count: numbers.relations, lens: "relations" }
  ].filter((row) => row.count > 0) : null;
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", children: [
    /* @__PURE__ */ jsxDEV("h4", { ref: summaryRef, tabIndex: -1, className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_summary_title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 326,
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
            lineNumber: 333,
            columnNumber: 33
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-goto-words", children: fillCount(labels, row.key, row.count) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 334,
            columnNumber: 33
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 335,
            columnNumber: 33
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 331,
        columnNumber: 29
      }
    ) }, row.key, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 330,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 328,
      columnNumber: 17
    }) : null,
    rows && rows.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: labels.hubv2_goto_none }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 341,
      columnNumber: 42
    }) : null,
    /* @__PURE__ */ jsxDEV(InsightsStatus, { labels, state: insights, onRetry: actions.retryInsights, headingRef: summaryRef, quiet: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 342,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 325,
    columnNumber: 9
  });
}, "Summary");
const MoveSection = /* @__PURE__ */ __name(({ labels, moving, views, run }) => /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec local-dimensions-hubv2-movesec", children: [
  /* @__PURE__ */ jsxDEV("p", { className: "mb-2", children: fill(labels.hubv2_movepick, moving.shortname) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 360,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-actions d-flex flex-wrap gap-2", children: views.map((view, index) => /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      onClick: () => run(view.spec.id),
      className: index === 0 ? "btn btn-sm btn-primary" : "btn btn-sm btn-outline-secondary",
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${view.spec.icon} me-1`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 365,
          columnNumber: 21
        }),
        labels[view.spec.label]
      ]
    },
    view.spec.id,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 363,
      columnNumber: 17
    }
  )) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 361,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 359,
  columnNumber: 5
}), "MoveSection");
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
        lineNumber: 392,
        columnNumber: 45
      }) : row.value }, index, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 391,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 389,
        columnNumber: 21
      }) : null,
      section.note ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: section.note }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 397,
        columnNumber: 33
      }) : null,
      section.linkurl ? /* @__PURE__ */ jsxDEV("a", { className: "btn btn-link btn-sm p-0 text-start", href: section.linkurl, children: section.linklabel }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 399,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 387,
      columnNumber: 13
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 384,
    columnNumber: 5
  }
), "CompanionSection");
const CompanionSections = /* @__PURE__ */ __name(({ labels, state, folds, onToggle }) => {
  if (!state) {
    return null;
  }
  if (state.status === "failed") {
    return /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-sec text-muted small mb-0", "data-region": "companion-sections-failed", children: labels.hubv2_sections_failed }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 423,
      columnNumber: 13
    });
  }
  return state.sections.map((section) => {
    const key = `companion:${section.key}`;
    return /* @__PURE__ */ jsxDEV(CompanionSection, { section, open: folds.includes(key), onToggle: () => onToggle(key) }, section.key, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 430,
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
      lineNumber: 456,
      columnNumber: 13
    }),
    related.status === "failed" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-failed", role: "status", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_related_failed }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 459,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 text-start", onClick: actions.retryRelated, children: labels.hubv2_insights_retry }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 460,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 458,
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
            lineNumber: 470,
            columnNumber: 33
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 468,
          columnNumber: 29
        }
      ),
      item.path ? /* @__PURE__ */ jsxDEV("span", { className: "text-muted", children: [
        " ",
        before,
        /* @__PURE__ */ jsxDEV("bdi", { children: item.path }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 472,
          columnNumber: 80
        }),
        after
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 472,
        columnNumber: 42
      }) : null
    ] }, item.id, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 467,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 465,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 455,
    columnNumber: 9
  });
}, "Related");
const Completion = /* @__PURE__ */ __name(({ labels, node, known, values }) => {
  const { main, more, never } = completionOf(labels, node, known, values);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "completion", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_done }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 493,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mainfact", children: main }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 494,
      columnNumber: 13
    }),
    more.length > 0 ? /* @__PURE__ */ jsxDEV("div", { children: more.map((line) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: line }, line, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 496,
      columnNumber: 42
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 496,
      columnNumber: 17
    }) : null,
    never ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--warning mb-0", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 500,
        columnNumber: 21
      }),
      labels.hubv2_lens_rule_cannotfire
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 499,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 492,
    columnNumber: 9
  });
}, "Completion");
const AppearanceFold = /* @__PURE__ */ __name(({ labels, node, open, onToggle }) => {
  const { value, code, colour, lines } = appearanceOf(labels, node);
  if (lines.length === 0) {
    return node.canmanage ? /* @__PURE__ */ jsxDEV(Fold, { title: labels.hubv2_appearance, value: labels.hubv2_nocolour, open: false, onToggle, children: null }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 523,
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
          lineNumber: 528,
          columnNumber: 22
        }),
        code ? /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 528,
          columnNumber: 56
        }) : /* @__PURE__ */ jsxDEV("bdi", { children: value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 528,
          columnNumber: 87
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 528,
        columnNumber: 20
      }),
      children: /* @__PURE__ */ jsxDEV("dl", { className: "local-dimensions-hubv2-kv mb-0", children: lines.map((line) => /* @__PURE__ */ jsxDEV(Pair, { label: line.label, children: [
        /* @__PURE__ */ jsxDEV(Swatch, { colour: line.colour }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 532,
          columnNumber: 25
        }),
        line.colour ? /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: line.value }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 533,
          columnNumber: 40
        }) : line.value
      ] }, line.key, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 531,
        columnNumber: 21
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 529,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 527,
      columnNumber: 9
    }
  );
}, "AppearanceFold");
const FrameworkBody = /* @__PURE__ */ __name((props) => {
  const { labels, framework, folds, insights, actions, canhide, nameRef, hideRef, summaryRef } = props;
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
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${framework.visible ? "fa-eye" : "fa-eye-slash"} me-1`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 554,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_fw_visibility,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 555,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { "data-region": "framework-visibility", title: framework.visible ? void 0 : labels.hubv2_fw_hiddentip, children: framework.visible ? labels["tool_lp:visible"] : labels.hubv2_fw_hidden }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 556,
            columnNumber: 17
          }),
          " \xB7 ",
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_fw_context,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 560,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("bdi", { children: framework.contextname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 561,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 552,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(Description, { labels, html: framework.description ?? "" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 563,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Summary, { labels, insights, actions, summaryRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 564,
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
          lineNumber: 570,
          columnNumber: 29
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
          lineNumber: 568,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 566,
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
        lineNumber: 575,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 551,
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
    asrows,
    astable,
    nameRef,
    hideRef,
    sections
  } = props;
  const known = insights.status === "ready" ? insights.index?.rules.get(node.id) ?? null : null;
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
        onLocate: actions.locate,
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels.hubv2_path,
            ": "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 598,
            columnNumber: 17
          }),
          path.length === 0 ? labels.hubv2_rootlevel : path.map((name, index) => /* @__PURE__ */ jsxDEV(Fragment2, { children: [
            index > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-pathsep", children: " \u203A " }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
              lineNumber: 601,
              columnNumber: 38
            }) : null,
            /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
              lineNumber: 602,
              columnNumber: 25
            })
          ] }, index, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
            lineNumber: 600,
            columnNumber: 21
          }))
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 595,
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
        lineNumber: 606,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(Completion, { labels, node, known, values }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 608,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Description, { labels, html: node.description }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 609,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Related, { labels, related, actions, nameRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 610,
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
        lineNumber: 611,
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
        lineNumber: 613,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV(CompanionSections, { labels, state: sections, folds, onToggle: actions.fold }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 615,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 594,
    columnNumber: 9
  });
}, "CompetencyBody");
const Back = /* @__PURE__ */ __name(({ words, count, onBack }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-back", children: /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm", "data-action": "back-to-list", onClick: onBack, children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 629,
    columnNumber: 13
  }),
  /* @__PURE__ */ jsxDEV("span", { children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 630,
    columnNumber: 13
  }),
  count === void 0 ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: count }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 631,
      columnNumber: 50
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 631,
    columnNumber: 43
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 628,
  columnNumber: 9
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
  lineNumber: 627,
  columnNumber: 5
}), "Back");
const Panel = /* @__PURE__ */ __name((props) => {
  const { labels, framework, node, moving, moveactions, actions, filled, back, held } = props;
  const label = filled ? filled.label : (node ?? framework).shortname;
  return /* @__PURE__ */ jsxDEV("aside", { id: PANEL_ID, className: "local-dimensions-hubv2-panel", "aria-label": label, ...held, children: [
    moving ? /* @__PURE__ */ jsxDEV(MoveSection, { labels, moving, views: moveactions, run: actions.run }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 647,
      columnNumber: 23
    }) : null,
    filled ? filled.content : /* @__PURE__ */ jsxDEV(Fragment, { children: [
      back ? /* @__PURE__ */ jsxDEV(Back, { ...back }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 650,
        columnNumber: 29
      }) : null,
      node ? /* @__PURE__ */ jsxDEV(CompetencyBody, { ...props, node }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 651,
        columnNumber: 29
      }) : /* @__PURE__ */ jsxDEV(FrameworkBody, { ...props }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
        lineNumber: 651,
        columnNumber: 73
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
      lineNumber: 649,
      columnNumber: 17
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Panel.tsx",
    lineNumber: 646,
    columnNumber: 9
  });
}, "Panel");
var Panel_default = Panel;
export {
  PANEL_ID,
  Panel_default as default
};
//# sourceMappingURL=Panel.dev.js.map
