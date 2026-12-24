var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The toolbar an item carries: a card's above it, a row's at its end (itemtools.ts decides what it holds).
 *
 * For the pointer only: every button is out of the Tab order and its action is in the item's menu (Shift+F10), which
 * "More" opens. A press on it never reaches the item around it, so it neither selects the item nor counts as a
 * double click on it, and it never takes the focus: the workspace gives that to the item, which is still there when
 * the menu or the dialogue closes, as the button may not be.
 *
 * @module     local_dimensions/hubv2/Toolbar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fill } from "./strings";
const keep = /* @__PURE__ */ __name((event) => event.stopPropagation(), "keep");
const keepFocus = /* @__PURE__ */ __name((event) => {
  event.preventDefault();
  event.stopPropagation();
}, "keepFocus");
const keepKeys = /* @__PURE__ */ __name((event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.stopPropagation();
  }
}, "keepKeys");
const narrowClass = /* @__PURE__ */ __name((id, index) => {
  if (id === "addchild") {
    return " local-dimensions-hubv2-tool-second";
  }
  return index > 1 ? " local-dimensions-hubv2-tool-extra" : "";
}, "narrowClass");
const Toolbar = /* @__PURE__ */ __name(({ labels, name, tools, row, tipbelow, menuopen, rtl, onPress }) => {
  const tip = `local-dimensions-hubv2-iconbtn local-dimensions-tip${tipbelow ? " local-dimensions-tip-bottom" : ""}`;
  const button = /* @__PURE__ */ __name((view, index) => {
    const { id, icon, label } = view.spec;
    const disabled = view.state === "disabled";
    const glyph = /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
      lineNumber: 117,
      columnNumber: 23
    });
    if (id === tools.primary) {
      return /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: "btn btn-primary local-dimensions-hubv2-tool-primary",
          onClick: (event) => onPress(id, event),
          children: [
            glyph,
            /* @__PURE__ */ jsxDEV("span", { children: labels[label] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
              lineNumber: 123,
              columnNumber: 28
            })
          ]
        },
        `${id}-primary`,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
          lineNumber: 121,
          columnNumber: 17
        }
      );
    }
    return /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `${tip}${narrowClass(id, index)}`,
        tabIndex: -1,
        "aria-label": labels[label],
        "aria-disabled": disabled ? true : void 0,
        "data-dim-tip": disabled && id === "rule" ? labels.central_rule_nochildren : labels[label],
        onClick: (event) => onPress(id, event),
        children: glyph
      },
      id,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
        lineNumber: 128,
        columnNumber: 13
      }
    );
  }, "button");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: row ? "local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row" : "local-dimensions-hubv2-tools",
      role: "toolbar",
      "aria-label": fill(labels.hubv2_actionsof, name),
      dir: rtl ? "rtl" : void 0,
      onMouseDown: keepFocus,
      onClick: keep,
      onDoubleClick: keep,
      onKeyDown: keepKeys,
      children: [
        tools.actions.map(button),
        tools.actions.length > 2 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-tool-sep", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
          lineNumber: 148,
          columnNumber: 41
        }) : null,
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: tip,
            tabIndex: -1,
            "aria-label": fill(labels.hubv2_actionsof, name),
            "data-dim-tip": labels.hubv2_moreactions,
            "aria-haspopup": "menu",
            "aria-expanded": menuopen,
            onClick: (event) => onPress("menu", event),
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
              lineNumber: 152,
              columnNumber: 17
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
            lineNumber: 149,
            columnNumber: 13
          }
        )
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
      lineNumber: 137,
      columnNumber: 9
    }
  );
}, "Toolbar");
export {
  Toolbar
};
//# sourceMappingURL=Toolbar.dev.js.map
