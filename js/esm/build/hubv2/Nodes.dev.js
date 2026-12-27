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
 * While a press links two (linkmode.ts) the one chosen has an edge and a halo, one that cannot be is quiet, and what a press on a
 * card would do is told under it, to the pointer that is on it and to the keyboard. It is no colour's alone to say. A dot on each
 * side of a competency's card says that a line can be drawn from it, where there is a mouse; the line begins anywhere on the card,
 * on a dot or right beside it.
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
    lineNumber: 136,
    columnNumber: 9
  }),
  count
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 135,
  columnNumber: 5
}) : null, "FindingMark");
const ImpactMark = /* @__PURE__ */ __name(({ on }) => on ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-impactmark", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-bolt" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 147,
  columnNumber: 76
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 147,
  columnNumber: 5
}) : null, "ImpactMark");
const Handles = /* @__PURE__ */ __name(({ source = true, target = true }) => {
  const { rtl } = useCanvas();
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    target ? /* @__PURE__ */ jsxDEV(Handle, { type: "target", position: rtl ? Position.Right : Position.Left, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 162,
      columnNumber: 17
    }) : null,
    source ? /* @__PURE__ */ jsxDEV(Handle, { type: "source", position: rtl ? Position.Left : Position.Right, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 165,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 160,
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
          lineNumber: 225,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 222,
      columnNumber: 9
    }
  ) : null;
}, "CardTools");
const WORDS = "local-dimensions-hubv2-dragwords";
const WORDS_REFUSED = "local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused";
const WORDS_OFFSET = 8;
const LINK_LOOKS = {
  first: "local-dimensions-hubv2-card-link-first",
  open: "local-dimensions-hubv2-card-link-open",
  related: "local-dimensions-hubv2-card-link-related",
  refused: "local-dimensions-hubv2-card-link-refused"
};
const LinkEnds = /* @__PURE__ */ __name(({ dots }) => {
  const { linking } = useCanvas();
  return linking ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-round", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 257,
      columnNumber: 13
    }),
    dots ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--start", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 260,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--end", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 261,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 259,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 256,
    columnNumber: 9
  }) : null;
}, "LinkEnds");
const LinkWords = /* @__PURE__ */ __name(({ link, hovered, standing }) => {
  const { rtl } = useCanvas();
  if (!link?.words || !(hovered || standing && link.look !== "open")) {
    return null;
  }
  return /* @__PURE__ */ jsxDEV(
    NodeToolbar,
    {
      isVisible: true,
      position: Position.Bottom,
      align: rtl ? "end" : "start",
      offset: WORDS_OFFSET,
      className: standing ? "local-dimensions-hubv2-linkwords" : "local-dimensions-hubv2-linkwords local-dimensions-hubv2-linkwords--pointer",
      style: TOOLBAR_LAYER,
      children: /* @__PURE__ */ jsxDEV("div", { "aria-hidden": "true", dir: rtl ? "rtl" : void 0, className: link.look === "refused" ? WORDS_REFUSED : WORDS, children: link.words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 285,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 281,
      columnNumber: 9
    }
  );
}, "LinkWords");
const FrameworkNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl } = useCanvas();
  const { hovered, turn } = useHover(ROOT);
  const { framework, count, findings, impact, link, standing = false } = data;
  const classes = ["local-dimensions-hubv2-card", "local-dimensions-hubv2-card-framework"];
  if (selected) {
    classes.push("local-dimensions-hubv2-selected");
  }
  if (impact) {
    classes.push(IMPACT);
  }
  if (link) {
    classes.push(LINK_LOOKS[link.look]);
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
          lineNumber: 315,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkWords, { link, hovered, standing }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 316,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkEnds, { dots: false }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 317,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 318,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-cardband local-dimensions-hubv2-cardband-framework", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 319,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: framework.shortname, children: framework.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 321,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", children: fillCount(labels, "hubv2_competencies", count) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 323,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV(FindingMark, { count: findings }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 324,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 322,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 320,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(Handles, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 328,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 313,
      columnNumber: 9
    }
  );
}, "FrameworkNode");
const cardClasses = /* @__PURE__ */ __name((selected, moving, mark, impact, picked, link) => {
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
  if (link) {
    classes.push(LINK_LOOKS[link.look]);
  }
  return classes;
}, "cardClasses");
const CardSub = /* @__PURE__ */ __name(({ data }) => {
  const line = cardLine(data.node, data.mark, data.relations, data.findings);
  return line ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
    line.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${line.icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 379,
      columnNumber: 26
    }) : null,
    line.words ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", title: line.title, children: line.words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 380,
      columnNumber: 27
    }) : null,
    line.marks.map((mark) => /* @__PURE__ */ jsxDEV("i", { className: `fa ${MARK_ICONS[mark]}`, "aria-hidden": "true" }, mark, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 381,
      columnNumber: 39
    })),
    /* @__PURE__ */ jsxDEV(FindingMark, { count: line.findings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 382,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 378,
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
          lineNumber: 421,
          columnNumber: 38
        }),
        /* @__PURE__ */ jsxDEV("i", { className: `fa ${chevron(expanded, rtl)}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 422,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 412,
      columnNumber: 9
    }
  );
}, "OpenButton");
const CompetencyNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl, multiselect, pick } = useCanvas();
  const { node, moving, mark, impact, picked, inside, link, standing = false } = data;
  const { hovered, turn } = useHover(node.id);
  const classes = cardClasses(!!selected, moving, mark, impact, picked, link);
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
          lineNumber: 441,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(CardTools, { id: node.id, name: node.shortname, hovered }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 442,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkWords, { link, hovered, standing }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 443,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkEnds, { dots: link?.look !== "refused" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 444,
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
                    lineNumber: 449,
                    columnNumber: 21
                  }
                ),
                /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: fill(labels.hubv2_bulk_select, node.shortname) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
                  lineNumber: 451,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 447,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 454,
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
              lineNumber: 457,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: node.shortname, children: node.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 461,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(CardSub, { data }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 462,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 460,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(OpenButton, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 464,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 439,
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
      lineNumber: 480,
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
        lineNumber: 481,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 479,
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
