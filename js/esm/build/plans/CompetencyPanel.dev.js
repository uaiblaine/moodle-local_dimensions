var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the panel says of a competency of the open template: its place in the plan, where its structure has it, and where it is
 * used. And, for who may remove it, what that would do: it is done without a question.
 *
 * The numbers are the usage service's with their lists (PanelUsage.tsx), as on the Competencies tab: nothing here counts.
 *
 * @module     local_dimensions/plans/CompetencyPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import PanelUsage from "../hubv2/PanelUsage";
import { fillCount, fillObject } from "../hubv2/strings";
import { offeredKinds } from "../hubv2/usage";
import { actionState, competencyItem } from "./commands";
import { HeadButtons } from "./TemplatePanel";
const IfLeaves = /* @__PURE__ */ __name(({ labels, active, complete, putback }) => {
  const plans = [
    active > 0 ? fillCount(labels, "hubplans_ifleaves_active", active) : "",
    complete > 0 ? fillCount(labels, "hubplans_ifleaves_done", complete) : ""
  ].filter((line) => line !== "");
  return plans.length === 0 ? null : /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "if-leaves", children: [
    /* @__PURE__ */ jsxDEV("h4", { className: "local-dimensions-hubv2-sectitle", children: labels.hubplans_ifleaves }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 51,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-plans-effect", children: plans.join(" ") }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 52,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubplans_ifleaves_ratings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 53,
      columnNumber: 13
    }),
    putback ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubplans_remove_forgood }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 54,
      columnNumber: 31
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
    lineNumber: 50,
    columnNumber: 9
  });
}, "IfLeaves");
const CompetencyPanel = /* @__PURE__ */ __name((props) => {
  const { labels, detail, at, usage, list, asrows, astable, nameRef, onClose, actions } = props;
  const { competencies, counts } = detail;
  const { id, shortname, idnumber, frameworkname, path, canputback } = competencies[at];
  const place = [frameworkname, path].filter((part) => part !== "");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    onClose ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-back", children: /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm", "data-action": "about-template", onClick: actions.about, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 75,
        columnNumber: 25
      }),
      /* @__PURE__ */ jsxDEV("span", { children: labels.hubplans_about }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 76,
        columnNumber: 25
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 74,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 73,
      columnNumber: 17
    }) : null,
    /* @__PURE__ */ jsxDEV("section", { className: offeredKinds(usage.access).length > 0 ? "local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined" : "local-dimensions-hubv2-sec local-dimensions-hubv2-head", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker", children: [
          fillObject(labels.hubplans_position, { at: String(at + 1), of: String(competencies.length) }),
          idnumber === "" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            " \xB7 ",
            /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
              labels["core:idnumber"],
              " "
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
              lineNumber: 87,
              columnNumber: 34
            }),
            /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
              lineNumber: 87,
              columnNumber: 101
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
            lineNumber: 87,
            columnNumber: 29
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
          lineNumber: 84,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV(HeadButtons, { ...props }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
          lineNumber: 90,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 83,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("h3", { ref: nameRef, tabIndex: -1, className: "local-dimensions-hubv2-name", children: shortname }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 92,
        columnNumber: 17
      }),
      place.length === 0 ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-place local-dimensions-plans-lives", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
          labels.hubv2_path,
          ": "
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
          lineNumber: 95,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("bdi", { children: place[0] }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
          lineNumber: 96,
          columnNumber: 25
        }),
        place.length > 1 ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          " \u203A ",
          /* @__PURE__ */ jsxDEV("bdi", { children: place[1] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
            lineNumber: 97,
            columnNumber: 50
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
          lineNumber: 97,
          columnNumber: 45
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 94,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 80,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      PanelUsage,
      {
        labels,
        state: usage,
        coursecount: null,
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
        fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
        lineNumber: 101,
        columnNumber: 13
      }
    ),
    actionState("remove", competencyItem(detail, id)) === "enabled" ? /* @__PURE__ */ jsxDEV(IfLeaves, { labels, active: counts.active, complete: counts.complete, putback: canputback }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
      lineNumber: 104,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/CompetencyPanel.tsx",
    lineNumber: 71,
    columnNumber: 9
  });
}, "CompetencyPanel");
var CompetencyPanel_default = CompetencyPanel;
export {
  CompetencyPanel_default as default
};
//# sourceMappingURL=CompetencyPanel.dev.js.map
