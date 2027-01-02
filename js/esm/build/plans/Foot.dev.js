var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The foot of a narrow page's template, and the sheet it opens: the panel has no side to stand at there.
 *
 * With nothing chosen it says what there is to read about the template; with a competency chosen it names it, and has its menu and,
 * for who may, the button that removes it: the next one is named then, so a second click of the same press removes nothing. It
 * is in the page's flow and sticks to the window's foot, as the other tab's peek does, in the same classes. The whole of it is the
 * button's that opens the sheet, but for the menu's. It is not live: the focus is on the row, which says itself.
 *
 * @module     local_dimensions/plans/Foot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { heldKey } from "../hubv2/gestures";
import PanelSheet from "../hubv2/PanelSheet";
import { fill, fillCount } from "../hubv2/strings";
import { useRoom } from "../hubv2/useroom";
import { useSheetDrag } from "../hubv2/usesheetdrag";
import { actionState, competencyItem, menuItems } from "./commands";
import { drawnDetail } from "./store";
const footLine = /* @__PURE__ */ __name((labels, { template: { duedate, duedatelong, past }, counts: { active } }) => {
  const late = active > 0 ? labels.hubplans_late : labels.hubplans_ended;
  return [
    fillCount(labels, "hubplans_active", active),
    duedate === 0 ? "" : fill(past ? late : labels.hubplans_until, duedatelong)
  ].filter((part) => part !== "").join(" \xB7 ");
}, "footLine");
const Drawn = /* @__PURE__ */ __name(({ labels, state, detail, menuopen, openRef, onOpen, onMenu, onRemove, onRoom }) => {
  const box = useRef(null);
  useRoom(box, onRoom);
  const drag = useSheetDrag({
    from: "peek",
    /**
     * Nothing goes up with the finger.
     *
     * @returns {null} Nothing.
     */
    follows: /* @__PURE__ */ __name(() => null, "follows"),
    onEnd: onOpen
  });
  const competency = detail.competencies.find(({ id }) => id === state.competency);
  const name = (competency ?? detail.template).shortname;
  const item = competency ? competencyItem(detail, competency.id) : null;
  const removal = item && actionState("remove", item) === "enabled" ? menuItems(labels, item).find(({ id }) => id === "remove") : null;
  return /* @__PURE__ */ jsxDEV(
    "aside",
    {
      ref: box,
      "data-region": "peek",
      "aria-label": name,
      className: "local-dimensions-hubv2-peek local-dimensions-plans-foot",
      ...drag,
      children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-grip", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
          lineNumber: 98,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-peek-words", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-peek-name", children: competency ? name : labels.hubplans_about }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 100,
            columnNumber: 17
          }),
          competency?.idnumber === "" ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-peek-line", children: competency ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
              labels["core:idnumber"],
              " "
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
              lineNumber: 104,
              columnNumber: 31
            }),
            /* @__PURE__ */ jsxDEV("bdi", { children: competency.idnumber }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
              lineNumber: 104,
              columnNumber: 98
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 104,
            columnNumber: 29
          }) : footLine(labels, detail) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 102,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
          lineNumber: 99,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            ref: openRef,
            type: "button",
            "data-action": "see-details",
            "aria-haspopup": "dialog",
            className: "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open",
            "aria-label": fill(labels.hubv2_sheet_open, name),
            onClick: onOpen,
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-up", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
              lineNumber: 112,
              columnNumber: 17
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 109,
            columnNumber: 13
          }
        ),
        competency && removal ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            "data-action": "remove-competency",
            className: "local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu",
            "aria-label": removal.label,
            onKeyDown: heldKey,
            onClick: (event) => {
              if (event.detail < 2) {
                onRemove(competency.id);
              }
            },
            children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${removal.icon}`, "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
              lineNumber: 122,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 115,
            columnNumber: 17
          }
        ) : null,
        competency ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            "data-action": "competency-menu",
            "aria-haspopup": "menu",
            "aria-expanded": menuopen,
            className: "local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu",
            "aria-label": fill(labels.hubv2_actionsof, name),
            onClick: (event) => onMenu({ kind: "competency", id: competency.id, anchor: event.currentTarget }),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
              lineNumber: 130,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
            lineNumber: 126,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
      lineNumber: 96,
      columnNumber: 9
    }
  );
}, "Drawn");
const Foot = /* @__PURE__ */ __name((props) => {
  const drawn = drawnDetail(props.state);
  return drawn && !drawn.waiting ? /* @__PURE__ */ jsxDEV(Drawn, { ...props, detail: drawn.detail }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
    lineNumber: 145,
    columnNumber: 38
  }) : null;
}, "Foot");
const PlanSheet = /* @__PURE__ */ __name(({ labels, state, nameRef, onClose, onReturn, children }) => {
  const box = useRef(null);
  const detail = drawnDetail(state)?.detail;
  const described = detail?.competencies.find(({ id }) => id === state.competency) ?? detail?.template;
  return /* @__PURE__ */ jsxDEV(
    PanelSheet,
    {
      label: described?.shortname ?? labels.hubplans_about,
      sheet: { first: nameRef, back: onReturn, box },
      onClose,
      children
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Foot.tsx",
      lineNumber: 172,
      columnNumber: 9
    }
  );
}, "PlanSheet");
var Foot_default = Foot;
export {
  PlanSheet,
  Foot_default as default,
  footLine
};
//# sourceMappingURL=Foot.dev.js.map
