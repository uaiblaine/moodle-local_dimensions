var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The canvas's node cards.
 *
 * A competency's card is its name, in two lines at most, one line under it (cardline.ts) and, on a parent, the button that
 * opens its children. The band at its start is the colour somebody chose for it, and is not there without one.
 *
 * A lens's mark (lenses.ts) adds a class to a card (a stepped ground with its own ink, a dashed edge, a quieter
 * card) and gives it the line under the name; while the checker is open a card with findings carries a warning mark
 * and their count at that line's end; while a dialogue confirms a change, the cards it touches carry the impact
 * mark. Each is said in the node's name (graph.ts), never by the drawing alone.
 *
 * React Flow wraps each card in an element (role group, named by graph.ts) that the workspace's
 * keyboard (keynav.ts) moves the focus between; the card holds the one control a node has of its
 * own, the button that opens or closes its children, for the pointer only: tabindex -1 keeps the map
 * one Tab stop, Right and Left do its work from the keyboard, and it stops its click from also
 * selecting the node. The "load more" card's button is the same. The card's toolbar (Toolbar.tsx) is drawn by
 * React Flow outside the zoomed layer, so it keeps its size at any zoom; it is still the card's child for React, so
 * the pointer going from the card to it never leaves the card.
 *
 * For a manager each competency card carries the bulk dock's box (a real check box named "Select <name>", out of the
 * Tab order: Space on the node toggles it, as Ctrl+click and Cmd+click on the card do); the stylesheet shows it on
 * hover, on focus and while anything is picked. A picked card says so in its name (graph.ts), and has an edge of its own and no
 * ground: that is a lens's. One whose closed branch holds picks has its box half filled.
 *
 * In a language written right to left the tree grows leftwards: a card's parent edge arrives on its
 * right and its children's leave from its left, and the chevrons point the other way. React Flow's
 * own layer stays left to right (its coordinates need it); each card takes the page's direction back.
 *
 * @module     local_dimensions/hubv2/Nodes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { createContext, useContext, useState } from "react";
import { Handle, NodeToolbar, Position } from "../../vendor/xyflow/xyflow.js";
import { MARK_ICONS, cardLine } from "./cardline";
import { cardCount } from "./graph";
import { isHexColour } from "./html";
import { fill, fillCount } from "./strings";
import { Toolbar } from "./Toolbar";
import { halfFilled } from "./Outline";
import { ROOT } from "./tree";
const CanvasContext = createContext(null);
const useCanvas = /* @__PURE__ */ __name(() => {
  const actions = useContext(CanvasContext);
  if (!actions) {
    throw new Error("local_dimensions/hubv2: a node rendered outside the canvas");
  }
  return actions;
}, "useCanvas");
const keepKeys = /* @__PURE__ */ __name((event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.stopPropagation();
  }
}, "keepKeys");
const HANDLE = "local-dimensions-hubv2-handle";
const IMPACT = "local-dimensions-hubv2-impact";
const FindingMark = /* @__PURE__ */ __name(({ count }) => count > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-findmark", "aria-hidden": "true", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 128,
    columnNumber: 9
  }),
  count
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 127,
  columnNumber: 5
}) : null, "FindingMark");
const ImpactMark = /* @__PURE__ */ __name(({ on }) => on ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-impactmark", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-bolt" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 139,
  columnNumber: 76
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 139,
  columnNumber: 5
}) : null, "ImpactMark");
const Handles = /* @__PURE__ */ __name(({ source = true, target = true }) => {
  const { rtl } = useCanvas();
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    target ? /* @__PURE__ */ jsxDEV(Handle, { type: "target", position: rtl ? Position.Right : Position.Left, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 154,
      columnNumber: 17
    }) : null,
    source ? /* @__PURE__ */ jsxDEV(Handle, { type: "source", position: rtl ? Position.Left : Position.Right, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 157,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 152,
    columnNumber: 9
  });
}, "Handles");
const chevron = /* @__PURE__ */ __name((expanded, rtl) => expanded !== rtl ? "fa-chevron-left" : "fa-chevron-right", "chevron");
const TOOLBAR_OVERLAP = 4;
const TOOLBAR_LAYER = { zIndex: 5 };
const useHover = /* @__PURE__ */ __name((id) => {
  const { hover } = useCanvas();
  const [hovered, setHovered] = useState(false);
  const turn = /* @__PURE__ */ __name((on) => {
    setHovered(on);
    hover(id, on);
  }, "turn");
  return { hovered, turn };
}, "useHover");
const CardTools = /* @__PURE__ */ __name(({ id, name, hovered }) => {
  const { labels, rtl, toolsFor, menuOpen, press } = useCanvas();
  const tools = toolsFor(id, hovered);
  return tools ? /* @__PURE__ */ jsxDEV(
    NodeToolbar,
    {
      isVisible: true,
      position: Position.Top,
      align: rtl ? "end" : "start",
      offset: -TOOLBAR_OVERLAP,
      className: id === ROOT ? "local-dimensions-hubv2-cardtools local-dimensions-hubv2-cardtools-root nodrag nopan" : "local-dimensions-hubv2-cardtools nodrag nopan",
      style: TOOLBAR_LAYER,
      children: /* @__PURE__ */ jsxDEV(
        Toolbar,
        {
          labels,
          name,
          tools,
          row: false,
          menuopen: menuOpen === id,
          rtl,
          onPress: (action, event) => press(id, action, event)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 217,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 214,
      columnNumber: 9
    }
  ) : null;
}, "CardTools");
const FrameworkNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl } = useCanvas();
  const { hovered, turn } = useHover(ROOT);
  const { framework, count, findings, impact } = data;
  const classes = ["local-dimensions-hubv2-card", "local-dimensions-hubv2-card-framework"];
  if (selected) {
    classes.push("local-dimensions-hubv2-selected");
  }
  if (impact) {
    classes.push(IMPACT);
  }
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: classes.join(" "),
      dir: rtl ? "rtl" : void 0,
      onMouseEnter: () => turn(true),
      onMouseLeave: () => turn(false),
      children: [
        /* @__PURE__ */ jsxDEV(CardTools, { id: ROOT, name: framework.shortname, hovered }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 243,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 244,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-cardband local-dimensions-hubv2-cardband-framework", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 245,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: framework.shortname, children: framework.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 247,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", children: fillCount(labels, "hubv2_competencies", count) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 249,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV(FindingMark, { count: findings }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 250,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 248,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 246,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(Handles, { target: false }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 253,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 241,
      columnNumber: 9
    }
  );
}, "FrameworkNode");
const cardClasses = /* @__PURE__ */ __name((selected, moving, mark, impact, picked) => {
  const classes = ["local-dimensions-hubv2-card"];
  if (picked) {
    classes.push("local-dimensions-hubv2-card-picked");
  }
  if (selected) {
    classes.push("local-dimensions-hubv2-selected");
  }
  if (moving) {
    classes.push("local-dimensions-hubv2-moving");
  }
  if (mark && mark.className) {
    classes.push(mark.className);
  }
  if (impact) {
    classes.push(IMPACT);
  }
  return classes;
}, "cardClasses");
const CardSub = /* @__PURE__ */ __name(({ data }) => {
  const line = cardLine(data.node, data.mark, data.relations, data.findings);
  return line ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
    line.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${line.icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 298,
      columnNumber: 26
    }) : null,
    line.words ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", title: line.title, children: line.words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 299,
      columnNumber: 27
    }) : null,
    line.marks.map((mark) => /* @__PURE__ */ jsxDEV("i", { className: `fa ${MARK_ICONS[mark]}`, "aria-hidden": "true" }, mark, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 300,
      columnNumber: 39
    })),
    /* @__PURE__ */ jsxDEV(FindingMark, { count: line.findings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 301,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 297,
    columnNumber: 9
  }) : null;
}, "CardSub");
const OpenButton = /* @__PURE__ */ __name(({ data }) => {
  const { labels, rtl, toggle } = useCanvas();
  const { node, expanded, childcount } = data;
  if (!node.haschildren) {
    return null;
  }
  const count = cardCount(node, childcount);
  const name = fill(labels[expanded ? "hubv2_collapse" : "hubv2_expand"], node.shortname);
  const onToggle = /* @__PURE__ */ __name((event) => {
    event.stopPropagation();
    toggle(node.id);
  }, "onToggle");
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "local-dimensions-hubv2-open nodrag nopan",
      "aria-expanded": expanded,
      "aria-label": count === null ? name : `${name}, ${fillCount(labels, "hubv2_children", count)}`,
      tabIndex: -1,
      onClick: onToggle,
      onKeyDown: keepKeys,
      children: [
        count === null ? null : /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: count }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 340,
          columnNumber: 38
        }),
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${chevron(expanded, rtl)}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 341,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 331,
      columnNumber: 9
    }
  );
}, "OpenButton");
const CompetencyNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl, multiselect, pick } = useCanvas();
  const { node, moving, mark, impact, picked, inside } = data;
  const { hovered, turn } = useHover(node.id);
  const classes = cardClasses(!!selected, moving, mark, impact, picked);
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: classes.join(" "),
      dir: rtl ? "rtl" : void 0,
      onMouseEnter: () => turn(true),
      onMouseLeave: () => turn(false),
      children: [
        /* @__PURE__ */ jsxDEV(Handles, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 360,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(CardTools, { id: node.id, name: node.shortname, hovered }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 361,
          columnNumber: 13
        }),
        multiselect ? (
          // The label stops its click from also selecting the node; the box's change picks it.
          /* @__PURE__ */ jsxDEV(
            "label",
            {
              className: "local-dimensions-hubv2-cardpick nodrag nopan",
              onClick: (event) => event.stopPropagation(),
              children: [
                /* @__PURE__ */ jsxDEV(
                  "input",
                  {
                    type: "checkbox",
                    className: "local-dimensions-hubv2-pickbox",
                    tabIndex: -1,
                    checked: picked,
                    ref: halfFilled(inside > 0 && !picked),
                    onChange: () => pick(node.id),
                    onKeyDown: keepKeys
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
                    lineNumber: 366,
                    columnNumber: 21
                  }
                ),
                /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: fill(labels.hubv2_bulk_select, node.shortname) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
                  lineNumber: 368,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 364,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 371,
          columnNumber: 13
        }),
        isHexColour(node.bgcolor) ? (
          // The site's colour goes straight into the style, never through the stylesheet: only a hex value passes.
          /* @__PURE__ */ jsxDEV(
            "span",
            {
              className: "local-dimensions-hubv2-cardband local-dimensions-hubv2-band",
              "aria-hidden": "true",
              style: { backgroundColor: node.bgcolor }
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 374,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: node.shortname, children: node.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 378,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(CardSub, { data }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 379,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 377,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(OpenButton, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 381,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 358,
      columnNumber: 9
    }
  );
}, "CompetencyNode");
const MoreNode = /* @__PURE__ */ __name(({ data }) => {
  const { labels, loadMore, pagesize, rtl } = useCanvas();
  const { parent, remaining } = data;
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card local-dimensions-hubv2-card-more", dir: rtl ? "rtl" : void 0, children: [
    /* @__PURE__ */ jsxDEV(Handles, { source: false }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 397,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-sm btn-outline-secondary nodrag nopan",
        tabIndex: -1,
        onClick: () => loadMore(parent),
        children: fill(labels.hubv2_loadmore, String(Math.min(remaining, pagesize)))
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 398,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 396,
    columnNumber: 9
  });
}, "MoreNode");
export {
  CanvasContext,
  CompetencyNode,
  FrameworkNode,
  MoreNode,
  chevron
};
//# sourceMappingURL=Nodes.dev.js.map
