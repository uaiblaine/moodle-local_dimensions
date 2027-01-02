var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The window with the workspace's keys, and what the mouse does beside them (shortcuts.ts says which, and for whom).
 *
 * It changes nothing and asks nothing, so the page behind it stays as it is. Its body takes the focus too, since nothing in it
 * does and a keyboard would have no way to scroll it.
 *
 * @module     local_dimensions/hubv2/ShortcutsWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef } from "react";
import Dialog from "./Dialog";
import Keys from "./Keys";
import { GROUPS, chordWords, keyRows } from "./shortcuts";
import { fill } from "./strings";
const Row = /* @__PURE__ */ __name(({ labels, row, mac }) => /* @__PURE__ */ jsxDEV("tr", { role: "row", children: [
  /* @__PURE__ */ jsxDEV("th", { scope: "row", role: "rowheader", children: row.of ? fill(labels[row.words], labels[row.of]) : labels[row.words] }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
    lineNumber: 59,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("td", { role: "cell", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-keyways", children: row.chords.map((chord, index) => {
    const { caps, said } = chordWords(chord, mac, labels);
    return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-keyway", children: [
      index > 0 ? /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_keys_or }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
        lineNumber: 66,
        columnNumber: 42
      }) : null,
      /* @__PURE__ */ jsxDEV(Keys, { caps }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
        lineNumber: 67,
        columnNumber: 29
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: said }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
        lineNumber: 68,
        columnNumber: 29
      })
    ] }, said, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
      lineNumber: 65,
      columnNumber: 25
    });
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
    lineNumber: 61,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
    lineNumber: 60,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
  lineNumber: 58,
  columnNumber: 5
}), "Row");
const ownGroups = /* @__PURE__ */ __name((viewer) => {
  const rows = keyRows(viewer);
  return GROUPS.filter((group) => rows.some((row) => row.group === group)).map((group) => ({ id: group, words: `hubv2_keys_group_${group}`, rows: rows.filter((row) => row.group === group) }));
}, "ownGroups");
const ShortcutsWindow = /* @__PURE__ */ __name((props) => {
  const { labels, viewer, groups = ownGroups(viewer), where = "hubv2_keys_where", onClose, onLostFocus } = props;
  const heading = useRef(null);
  const id = useId();
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-keyswin",
      initialFocus: heading,
      returnTo: "opener",
      onClose,
      onLostFocus,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-head", children: [
          /* @__PURE__ */ jsxDEV(
            "h2",
            {
              id: `${id}-title`,
              ref: heading,
              tabIndex: -1,
              className: "local-dimensions-hubv2-dialog-title",
              "data-region": "title",
              children: labels.hubv2_keys
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 103,
              columnNumber: 17
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:closebuttontitle"],
              onClick: onClose,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
                lineNumber: 107,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 105,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
          lineNumber: 102,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-keysbody", role: "group", "aria-labelledby": `${id}-title`, tabIndex: 0, children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-keyscolumns", children: groups.map((group) => /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-keysgroup", children: [
            /* @__PURE__ */ jsxDEV("h3", { id: `${id}-${group.id}`, className: "local-dimensions-hubv2-keyshead", children: labels[group.words] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 114,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV("table", { className: "table-reboot", role: "table", "aria-labelledby": `${id}-${group.id}`, children: /* @__PURE__ */ jsxDEV("tbody", { role: "rowgroup", children: group.rows.map((row) => /* @__PURE__ */ jsxDEV(Row, { labels, row, mac: viewer.mac }, row.id, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 123,
              columnNumber: 41
            })) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 121,
              columnNumber: 33
            }) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
              lineNumber: 120,
              columnNumber: 29
            })
          ] }, group.id, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
            lineNumber: 113,
            columnNumber: 25
          })) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
            lineNumber: 111,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-keysnote", children: labels[where] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
            lineNumber: 130,
            columnNumber: 17
          }),
          viewer.mac ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-keysnote", children: labels.hubv2_keys_fn }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
            lineNumber: 131,
            columnNumber: 31
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
          lineNumber: 110,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ShortcutsWindow.tsx",
      lineNumber: 100,
      columnNumber: 9
    }
  );
}, "ShortcutsWindow");
var ShortcutsWindow_default = ShortcutsWindow;
export {
  ShortcutsWindow_default as default
};
//# sourceMappingURL=ShortcutsWindow.dev.js.map
