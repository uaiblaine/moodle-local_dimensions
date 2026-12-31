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
const Toolbar = /* @__PURE__ */ __name((props) => {
  const { labels, name, tools, row, tipbelow, menuopen, rtl, onPress, opens = null, menu = true } = props;
  const tip = `local-dimensions-hubv2-iconbtn local-dimensions-tip${tipbelow ? " local-dimensions-tip-bottom" : ""}`;
  const button = /* @__PURE__ */ __name((view) => {
    const { id, icon, label } = view.spec;
    const disabled = view.state === "disabled";
    const glyph = /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
      lineNumber: 116,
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
              lineNumber: 122,
              columnNumber: 28
            })
          ]
        },
        `${id}-primary`,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
          lineNumber: 120,
          columnNumber: 17
        }
      );
    }
    return /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: tip,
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
        lineNumber: 127,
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
          lineNumber: 147,
          columnNumber: 41
        }) : null,
        opens ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: `${tip} local-dimensions-hubv2-tool-opens`,
            tabIndex: -1,
            "aria-label": opens.label,
            "aria-expanded": opens.expanded,
            "data-dim-tip": opens.label,
            onClick: opens.run,
            children: [
              opens.count === null ? null : /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: opens.count }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
                lineNumber: 151,
                columnNumber: 52
              }),
              /* @__PURE__ */ jsxDEV("i", { className: `fa ${opens.icon}`, "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
                lineNumber: 152,
                columnNumber: 21
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
            lineNumber: 149,
            columnNumber: 17
          }
        ) : null,
        menu ? /* @__PURE__ */ jsxDEV(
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
              lineNumber: 159,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
            lineNumber: 156,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Toolbar.tsx",
      lineNumber: 136,
      columnNumber: 9
    }
  );
}, "Toolbar");
export {
  Toolbar
};
//# sourceMappingURL=Toolbar.dev.js.map
