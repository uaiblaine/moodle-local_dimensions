var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The middle of the Learning plans tab: the open template's title with what can be done to it, and its competencies in the plan's
 * order.
 *
 * It decides nothing: what is offered is asked of commands.ts, for the title's buttons, the rows' toolbars and the keys alike, and
 * what was asked for is told to the workspace, which has the menus and the windows. Only what the panel describes is changed here.
 *
 * While another template is on its way the last one read stays drawn, and nothing is done to it: the store knows the other one as
 * the open one already. On a narrow page, which was turned for the other one, grey blocks stand for it. One that did not come says
 * so in its place, with the way to ask again. A template that was read and cannot be read anew stays too, under a line that says
 * so.
 *
 * A press on the template's name has the panel describe the template again, as Escape in the list does.
 *
 * @module     local_dimensions/plans/Work
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useState } from "react";
import { useHeldFocus } from "../hubv2/heldfocus";
import { fill } from "../hubv2/strings";
import { useSlowly } from "../hubv2/useslowly";
import { EDITS, actionState, competencyItem, keyCommand, menuItems, templateItem } from "./commands";
import CompetencyRow, { bandOf, mainStructure } from "./CompetencyRow";
import { NONE, drawnDetail } from "./store";
const useLost = /* @__PURE__ */ __name(({ detail: { id, status } }) => {
  const [lost, setLost] = useState(NONE);
  const now = status === "failed" || status === "reading" && lost === id ? id : NONE;
  if (now !== lost) {
    setLost(now);
  }
  return now !== NONE;
}, "useLost");
const Back = /* @__PURE__ */ __name(({ labels, onBack }) => /* @__PURE__ */ jsxDEV(
  "button",
  {
    type: "button",
    "data-action": "back-to-list",
    className: "local-dimensions-hubv2-iconbtn",
    "aria-label": labels.hubplans_back,
    onClick: onBack,
    children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 106,
      columnNumber: 9
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 104,
    columnNumber: 5
  }
), "Back");
const Waiting = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-worksk local-dimensions-sk", "aria-hidden": "true", "aria-busy": "true", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 117,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 118,
    columnNumber: 9
  }),
  Array.from({ length: 5 }, (_, index) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-workskrow", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-mark" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 121,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 122,
      columnNumber: 17
    })
  ] }, index, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 120,
    columnNumber: 13
  }))
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
  lineNumber: 116,
  columnNumber: 5
}), "Waiting");
const Lost = /* @__PURE__ */ __name(({ labels, asking, onRetry }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "template-failed", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 137,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 136,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-emptysaid", role: "alert", children: [
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: labels.hubplans_templatefailed }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 140,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: labels.hubplans_failed_text }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 141,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 139,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-outline-secondary",
      "aria-disabled": asking ? true : void 0,
      onClick: asking ? void 0 : onRetry,
      children: [
        asking ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 145,
          columnNumber: 23
        }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate-right me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 146,
          columnNumber: 19
        }),
        labels.hubv2_insights_retry
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 143,
      columnNumber: 9
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
  lineNumber: 135,
  columnNumber: 5
}), "Lost");
const Statuses = /* @__PURE__ */ __name(({ labels, drawn: { detail, busy } }) => {
  const { template: { visible, past }, counts } = detail;
  const late = past && counts.active > 0;
  return visible && !past && !busy ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-statuses", children: [
    visible ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 165,
        columnNumber: 21
      }),
      labels.hubplans_hidden
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 164,
      columnNumber: 17
    }),
    past && !late ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: labels.hubplans_ended_label }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 168,
      columnNumber: 30
    }) : null,
    late ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--warning", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 171,
        columnNumber: 21
      }),
      labels.hubplans_late_label
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 170,
      columnNumber: 17
    }) : null,
    busy ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 174,
      columnNumber: 21
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 162,
    columnNumber: 9
  });
}, "Statuses");
const Title = /* @__PURE__ */ __name((props) => {
  const { labels, plans, name, menu, stacked, actions, drawn, item, run, titleid } = props;
  const { detail: { template }, waiting } = drawn;
  const band = bandOf(template.bgcolor);
  const named = fill(labels.hubv2_actionsof, template.shortname);
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-title", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-titlehead", children: [
      stacked ? /* @__PURE__ */ jsxDEV(Back, { labels, onBack: actions.out }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 201,
        columnNumber: 28
      }) : null,
      band.style ? /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-tband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 203,
        columnNumber: 21
      }) : null,
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-titlewords", children: [
        /* @__PURE__ */ jsxDEV("h3", { ref: name, id: titleid, tabIndex: -1, className: "local-dimensions-plans-tname", onClick: () => {
          if (!waiting) {
            plans.describe(null);
          }
        }, children: template.shortname }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 206,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(Statuses, { labels, drawn }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 211,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 205,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 200,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-titletools", children: [
      !stacked && actionState("edit", item) === "enabled" ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-outline-secondary btn-sm",
          "data-action": "edit-template",
          "aria-disabled": waiting ? true : void 0,
          onClick: () => run("edit"),
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-pen me-1", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
              lineNumber: 218,
              columnNumber: 25
            }),
            labels.hubplans_edit
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 216,
          columnNumber: 21
        }
      ) : null,
      menuItems(labels, item).length > 0 ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          "data-action": "template-menu",
          className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
          "aria-label": named,
          "data-dim-tip": labels.hubv2_moreactions,
          "aria-haspopup": "menu",
          "aria-expanded": menu?.kind === "template" && menu.id === template.id,
          "aria-disabled": waiting ? true : void 0,
          onClick: (event) => {
            if (!waiting) {
              actions.menu({ kind: "template", id: template.id, anchor: event.currentTarget });
            }
          },
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 232,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 222,
          columnNumber: 21
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 214,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 199,
    columnNumber: 9
  });
}, "Title");
const Heading = /* @__PURE__ */ __name(({ labels, drawn: { detail, waiting }, item, run }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-heading", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-plans-headingwords", children: [
      labels["core_competency:competencies"],
      " ",
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: detail.competencies.length }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 251,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 249,
      columnNumber: 13
    }),
    actionState("people", item) === "enabled" ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-quiet",
        "data-action": "people",
        "aria-haspopup": "dialog",
        "aria-disabled": waiting ? true : void 0,
        onClick: () => run("people"),
        children: [
          labels.hubplans_people,
          /* @__PURE__ */ jsxDEV("i", { className: "fa-regular fa-window-maximize", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 256,
            columnNumber: 45
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
        lineNumber: 254,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 248,
    columnNumber: 9
  }),
  detail.competencies.length > 0 && actionState("addcompetencies", item) === "enabled" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-adds", children: /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-outline-secondary btn-sm",
      "data-action": "add-competencies",
      "aria-haspopup": "dialog",
      "aria-disabled": waiting ? true : void 0,
      onClick: () => run("addcompetencies"),
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 264,
          columnNumber: 21
        }),
        labels.hubplans_add
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 262,
      columnNumber: 17
    }
  ) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 261,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
  lineNumber: 247,
  columnNumber: 5
}), "Heading");
const Empty = /* @__PURE__ */ __name(({ labels, drawn: { waiting }, item, run }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "template-empty", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list-check" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 279,
    columnNumber: 81
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 279,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: labels.central_plans_nocompetencies }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
    lineNumber: 280,
    columnNumber: 9
  }),
  actionState("addcompetencies", item) === "enabled" ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-primary",
      "data-action": "add-competencies",
      "aria-haspopup": "dialog",
      "aria-disabled": waiting ? true : void 0,
      onClick: () => run("addcompetencies"),
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 284,
          columnNumber: 17
        }),
        labels.hubplans_addcompetencies
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 282,
      columnNumber: 13
    }
  ) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
  lineNumber: 278,
  columnNumber: 5
}), "Empty");
const Competencies = /* @__PURE__ */ __name((props) => {
  const { labels, state, plans, stop, pane, menu, coarse, rtl, actions, drawn: { detail, waiting } } = props;
  const main = mainStructure(detail.competencies);
  const act = /* @__PURE__ */ __name((action, id) => {
    if (!waiting && actionState(action, competencyItem(detail, id)) === "enabled") {
      actions.competency(action, id);
    }
  }, "act");
  const describe = /* @__PURE__ */ __name((id) => {
    if (!waiting) {
      plans.describe(id);
    }
  }, "describe");
  const ask = /* @__PURE__ */ __name((id, anchor, at) => {
    if (!waiting) {
      actions.menu({ kind: "competency", id, anchor, ...at ? { at } : {} });
    }
  }, "ask");
  const onKey = /* @__PURE__ */ __name((event) => {
    const row = event.target.closest('[role="treeitem"]');
    const command = keyCommand(event, "competencies", rtl);
    if (!row || command === "undo" || command === "keys") {
      return;
    }
    if (command === null) {
      stop.walk(event);
      return;
    }
    event.preventDefault();
    const id = Number(row.dataset.key);
    if (command === "select") {
      describe(id);
    } else if (command === "menu") {
      ask(id, row);
    } else if (command === "out") {
      if (event.key === "Escape") {
        event.stopPropagation();
        plans.describe(null);
      }
      actions.out();
    } else if (command !== "held" && command !== "into") {
      act(command, id);
    }
  }, "onKey");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: pane,
      role: "tree",
      "aria-label": fill(labels.hubplans_competencies, detail.template.shortname),
      className: "local-dimensions-plans-rows",
      onFocus: stop.onFocus,
      onBlur: stop.onBlur,
      onKeyDown: onKey,
      children: detail.competencies.map((competency) => {
        const { id } = competency;
        return /* @__PURE__ */ jsxDEV(
          CompetencyRow,
          {
            labels,
            competency,
            foreign: competency.frameworkid !== main,
            item: competencyItem(detail, id),
            selected: state.competency === id,
            active: stop.active === id,
            usable: !waiting,
            menuopen: menu?.kind === "competency" && menu.id === id,
            coarse,
            rtl,
            onPress: describe,
            onDouble: () => act(EDITS.competencies, id),
            onContext: (key, event) => {
              event.preventDefault();
              const { left, top } = event.currentTarget.getBoundingClientRect();
              event.currentTarget.focus({ preventScroll: true });
              ask(key, event.currentTarget, { x: event.clientX - left, y: event.clientY - top });
            },
            onTool: (key, action, event) => {
              event.currentTarget.closest('[role="treeitem"]')?.focus({ preventScroll: true });
              if (action === "menu") {
                ask(key, event.currentTarget);
              } else {
                act(action, key);
              }
            }
          },
          id,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 374,
            columnNumber: 21
          }
        );
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 369,
      columnNumber: 9
    }
  );
}, "Competencies");
const Work = /* @__PURE__ */ __name((props) => {
  const { labels, state, plans, name, stacked, actions } = props;
  const titleid = useId();
  const drawn = drawnDetail(state);
  const lost = useLost(state);
  const reading = state.detail.status === "reading" || !drawn && !lost && state.list.status === "reading";
  const slow = useSlowly(reading ? labels.hubplans_loading : "");
  const held = useHeldFocus((gone) => gone.closest('[role="treeitem"]') ? null : name.current);
  const shown = drawn && !(drawn.waiting && (lost || stacked)) ? drawn : null;
  const run = /* @__PURE__ */ __name((action) => {
    if (shown && !shown.waiting) {
      actions.template(action, shown.detail.template.id);
    }
  }, "run");
  const part = shown && { ...props, drawn: shown, item: templateItem(shown.detail.template, shown.detail), run };
  return /* @__PURE__ */ jsxDEV(
    "section",
    {
      className: "local-dimensions-plans-work",
      "data-region": "template",
      "aria-busy": slow !== "" && shown ? true : void 0,
      ...part ? { "aria-labelledby": titleid } : { "aria-label": labels.hubplans_about },
      ...held,
      children: [
        /* @__PURE__ */ jsxDEV("p", { className: "visually-hidden", role: "status", children: slow }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 431,
          columnNumber: 13
        }),
        part ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV(Title, { ...part, titleid }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 434,
            columnNumber: 21
          }),
          lost ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-failed local-dimensions-plans-stale", role: "status", children: [
            /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubplans_templatefailed }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
              lineNumber: 437,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: plans.retry, children: labels.hubv2_insights_retry }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
              lineNumber: 438,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 436,
            columnNumber: 25
          }) : null,
          /* @__PURE__ */ jsxDEV(Heading, { ...part }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 443,
            columnNumber: 21
          }),
          shown.detail.competencies.length > 0 ? /* @__PURE__ */ jsxDEV(Competencies, { ...part }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 444,
            columnNumber: 61
          }) : /* @__PURE__ */ jsxDEV(Empty, { ...part }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 444,
            columnNumber: 90
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 433,
          columnNumber: 17
        }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          stacked ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-titlehead local-dimensions-plans-titlealone", children: /* @__PURE__ */ jsxDEV(Back, { labels, onBack: actions.out }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 450,
            columnNumber: 29
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 449,
            columnNumber: 25
          }) : null,
          lost ? /* @__PURE__ */ jsxDEV(Lost, { labels, asking: reading, onRetry: plans.retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 453,
            columnNumber: 29
          }) : null,
          reading && !lost ? /* @__PURE__ */ jsxDEV(Waiting, {}, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
            lineNumber: 454,
            columnNumber: 41
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
          lineNumber: 447,
          columnNumber: 17
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Work.tsx",
      lineNumber: 429,
      columnNumber: 9
    }
  );
}, "Work");
var Work_default = Work;
export {
  Work_default as default,
  useLost
};
//# sourceMappingURL=Work.dev.js.map
