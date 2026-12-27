var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The command palette: one field driving one list, in a dialogue (Ctrl+K, Cmd+K on a Mac, or the
 * workspace's "Commands" button).
 *
 * The ARIA combobox pattern as the filter line's search draws it (amd/src/filter_line.js): the field is
 * the combobox and keeps the focus, the list is a listbox of labelled groups, the active option is named
 * by aria-activedescendant and marked aria-selected, a press on an option keeps the focus in the field.
 * Up and Down move (and wrap), Enter runs, Escape closes (Dialog.tsx). The groups and their filtering are
 * paletteitems.ts; the "Go to" hits come from the tree's search service with its debounce and minimum length,
 * as the workspace's own search asks it.
 *
 * @module     local_dimensions/hubv2/Palette
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useMemo, useRef, useState } from "react";
import { ariaShortcut, iconClass, shortcutCaps } from "./commands";
import Dialog from "./Dialog";
import Keys from "./Keys";
import { flatEntries, paletteGroups, stepEntry } from "./paletteitems";
import { fillCount } from "./strings";
import { useSearch } from "./usesearch";
const Palette = /* @__PURE__ */ __name((props) => {
  const { labels, mac, frameworkid, actionstitle, actions, commands, onRun, onClose, onLostFocus } = props;
  const [query, setQuery] = useState("");
  const { status, found: hits, again } = useSearch(frameworkid, query);
  const [active, setActive] = useState(0);
  const field = useRef(null);
  const id = useId();
  const titleid = `${id}-title`;
  const listid = `${id}-list`;
  const gotos = useMemo(() => hits ? hits.items.map((item) => ({
    id: `goto-${item.id}`,
    label: item.shortname,
    icon: "fa-location-arrow",
    hint: [item.path, item.idnumber].filter((part) => part !== "").join(" \xB7 ")
  })) : [], [hits]);
  const groups = useMemo(() => paletteGroups({
    actions,
    commands,
    gotos,
    titles: { actions: actionstitle, hits: labels.hubv2_palette_goto, commands: labels.hubv2_palette_commands }
  }, query), [actions, commands, gotos, actionstitle, labels, query]);
  const entries = flatEntries(groups);
  const current = entries.length === 0 ? -1 : Math.min(active, entries.length - 1);
  const run = /* @__PURE__ */ __name((entry) => {
    const hit = entry.id.startsWith("goto-") ? hits?.items.find((item) => `goto-${item.id}` === entry.id) ?? null : null;
    onRun(entry.id, hit);
  }, "run");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive(stepEntry(entries.length, current, event.key === "ArrowDown"));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (current >= 0) {
        run(entries[current]);
      }
    }
  }, "onKeyDown");
  const optionId = /* @__PURE__ */ __name((index2) => `${id}-option-${index2}`, "optionId");
  const said = /* @__PURE__ */ __name(() => {
    if (status === "failed") {
      return labels.hubv2_search_failed;
    }
    return hits !== null && status === "found" ? fillCount(labels, "hubv2_searchresults", hits.total) : "";
  }, "said");
  let index = -1;
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: titleid,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-palette",
      initialFocus: field,
      returnTo: "opener",
      onClose,
      onLostFocus,
      children: [
        /* @__PURE__ */ jsxDEV("h2", { id: titleid, className: "visually-hidden", "data-region": "title", children: labels.hubv2_commands }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 144,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-palette-field", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 146,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              ref: field,
              type: "text",
              className: "local-dimensions-hubv2-palette-input",
              role: "combobox ",
              "aria-label": labels.hubv2_palette_field,
              placeholder: labels.hubv2_palette_field,
              "aria-autocomplete": "list",
              "aria-expanded": entries.length > 0,
              "aria-controls": listid,
              "aria-activedescendant": current >= 0 ? optionId(current) : void 0,
              autoComplete: "off",
              value: query,
              onChange: (event) => {
                setQuery(event.target.value);
                setActive(0);
              },
              onKeyDown
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
              lineNumber: 147,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 145,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          "div",
          {
            id: listid,
            className: "local-dimensions-hubv2-palette-list",
            role: "listbox",
            "aria-label": labels.hubv2_commands,
            onMouseDown: (event) => event.preventDefault(),
            children: groups.map((group) => /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-labelledby": `${id}-${group.key}`, children: [
              /* @__PURE__ */ jsxDEV("div", { id: `${id}-${group.key}`, className: "local-dimensions-hubv2-palette-head", role: "presentation", children: group.title }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                lineNumber: 179,
                columnNumber: 25
              }),
              group.entries.map((entry) => {
                index++;
                const at = index;
                const classes = at === current ? "local-dimensions-hubv2-palette-option local-dimensions-hubv2-palette-option--active" : "local-dimensions-hubv2-palette-option";
                return /* @__PURE__ */ jsxDEV(
                  "div",
                  {
                    id: optionId(at),
                    className: classes,
                    role: "option",
                    "aria-selected": at === current,
                    "aria-keyshortcuts": entry.shortcut ? ariaShortcut(entry.shortcut, mac) : void 0,
                    onClick: () => run(entry),
                    children: [
                      /* @__PURE__ */ jsxDEV("i", { className: `${iconClass(entry)} local-dimensions-hubv2-menu-icon`, "aria-hidden": "true" }, void 0, false, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                        lineNumber: 198,
                        columnNumber: 37
                      }),
                      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-menu-label", children: entry.label }, void 0, false, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                        lineNumber: 199,
                        columnNumber: 37
                      }),
                      entry.hint ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-palette-hint", children: entry.hint }, void 0, false, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                        lineNumber: 200,
                        columnNumber: 51
                      }) : null,
                      entry.shortcut ? /* @__PURE__ */ jsxDEV(Keys, { caps: shortcutCaps(entry.shortcut, mac) }, void 0, false, {
                        fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                        lineNumber: 201,
                        columnNumber: 55
                      }) : null
                    ]
                  },
                  entry.id,
                  true,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
                    lineNumber: 189,
                    columnNumber: 33
                  }
                );
              })
            ] }, group.key, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
              lineNumber: 178,
              columnNumber: 21
            }))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 170,
            columnNumber: 13
          }
        ),
        status === "failed" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-palette-none", children: [
          labels.hubv2_search_failed,
          " ",
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0 align-baseline", onClick: () => {
            field.current?.focus();
            again();
          }, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 211,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 209,
          columnNumber: 17
        }) : null,
        entries.length === 0 && status !== "failed" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-palette-none", children: status === "waiting" ? labels.hubv2_search_waiting : labels.hubv2_palette_none }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 218,
          columnNumber: 17
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said() }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 222,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-palette-foot", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV(Keys, { caps: ["\u2191", "\u2193"] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
              lineNumber: 224,
              columnNumber: 23
            }),
            labels.hubv2_palette_keys_move
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 224,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV(Keys, { caps: ["Enter"] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
              lineNumber: 225,
              columnNumber: 23
            }),
            labels.hubv2_palette_keys_run
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 225,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV(Keys, { caps: ["Esc"] }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
              lineNumber: 226,
              columnNumber: 23
            }),
            labels.hubv2_palette_keys_close
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
            lineNumber: 226,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
          lineNumber: 223,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Palette.tsx",
      lineNumber: 142,
      columnNumber: 9
    }
  );
}, "Palette");
var Palette_default = Palette;
export {
  Palette_default as default
};
//# sourceMappingURL=Palette.dev.js.map
