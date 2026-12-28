var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The structure in the workspace's bar: a button with its name, which opens the list of them, and beside it the menu of what
 * can be done to it, for whoever manages it.
 *
 * The name is cut where it has no room, and a pointer cannot tell: the tooltip always says it whole, with its ID number.
 *
 * @module     local_dimensions/hubv2/StructureButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { BAR_TIP } from "./barfit";
import { shortcutAction } from "./commands";
import { fill, fillCount } from "./strings";
const calledOf = /* @__PURE__ */ __name((labels, { shortname, visible, count }) => fill(labels.hubv2_fw_button, [
  shortname,
  ...visible ? [] : [labels.hubv2_fw_hidden.toLowerCase()],
  fillCount(labels, "hubv2_competencies", count)
].join(", ")), "calledOf");
const StructureButton = /* @__PURE__ */ __name((props) => {
  const { labels, structure, canmanage, linking, layer, pickerid, buttons, onPicker, onMenu, onEdit } = props;
  const { shortname, idnumber, visible, count } = structure;
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const command = shortcutAction(event, "map");
    if (!canmanage || linking || command !== "edit" && command !== "menu") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    (command === "edit" ? onEdit : onMenu)();
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-bar-structure", onKeyDown, children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttons.structure,
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-name`,
        "data-dim-tip": [
          [shortname, idnumber].filter(Boolean).join(" \xB7 "),
          ...visible ? [] : [labels.hubv2_fw_hiddentip]
        ].join("\n"),
        "aria-label": calledOf(labels, structure),
        "aria-haspopup": "dialog",
        "aria-expanded": layer === "structure",
        "aria-controls": layer === "structure" ? pickerid : void 0,
        onClick: onPicker,
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-title", children: shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
            lineNumber: 109,
            columnNumber: 17
          }),
          visible ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
              lineNumber: 112,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-hiddenword", children: labels.hubv2_fw_hidden }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
              lineNumber: 113,
              columnNumber: 25
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
            lineNumber: 111,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-count", children: count }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
            lineNumber: 116,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
            lineNumber: 117,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
        lineNumber: 96,
        columnNumber: 13
      }
    ),
    canmanage ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttons.menu,
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-more`,
        "data-dim-tip": labels.hubv2_moreactions,
        "aria-label": fill(labels.hubv2_actionsof, shortname),
        "aria-haspopup": "menu",
        "aria-expanded": layer === "menu",
        "aria-disabled": linking ? true : void 0,
        onClick: () => linking ? void 0 : onMenu(),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
          lineNumber: 131,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
        lineNumber: 120,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/StructureButton.tsx",
    lineNumber: 95,
    columnNumber: 9
  });
}, "StructureButton");
var StructureButton_default = StructureButton;
export {
  StructureButton_default as default
};
//# sourceMappingURL=StructureButton.dev.js.map
