var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The peek at the foot of a narrow workspace: what is selected, in three lines, and the way to its details, which are a sheet there
 * (PanelSheet.tsx).
 *
 * It is in the page's flow and sticks to the window's foot, as the bulk dock does, whose place it is while nothing is picked. The
 * whole of it is one button's. It is not live: the focus is on the row or the card, which says itself.
 *
 * While there is something to go back to, the way back has the third line's place. And while the new parent of a competency is
 * picked it has another form: the sentence that says so with the move's buttons, as tall as they need, since the way out of a move
 * is never behind a press. Their words are short, and part of their whole names. In a low window the second one is in the view
 * options (viewmenu.ts).
 *
 * @module     local_dimensions/hubv2/Peek
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useRef } from "react";
import { iconClass } from "./commands";
import { fill } from "./strings";
import { Floor } from "./UsageWindow";
import { useRoom } from "./useroom";
import { useSheetDrag } from "./usesheetdrag";
const Line = /* @__PURE__ */ __name(({ labels, line }) => "words" in line ? line.words : /* @__PURE__ */ jsxDEV(Fragment, { children: [
  line.counts.map(({ kind, before, total, partial, after }, index) => /* @__PURE__ */ jsxDEV(Fragment2, { children: [
    index > 0 ? " \xB7 " : "",
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-peek-count", "aria-busy": total === null ? true : void 0, children: [
      before,
      total === null ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-count" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 81,
        columnNumber: 29
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 80,
        columnNumber: 25
      }) : /* @__PURE__ */ jsxDEV(Floor, { labels, total, partial }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 83,
        columnNumber: 25
      }),
      after
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
      lineNumber: 77,
      columnNumber: 17
    })
  ] }, kind, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
    lineNumber: 75,
    columnNumber: 13
  })),
  line.unread ? `${line.counts.length > 0 ? " \xB7 " : ""}${labels.hubv2_peek_unread}` : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
  lineNumber: 73,
  columnNumber: 5
}), "Line");
const Move = /* @__PURE__ */ __name(({ labels, move }) => {
  const words = { movecancel: labels["core:cancel"], moveroot: labels.hubv2_peek_root };
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-peek-ask", children: fill(labels.hubv2_peek_move, move.name) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
      lineNumber: 102,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-peek-ways", children: [...move.actions].reverse().map(({ spec }) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        "data-way": spec.id,
        "aria-label": labels[spec.label],
        className: "btn btn-outline-secondary",
        onClick: () => move.run(spec.id),
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: `${iconClass(spec)} me-1`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
            lineNumber: 107,
            columnNumber: 25
          }),
          words[spec.id] ?? labels[spec.label]
        ]
      },
      spec.id,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 105,
        columnNumber: 21
      }
    )) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
      lineNumber: 103,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
    lineNumber: 101,
    columnNumber: 9
  });
}, "Move");
const Peek = /* @__PURE__ */ __name((props) => {
  const { labels, kind, idnumber, name, line, back, move, onOpen, buttonRef, onRoom } = props;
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
  if (move) {
    return /* @__PURE__ */ jsxDEV(
      "aside",
      {
        ref: box,
        "data-region": "peek",
        "aria-label": name,
        className: "local-dimensions-hubv2-peek local-dimensions-hubv2-peek--mode",
        children: /* @__PURE__ */ jsxDEV(Move, { labels, move }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
          lineNumber: 139,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 137,
        columnNumber: 13
      }
    );
  }
  return /* @__PURE__ */ jsxDEV("aside", { ref: box, "data-region": "peek", "aria-label": name, className: "local-dimensions-hubv2-peek", ...drag, children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-grip", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
      lineNumber: 145,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-peek-words", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker local-dimensions-hubv2-peek-kind", children: [
        /* @__PURE__ */ jsxDEV("span", { children: idnumber ? `${kind} \xB7 ` : kind }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
          lineNumber: 148,
          columnNumber: 21
        }),
        idnumber ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
            labels["core:idnumber"],
            " "
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
            lineNumber: 150,
            columnNumber: 27
          }),
          /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
            lineNumber: 150,
            columnNumber: 94
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
          lineNumber: 150,
          columnNumber: 25
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 147,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-peek-name", children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 153,
        columnNumber: 17
      }),
      back ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-link btn-sm local-dimensions-hubv2-peek-back",
          "data-action": "back-to-list",
          onClick: back.onBack,
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-left local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
              lineNumber: 157,
              columnNumber: 25
            }),
            /* @__PURE__ */ jsxDEV("span", { children: back.words }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
              lineNumber: 158,
              columnNumber: 25
            }),
            back.count === void 0 ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
              " ",
              /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: back.count }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
                lineNumber: 160,
                columnNumber: 38
              })
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
              lineNumber: 160,
              columnNumber: 31
            })
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
          lineNumber: 155,
          columnNumber: 21
        }
      ) : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-peek-line", children: /* @__PURE__ */ jsxDEV(Line, { labels, line }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 162,
        columnNumber: 69
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 162,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
      lineNumber: 146,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttonRef,
        type: "button",
        "data-action": "see-details",
        "aria-haspopup": "dialog",
        className: "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open",
        "aria-label": fill(labels.hubv2_sheet_open, name),
        onClick: onOpen,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-up", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
          lineNumber: 167,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
        lineNumber: 164,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Peek.tsx",
    lineNumber: 144,
    columnNumber: 9
  });
}, "Peek");
var Peek_default = Peek;
export {
  Peek_default as default
};
//# sourceMappingURL=Peek.dev.js.map
