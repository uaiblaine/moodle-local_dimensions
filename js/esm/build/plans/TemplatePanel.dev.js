var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the panel says of a template: where it lives, its plans, what its date does to them, its text, how the person sees it, and
 * the rest folded.
 *
 * It reads. A number is text, but for the cohorts' where there are some: for who manages the template it opens the window that
 * lists them. What is empty is not drawn; who manages the template is told of no colour and no tag, which they could set.
 *
 * @module     local_dimensions/plans/TemplatePanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId } from "react";
import { appearanceOf } from "../hubv2/appearance";
import { fill } from "../hubv2/strings";
import { actionState, templateItem } from "./commands";
import { dateNote } from "./dates";
const HeadButtons = /* @__PURE__ */ __name(({ labels, canhide, onClose, hideRef, actions }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  canhide ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: hideRef,
      type: "button",
      "data-action": "hide-panel",
      className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
      "aria-label": labels.hubv2_panel_hide,
      "data-dim-tip": labels.hubv2_panel_hide,
      onClick: actions.hide,
      children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 53,
        columnNumber: 17
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 50,
      columnNumber: 13
    }
  ) : null,
  onClose ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      "data-action": "close-sheet",
      className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
      "aria-label": labels["core:closebuttontitle"],
      "data-dim-tip": labels["core:closebuttontitle"],
      onClick: onClose,
      children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 60,
        columnNumber: 17
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 57,
      columnNumber: 13
    }
  ) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
  lineNumber: 48,
  columnNumber: 5
}), "HeadButtons");
const Swatch = /* @__PURE__ */ __name(({ colour }) => colour === "" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-swatch", "aria-hidden": "true", style: { backgroundColor: colour } }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
  lineNumber: 73,
  columnNumber: 7
}), "Swatch");
const Fold = /* @__PURE__ */ __name(({ title, value, lines, open, name, onFold }) => {
  const id = useId();
  const words = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-title", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 98,
      columnNumber: 13
    }),
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-value", children: value }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 99,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 97,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-fold", "aria-labelledby": `${id}-head`, children: [
    /* @__PURE__ */ jsxDEV("h4", { id: `${id}-head`, className: "local-dimensions-hubv2-fold-head", children: lines.length === 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-fold-row", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 105,
      columnNumber: 39
    }) : /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-fold-row",
        "aria-expanded": open,
        "aria-controls": `${id}-body`,
        onClick: () => onFold(name),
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
              fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
              lineNumber: 108,
              columnNumber: 25
            }
          ),
          words
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 106,
        columnNumber: 21
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 104,
      columnNumber: 13
    }),
    open && lines.length > 0 ? /* @__PURE__ */ jsxDEV("dl", { id: `${id}-body`, className: "local-dimensions-plans-lines", children: lines.map((line) => /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("dt", { children: line.label }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 118,
        columnNumber: 29
      }),
      /* @__PURE__ */ jsxDEV("dd", { children: line.value }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 119,
        columnNumber: 29
      })
    ] }, line.key, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 117,
      columnNumber: 25
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 115,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 103,
    columnNumber: 9
  });
}, "Fold");
const Count = /* @__PURE__ */ __name(({ labels, count, noun, off = false, onOpen }) => {
  const words = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-number-count", children: count }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 145,
      columnNumber: 13
    }),
    " ",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-number-noun", children: labels[count === 1 ? `${noun}_one` : noun] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 146,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 144,
    columnNumber: 9
  });
  return onOpen && count > 0 ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "local-dimensions-hubv2-number local-dimensions-hubv2-number--opens",
      "aria-haspopup": "dialog",
      "aria-disabled": off ? true : void 0,
      onClick: off ? void 0 : onOpen,
      children: [
        words,
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
          ", ",
          labels.hubv2_usage_opens
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 153,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("i", { className: "fa-regular fa-window-maximize local-dimensions-hubv2-number-icon", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 154,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 150,
      columnNumber: 9
    }
  ) : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-number", children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 156,
    columnNumber: 9
  });
}, "Count");
const Due = /* @__PURE__ */ __name(({ labels, detail }) => {
  const { template: { duedate, duedatelong, past }, counts } = detail;
  const late = past && counts.active > 0;
  const date = past ? fill(late ? labels.hubplans_late_on : labels.hubplans_ended_on, duedatelong) : duedatelong;
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "template-due", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.managetemplates_duedate }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 171,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: `local-dimensions-hubv2-mainfact${late ? " local-dimensions-plans-latefact" : ""}`, children: [
      late ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation me-1", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 173,
        columnNumber: 25
      }) : null,
      duedate === 0 ? labels.managetemplates_duedate_none : date
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 172,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: dateNote(labels, detail) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 176,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 170,
    columnNumber: 9
  });
}, "Due");
const Folds = /* @__PURE__ */ __name(({ labels, detail, folds, actions }) => {
  const { template } = detail;
  const { value, code, colour, lines } = appearanceOf(labels, { ...template, tag1: "", tag2: "", type: "" });
  const tags = [template.tag1, template.tag2].filter((tag) => tag !== "").join(", ");
  const own = template.behaviours.filter(({ isdefault }) => !isdefault).map((behaviour) => behaviour.value).join(", ");
  const fold = /* @__PURE__ */ __name((key) => ({ open: folds.includes(key), name: key, onFold: actions.fold }), "fold");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    lines.length > 0 || template.canmanage ? /* @__PURE__ */ jsxDEV(
      Fold,
      {
        title: labels.hubv2_appearance,
        ...fold("appearance"),
        value: lines.length === 0 ? labels.hubv2_nocolour : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV(Swatch, { colour }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 207,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("bdi", { dir: code ? "ltr" : void 0, children: value }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 207,
            columnNumber: 55
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 207,
          columnNumber: 27
        }),
        lines: lines.map((line) => ({ key: line.key, label: line.label, value: line.colour === "" ? line.value : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV(Swatch, { colour: line.colour }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 209,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("bdi", { dir: "ltr", children: line.value }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 209,
            columnNumber: 60
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 209,
          columnNumber: 27
        }) }))
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 205,
        columnNumber: 17
      }
    ) : null,
    tags !== "" || template.canmanage ? /* @__PURE__ */ jsxDEV(
      Fold,
      {
        title: labels.hubplans_tags,
        ...fold("tags"),
        lines: [],
        value: tags === "" ? labels.hubv2_appearance_notset : /* @__PURE__ */ jsxDEV("bdi", { children: tags }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 213,
          columnNumber: 75
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 212,
        columnNumber: 17
      }
    ) : null,
    template.behaviours.length > 0 ? /* @__PURE__ */ jsxDEV(
      Fold,
      {
        title: labels.hubplans_behaviour,
        ...fold("behaviour"),
        value: own === "" ? labels["core:default"] : own,
        lines: template.behaviours.map((one) => ({ key: one.label, label: one.label, value: one.value }))
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 216,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 203,
    columnNumber: 9
  });
}, "Folds");
const TemplatePanel = /* @__PURE__ */ __name((props) => {
  const { labels, detail, usable, asrows, nameRef, actions } = props;
  const { template, counts } = detail;
  const { kind, contextname, contextpath } = template;
  const manages = actionState("people", templateItem(template, detail)) === "enabled";
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
        /* @__PURE__ */ jsxDEV("h3", { ref: nameRef, tabIndex: -1, className: "local-dimensions-hubv2-kicker local-dimensions-plans-kicker", children: labels.hubplans_about }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 238,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(HeadButtons, { ...props }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 241,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 237,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-place local-dimensions-plans-lives", children: [
        /* @__PURE__ */ jsxDEV("i", { className: `${kind === "system" ? "fa fa-globe" : "fa-regular fa-folder"} me-1`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 244,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
          labels.hubv2_fw_context,
          ": "
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 245,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("bdi", { children: kind === "system" ? labels["core:coresystem"] : contextpath || contextname }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 246,
          columnNumber: 21
        }),
        template.idnumber === "" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          " \xB7 ",
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels["core:idnumber"],
            " "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 248,
            columnNumber: 30
          }),
          /* @__PURE__ */ jsxDEV("bdi", { children: template.idnumber }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 248,
            columnNumber: 97
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 248,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 243,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 236,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "section",
      {
        className: "local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec",
        "data-region": "template-numbers",
        "aria-label": labels.hubplans_numbers,
        children: /* @__PURE__ */ jsxDEV("div", { className: asrows ? "local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows" : "local-dimensions-hubv2-numbers", children: [
          /* @__PURE__ */ jsxDEV(Count, { labels, count: counts.active, noun: "hubplans_activeplans", onOpen: null }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 256,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV(Count, { labels, count: counts.complete, noun: "hubplans_completed", onOpen: null }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
            lineNumber: 257,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV(
            Count,
            {
              labels,
              count: counts.cohorts,
              noun: "central_plans_countcohorts",
              off: !usable,
              onOpen: manages ? () => actions.template("people", template.id) : null
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
              lineNumber: 258,
              columnNumber: 21
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 254,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 252,
        columnNumber: 13
      }
    ),
    template.visible ? null : /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "template-hidden", children: [
      /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_fw_visibility }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 264,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mainfact", children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
          lineNumber: 266,
          columnNumber: 25
        }),
        labels.hubplans_hidden
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 265,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubplans_hidden_note }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 268,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 263,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV(Due, { labels, detail }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 271,
      columnNumber: 13
    }),
    template.description === "" ? null : /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "template-description", children: [
      /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubv2_description }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 274,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-description", dangerouslySetInnerHTML: { __html: template.description } }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 277,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 273,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "template-seen", children: [
      /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubplans_howseen }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 281,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mainfact", children: template.displaymode }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 282,
        columnNumber: 17
      }),
      template.type === "" ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: fill(labels.hubplans_called, template.type) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
        lineNumber: 284,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 280,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Folds, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
      lineNumber: 287,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/TemplatePanel.tsx",
    lineNumber: 235,
    columnNumber: 9
  });
}, "TemplatePanel");
var TemplatePanel_default = TemplatePanel;
export {
  HeadButtons,
  TemplatePanel_default as default
};
//# sourceMappingURL=TemplatePanel.dev.js.map
