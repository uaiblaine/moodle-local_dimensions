var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The panel of the Learning plans tab, at the workspace's side or in a narrow page's sheet: the template that is drawn in the
 * middle, or the competency chosen there. And the rail that is left of it once it is hidden.
 *
 * It describes and holds no action on what it describes: the row, the title and their menus act.
 *
 * What is unfolded, and which list of uses is open, are the workspace's and stay from one template to the next: comparing them is
 * what for.
 *
 * @module     local_dimensions/plans/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import CompetencyPanel from "./CompetencyPanel";
import { drawnDetail } from "./store";
import TemplatePanel, { HeadButtons } from "./TemplatePanel";
import { useLost } from "./Work";
const PANEL_ID = "local-dimensions-plans-panel";
const Rail = /* @__PURE__ */ __name(({ labels, buttonRef, onShow }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-rail", children: /* @__PURE__ */ jsxDEV(
  "button",
  {
    ref: buttonRef,
    type: "button",
    "data-action": "show-panel",
    className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
    "aria-label": labels.hubv2_panel_show,
    "data-dim-tip": labels.hubv2_panel_show,
    onClick: onShow,
    children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
      lineNumber: 92,
      columnNumber: 13
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
    lineNumber: 89,
    columnNumber: 9
  }
) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
  lineNumber: 88,
  columnNumber: 5
}), "Rail");
const Nobody = /* @__PURE__ */ __name((props) => {
  const { labels, state, nameRef } = props;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined", children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
      /* @__PURE__ */ jsxDEV("h3", { ref: nameRef, tabIndex: -1, className: "local-dimensions-hubv2-kicker local-dimensions-plans-kicker", children: labels.hubplans_about }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
        lineNumber: 109,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV(HeadButtons, { ...props }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
        lineNumber: 112,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
      lineNumber: 108,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
      lineNumber: 107,
      columnNumber: 13
    }),
    state.detail.status === "reading" || state.list.status === "reading" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-panelsk local-dimensions-sk", "aria-hidden": "true", "aria-busy": "true", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
        lineNumber: 117,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
        lineNumber: 118,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
        lineNumber: 119,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
      lineNumber: 116,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
    lineNumber: 106,
    columnNumber: 9
  });
}, "Nobody");
const Panel = /* @__PURE__ */ __name((props) => {
  const { labels, state } = props;
  const drawn = drawnDetail(state);
  const lost = useLost(state);
  const detail = drawn && !(drawn.waiting && lost) ? drawn.detail : null;
  const at = detail?.competencies.findIndex(({ id }) => id === state.competency) ?? -1;
  return /* @__PURE__ */ jsxDEV(
    "aside",
    {
      id: PANEL_ID,
      className: "local-dimensions-hubv2-panel",
      "data-region": "panel",
      "aria-label": detail?.competencies[at]?.shortname ?? detail?.template.shortname ?? labels.hubplans_about,
      children: [
        detail && at >= 0 ? /* @__PURE__ */ jsxDEV(CompetencyPanel, { ...props, detail, at }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
          lineNumber: 142,
          columnNumber: 34
        }) : null,
        detail && at < 0 ? /* @__PURE__ */ jsxDEV(TemplatePanel, { ...props, detail, usable: !drawn?.waiting }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
          lineNumber: 143,
          columnNumber: 33
        }) : null,
        detail ? null : /* @__PURE__ */ jsxDEV(Nobody, { ...props }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
          lineNumber: 144,
          columnNumber: 30
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Panel.tsx",
      lineNumber: 140,
      columnNumber: 9
    }
  );
}, "Panel");
var Panel_default = Panel;
export {
  PANEL_ID,
  Rail,
  Panel_default as default
};
//# sourceMappingURL=Panel.dev.js.map
