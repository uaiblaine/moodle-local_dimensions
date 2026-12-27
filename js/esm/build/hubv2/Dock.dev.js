var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The bulk dock: the count of the competencies picked and the actions over them (the fleet Design System's data
 * report, "Bulk dock", D133 to D135).
 *
 * Drawn by the workspace after its panes while something is picked, and only for a manager (the registry's `bulk`
 * scope); sticky 12 px above the viewport's bottom while the panes scroll, never fixed. Its count comes first, in a
 * polite live region, saying how many picks sit in closed branches when some do, with the button that lists them in the panel,
 * always drawn, so that it never goes from under the focus; then the actions as core's buttons,
 * the main one the only solid fill, "Clear selection", and the destructive one last, outlined. It takes no focus
 * when it appears and follows the panes in the Tab order. An action needing more input opens a dialogue; the dock never
 * grows fields.
 *
 * Where the actions have no room on one line they are two, the main one and "More", whose menu has the others in the same order
 * (usedockfit.ts): four buttons one under the other would cover a phone's page. The workspace knows of that menu, as of the bar's:
 * it is one of its layers. It goes with its button, and the focus stays in the dock when the two forms change places.
 *
 * On a narrow workspace it is one line at the window's foot, in the peek's place: the count, the list's button, and one whose menu
 * has every action. While competencies are picked by pressing them it is there with none picked too, and says how, with the
 * button that ends that; the words change in the same live region.
 *
 * While an action is being written the others say that they do nothing, and keep the focus.
 *
 * @module     local_dimensions/hubv2/Dock
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { dockCount } from "./bulk";
import { useHeldFocus } from "./heldfocus";
import Menu from "./Menu";
import { useDockFit } from "./usedockfit";
import { useRoom } from "./useroom";
const CLEAR = "clear";
const buttonClass = /* @__PURE__ */ __name((view, index) => {
  if (view.spec.danger) {
    return "btn btn-outline-danger";
  }
  return index === 0 ? "btn btn-primary" : "btn btn-outline-secondary";
}, "buttonClass");
const Bar = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    count,
    hidden,
    actions,
    onRun,
    onClear,
    listed,
    panelid,
    onList,
    open,
    onOpen,
    more,
    rtl,
    mac,
    stacked = false,
    onRoom
  } = props;
  const box = useRef(null);
  const row = useRef(null);
  useRoom(box, onRoom);
  const unfit = useDockFit(row, !stacked);
  const none = count === 0;
  const folded = (stacked || unfit) && !none;
  const held = useHeldFocus(() => more.current ?? row.current?.querySelector("button"));
  const latest = useRef(onOpen);
  latest.current = onOpen;
  useEffect(() => {
    if (!folded) {
      return void 0;
    }
    return () => latest.current(false);
  }, [folded]);
  const plain = actions.filter((view) => !view.spec.danger);
  const danger = actions.filter((view) => view.spec.danger);
  const button = /* @__PURE__ */ __name((view, index) => /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: buttonClass(view, index),
      "aria-haspopup": "dialog",
      "aria-disabled": view.state === "disabled" ? true : void 0,
      onClick: (event) => {
        if (view.state !== "disabled") {
          event.currentTarget.focus();
          onRun(view.spec.id);
        }
      },
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${view.spec.icon} me-1`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
          lineNumber: 149,
          columnNumber: 13
        }),
        labels[view.spec.label]
      ]
    },
    view.spec.id,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
      lineNumber: 135,
      columnNumber: 9
    }
  ), "button");
  const item = /* @__PURE__ */ __name((view) => ({
    id: view.spec.id,
    label: labels[view.spec.label],
    icon: view.spec.icon,
    disabled: view.state === "disabled",
    danger: view.spec.danger,
    separator: view.spec.danger
  }), "item");
  const inmenu = stacked ? plain : plain.slice(1);
  const buttons = /* @__PURE__ */ __name(() => {
    if (none) {
      return /* @__PURE__ */ jsxDEV("button", { type: "button", "data-action": "end-picking", className: "btn btn-outline-secondary", onClick: onClear, children: labels.hubv2_several_done }, "done", false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
        lineNumber: 172,
        columnNumber: 17
      });
    }
    if (folded) {
      return /* @__PURE__ */ jsxDEV(Fragment, { children: [
        stacked ? null : plain.slice(0, 1).map(button),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            ref: more,
            type: "button",
            "aria-haspopup": "menu",
            "aria-expanded": open,
            className: stacked ? "btn btn-primary" : "btn btn-outline-secondary",
            onClick: () => onOpen(!open),
            children: [
              stacked ? labels["core:actions"] : labels.hubv2_bulk_others,
              /* @__PURE__ */ jsxDEV("i", { className: `fa ${stacked ? "fa-chevron-up" : "fa-chevron-down"} ms-1`, "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
                lineNumber: 185,
                columnNumber: 25
              })
            ]
          },
          "more",
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
            lineNumber: 182,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
        lineNumber: 179,
        columnNumber: 17
      });
    }
    return /* @__PURE__ */ jsxDEV(Fragment, { children: [
      plain.map(button),
      /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onClear, children: labels.hubv2_bulk_clear }, CLEAR, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
        lineNumber: 193,
        columnNumber: 17
      }),
      danger.map((view) => button(view, plain.length))
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
      lineNumber: 191,
      columnNumber: 13
    });
  }, "buttons");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "region",
      "aria-label": labels.hubv2_bulk_dock,
      className: stacked ? "local-dimensions-hubv2-dock local-dimensions-hubv2-dock--line" : "local-dimensions-hubv2-dock",
      "data-region": "bulk-dock",
      ...held,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-docksay", children: [
          /* @__PURE__ */ jsxDEV("span", { className: none ? "local-dimensions-hubv2-dockcount local-dimensions-hubv2-dockask" : "local-dimensions-hubv2-dockcount", "aria-live": "polite", children: none ? labels.hubv2_several_none : dockCount(labels, count, hidden) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
            lineNumber: 205,
            columnNumber: 17
          }),
          none ? null : /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn local-dimensions-tip",
              "data-action": "list-picks",
              "aria-label": labels.hubv2_bulk_list,
              "data-dim-tip": labels.hubv2_bulk_list,
              "aria-expanded": listed,
              "aria-controls": listed ? panelid : void 0,
              onClick: onList,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list-ul", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
                lineNumber: 213,
                columnNumber: 25
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
              lineNumber: 210,
              columnNumber: 21
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
          lineNumber: 204,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { ref: row, className: "local-dimensions-hubv2-dockactions", children: buttons() }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
          lineNumber: 217,
          columnNumber: 13
        }),
        folded && open && more.current ? /* @__PURE__ */ jsxDEV(
          Menu,
          {
            label: labels.hubv2_bulk_dock,
            items: [
              ...inmenu.map(item),
              { id: CLEAR, label: labels.hubv2_bulk_clear, icon: "fa-xmark" },
              ...danger.map(item)
            ],
            anchor: more.current,
            pane: null,
            rtl,
            mac,
            onRun: (id) => {
              onOpen(false);
              more.current?.focus();
              if (id === CLEAR) {
                onClear();
              } else {
                onRun(id);
              }
            },
            onClose: (outside) => {
              onOpen(false);
              if (!outside) {
                more.current?.focus();
              }
            }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
            lineNumber: 221,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
      lineNumber: 201,
      columnNumber: 9
    }
  );
}, "Bar");
const Dock = /* @__PURE__ */ __name((props) => props.actions.length === 0 && !props.mode ? null : /* @__PURE__ */ jsxDEV(Bar, { ...props }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Dock.tsx",
  lineNumber: 256,
  columnNumber: 99
}), "Dock");
var Dock_default = Dock;
export {
  Dock_default as default
};
//# sourceMappingURL=Dock.dev.js.map
