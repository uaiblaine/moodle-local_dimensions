var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What is written on the map of what it does not show, and why (boardnote.ts).
 *
 * All of it where there is room. On a narrow or a low map it gives way once the current item's toolbar stands beside it: it folds
 * to its few words, a button that unfolds it, and is called by all of it, folded or not. While the board is read it says so, which
 * a screen reader hears from the workspace.
 *
 * @module     local_dimensions/hubv2/MapNote
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useState } from "react";
const MapNote = /* @__PURE__ */ __name(({ note, gives, scant = false }) => {
  const [opened, setOpened] = useState(false);
  if (!gives && !scant || note.brief === "") {
    return /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-mapnote", "data-region": "map-note", "aria-hidden": note.waits ? true : void 0, children: [
      note.text,
      note.again ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        " ",
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm p-0", onClick: note.again.run, children: note.again.words }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
          lineNumber: 47,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
        lineNumber: 45,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
      lineNumber: 42,
      columnNumber: 13
    });
  }
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      "data-region": "map-note",
      "aria-label": note.text,
      title: scant && !opened ? note.text : void 0,
      "aria-expanded": opened,
      className: "local-dimensions-hubv2-mapnote local-dimensions-hubv2-mapnote--folds",
      onClick: () => setOpened(!opened),
      children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-mapnote-words", children: [
        scant && !opened ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
          lineNumber: 60,
          columnNumber: 37
        }) : null,
        opened ? note.text : !scant && note.brief,
        " ",
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${opened ? "fa-chevron-down" : "fa-chevron-up"}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
          lineNumber: 62,
          columnNumber: 17
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
        lineNumber: 59,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapNote.tsx",
      lineNumber: 56,
      columnNumber: 9
    }
  );
}, "MapNote");
var MapNote_default = MapNote;
export {
  MapNote_default as default
};
//# sourceMappingURL=MapNote.dev.js.map
