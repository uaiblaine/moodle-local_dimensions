var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The canvas's node cards.
 *
 * A competency's card is its name, in two lines at most, one line under it (cardline.ts) and, on a parent, the button that
 * opens its children. The band at its start is the colour somebody chose for it, and is not there without one.
 *
 * On a board (boardlayout.ts) a card heads a frame, or is a row in one: its name, and at its end only what a lens or the checker
 * says of it and the button that reads children nobody read. Nothing closes there. On the network it says its domain under its
 * name, and opens nothing.
 *
 * As the map goes far a card is its name alone, and then its colour, but for the first level, which keeps its name over its card
 * (cardstep.ts). What is not shown at a step is not in the page, or a map of hundreds would be drawn for nobody to read. Its name
 * stays whole in its title.
 *
 * A lens's mark (lenses.ts) adds a class to a card (a stepped ground with its own ink, a dashed edge, a quieter
 * card) and gives it the line under the name; while the checker is open a card with findings carries a warning mark
 * and their count at that line's end; while a dialogue confirms a change, the cards it touches carry the impact
 * mark; and in a simulation it has the sign of what it is there on its corner. Each is said in the node's name (graph.ts), never by
 * the drawing alone.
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
 * card would do is told by it, to the pointer that is on it and to the keyboard. It is no colour's alone to say. A dot on each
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
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Handle, NodeToolbar, Position } from "../../vendor/xyflow/xyflow.js";
import { MARK_ICONS, cardLine, networkLine } from "./cardline";
import { CHEVRON_UNDER, chevron, isOpenable, opensLabel } from "./cardopens";
import { opensOnCard } from "./cardstep";
import { cardCount, isNamedFar } from "./graph";
import { useHeldFocus } from "./heldfocus";
import { isHexColour } from "./html";
import { ReachStrip } from "./Legend";
import { rowMark } from "./lenses";
import SimSign from "./SimSign";
import { fill, fillCount } from "./strings";
import { Toolbar } from "./Toolbar";
import { halfFilled } from "./Outline";
import { ROOT } from "./tree";
import { CARD_NODE } from "./usefingers";
import { useViewValue } from "./useviewvalue";
const CanvasContext = createContext(null);
const ToolsContext = createContext(null);
const useCanvas = /* @__PURE__ */ __name(() => {
  const actions = useContext(CanvasContext);
  if (!actions) {
    throw new Error("local_dimensions/hubv2: a node rendered outside the canvas");
  }
  return actions;
}, "useCanvas");
const useStep = /* @__PURE__ */ __name(({ held }) => {
  const { step } = useCanvas();
  return held ?? step;
}, "useStep");
const useOwnFocus = /* @__PURE__ */ __name(() => {
  const ref = useRef(null);
  const held = useHeldFocus(() => {
    ref.current?.closest(CARD_NODE)?.focus({ preventScroll: true });
    return null;
  });
  return { ref, ...held };
}, "useOwnFocus");
const keepKeys = /* @__PURE__ */ __name((event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.stopPropagation();
  }
}, "keepKeys");
const HANDLE = "local-dimensions-hubv2-handle";
const IMPACT = "local-dimensions-hubv2-impact";
const FindingMark = /* @__PURE__ */ __name(({ count, far = false }) => count > 0 ? /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", className: far ? "local-dimensions-hubv2-findmark local-dimensions-hubv2-findmark-far" : "local-dimensions-hubv2-findmark", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 207,
    columnNumber: 9
  }),
  far ? null : count
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 205,
  columnNumber: 5
}) : null, "FindingMark");
const STEP_CLASSES = {
  whole: [],
  names: ["local-dimensions-hubv2-card-names"],
  blocks: ["local-dimensions-hubv2-card-block"]
};
const FAR_CLASSES = ["local-dimensions-hubv2-card-block", "local-dimensions-hubv2-card-far"];
const PLACE_CLASSES = {
  row: ["local-dimensions-hubv2-card-row"],
  head: ["local-dimensions-hubv2-card-lead"],
  card: ["local-dimensions-hubv2-card-lead"],
  network: ["local-dimensions-hubv2-card-net"]
};
const OUTSIDE = "local-dimensions-hubv2-card-outside";
const FAR_HEAD = "local-dimensions-hubv2-card-far-head";
const placeClasses = /* @__PURE__ */ __name(({ place, outside }) => [...place ? PLACE_CLASSES[place] : [], ...outside ? [OUTSIDE] : []], "placeClasses");
const lensClasses = /* @__PURE__ */ __name(({ place, mark }) => (place === "row" || place === "network") && mark ? [LENSED] : [], "lensClasses");
const farClasses = /* @__PURE__ */ __name((data, step) => step === "blocks" && isNamedFar(data) ? [...FAR_CLASSES, ...data.place === "head" ? [FAR_HEAD] : []] : STEP_CLASSES[step], "farClasses");
const COLOURED = "local-dimensions-hubv2-card-coloured";
const REACHED = "local-dimensions-hubv2-card-reached";
const LENSED = "local-dimensions-hubv2-card-lensed";
const ImpactMark = /* @__PURE__ */ __name(({ on }) => on ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-impactmark", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-bolt" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 275,
  columnNumber: 76
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
  lineNumber: 275,
  columnNumber: 5
}) : null, "ImpactMark");
const Handles = /* @__PURE__ */ __name(({ source = true, target = true }) => {
  const { rtl } = useCanvas();
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    target ? /* @__PURE__ */ jsxDEV(Handle, { type: "target", position: rtl ? Position.Right : Position.Left, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 290,
      columnNumber: 17
    }) : null,
    source ? /* @__PURE__ */ jsxDEV(Handle, { type: "source", position: rtl ? Position.Left : Position.Right, isConnectable: false, className: HANDLE }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 293,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 288,
    columnNumber: 9
  });
}, "Handles");
const TOOLBAR_OVERLAP = 4;
const EMPTY_STANDS = 8;
const TOOLBAR_LAYER = { zIndex: 5 };
const useHover = /* @__PURE__ */ __name((id) => {
  const { hover } = useCanvas();
  const [hovered, setHovered] = useState(false);
  const over = useRef(false);
  const turn = /* @__PURE__ */ __name((on) => {
    over.current = on;
    setHovered(on);
    hover(id, on);
  }, "turn");
  useEffect(() => () => {
    if (over.current) {
      hover(id, false);
    }
  }, [id, hover]);
  return { hovered, turn };
}, "useHover");
const CardTools = /* @__PURE__ */ __name(({ id, name, hovered }) => {
  const { labels, rtl } = useCanvas();
  const given = useContext(ToolsContext);
  const tools = given?.toolsFor(id, hovered);
  return given && tools ? /* @__PURE__ */ jsxDEV(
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
          menuopen: given.menuOpen === id,
          rtl,
          onPress: (action, event) => given.press(id, action, event)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 355,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 352,
      columnNumber: 9
    }
  ) : null;
}, "CardTools");
const WORDS = "local-dimensions-hubv2-dragwords";
const WORDS_REFUSED = "local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused";
const WORDS_OFFSET = 8;
const UNDER = {
  /**
   * Whether it is told over the card.
   *
   * @returns {boolean} It is not.
   */
  over: /* @__PURE__ */ __name(() => false, "over"),
  /**
   * Whether it ends at the card's far side.
   *
   * @returns {boolean} It does not.
   */
  back: /* @__PURE__ */ __name(() => false, "back"),
  /**
   * A view that never changes.
   *
   * @returns {object} The view.
   */
  read: /* @__PURE__ */ __name(() => ({ x: 0, y: 0, zoom: 1 }), "read"),
  /**
   * Tell of no other.
   *
   * @returns {Function} Nothing to stop.
   */
  subscribe: /* @__PURE__ */ __name(() => () => void 0, "subscribe")
};
const LINK_LOOKS = {
  first: "local-dimensions-hubv2-card-link-first",
  open: "local-dimensions-hubv2-card-link-open",
  related: "local-dimensions-hubv2-card-link-related",
  refused: "local-dimensions-hubv2-card-link-refused"
};
const linkClasses = /* @__PURE__ */ __name((link) => link && link.look !== "told" ? [LINK_LOOKS[link.look], ...link.quiet ? ["local-dimensions-hubv2-card-link-quiet"] : []] : [], "linkClasses");
const DOT_UP = "local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--start local-dimensions-hubv2-card-dot--up";
const LinkEnds = /* @__PURE__ */ __name(({ link, whole }) => {
  const { linking } = useCanvas();
  const part = link?.part ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-part", "aria-hidden": "true", children: link.part }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 427,
    columnNumber: 31
  }) : null;
  if (!linking) {
    return part;
  }
  const [dots, joins] = [link?.look !== "refused", linking === "parent"];
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-round", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 434,
      columnNumber: 13
    }),
    dots && !whole ? /* @__PURE__ */ jsxDEV(
      "span",
      {
        className: joins ? DOT_UP : "local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--start",
        "aria-hidden": "true"
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 436,
        columnNumber: 17
      }
    ) : null,
    dots && (joins || !whole) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-dot local-dimensions-hubv2-card-dot--end", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 440,
      columnNumber: 17
    }) : null,
    part
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 433,
    columnNumber: 9
  });
}, "LinkEnds");
const linkWords = /* @__PURE__ */ __name(({ link, hovered, standing }) => {
  if (!link || !hovered && !standing) {
    return "";
  }
  const told = link.enter ?? (link.look === "open" ? "" : link.words);
  return standing && told && !link.quiet ? told : hovered && link.words || "";
}, "linkWords");
const CardWords = /* @__PURE__ */ __name(({ id, look, words, standing }) => {
  const { rtl, side = UNDER } = useCanvas();
  const { over, back, read, subscribe } = side;
  const above = useViewValue(read, subscribe, useCallback(() => over(id), [over, id]));
  const ends = useViewValue(read, subscribe, useCallback(() => back(id), [back, id]));
  return /* @__PURE__ */ jsxDEV(
    NodeToolbar,
    {
      isVisible: true,
      position: above ? Position.Top : Position.Bottom,
      align: rtl === ends ? "start" : "end",
      offset: WORDS_OFFSET,
      className: standing ? "local-dimensions-hubv2-linkwords" : "local-dimensions-hubv2-linkwords local-dimensions-hubv2-linkwords--pointer",
      style: TOOLBAR_LAYER,
      children: /* @__PURE__ */ jsxDEV("div", { "aria-hidden": "true", dir: rtl ? "rtl" : void 0, className: look === "refused" ? WORDS_REFUSED : WORDS, children: words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 483,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 479,
      columnNumber: 9
    }
  );
}, "CardWords");
const LinkWords = /* @__PURE__ */ __name((props) => {
  const words = linkWords(props);
  return props.link && words ? /* @__PURE__ */ jsxDEV(CardWords, { id: props.id, look: props.link.look, words, standing: props.standing }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 499,
    columnNumber: 34
  }) : null;
}, "LinkWords");
const FrameworkNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl, empty } = useCanvas();
  const step = useStep(data);
  const { hovered, turn } = useHover(ROOT);
  const { framework, count, findings, impact, link, standing = false } = data;
  const far = step !== "whole";
  const classes = [
    "local-dimensions-hubv2-card",
    "local-dimensions-hubv2-card-framework",
    ...placeClasses(data),
    ...STEP_CLASSES[step]
  ];
  if (selected) {
    classes.push("local-dimensions-hubv2-selected");
  }
  if (impact) {
    classes.push(IMPACT);
  }
  classes.push(...linkClasses(link));
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: classes.join(" "),
      dir: rtl ? "rtl" : void 0,
      title: step === "blocks" ? framework.shortname : void 0,
      onMouseEnter: () => turn(true),
      onMouseLeave: () => turn(false),
      children: [
        /* @__PURE__ */ jsxDEV(CardTools, { id: ROOT, name: framework.shortname, hovered }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 526,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkWords, { id: ROOT, link, hovered, standing }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 527,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkEnds, { link, whole: true }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 528,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact && step !== "blocks" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 529,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-cardband local-dimensions-hubv2-cardband-framework", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 530,
          columnNumber: 13
        }),
        step === "blocks" ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: framework.shortname, children: framework.shortname }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 533,
            columnNumber: 21
          }),
          far ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", children: fillCount(labels, "hubv2_competencies", count) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 536,
              columnNumber: 29
            }),
            /* @__PURE__ */ jsxDEV(FindingMark, { count: findings }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 539,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 535,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 532,
          columnNumber: 17
        }),
        far ? /* @__PURE__ */ jsxDEV(FindingMark, { count: findings, far: true }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 544,
          columnNumber: 20
        }) : null,
        /* @__PURE__ */ jsxDEV(Handles, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 546,
          columnNumber: 13
        }),
        empty ? /* @__PURE__ */ jsxDEV(
          NodeToolbar,
          {
            isVisible: true,
            position: Position.Bottom,
            offset: EMPTY_STANDS,
            style: TOOLBAR_LAYER,
            className: "local-dimensions-hubv2-mapempty nodrag nopan",
            children: /* @__PURE__ */ jsxDEV("div", { dir: rtl ? "rtl" : void 0, onClick: (event) => event.stopPropagation(), children: empty }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 551,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 548,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 524,
      columnNumber: 9
    }
  );
}, "FrameworkNode");
const cardClasses = /* @__PURE__ */ __name((selected, mark, impact, picked, link) => {
  const classes = ["local-dimensions-hubv2-card"];
  if (picked) {
    classes.push("local-dimensions-hubv2-card-picked");
  }
  if (selected) {
    classes.push("local-dimensions-hubv2-selected");
  }
  if (mark && mark.className) {
    classes.push(mark.className);
  }
  if (impact) {
    classes.push(IMPACT);
  }
  classes.push(...linkClasses(link));
  return classes;
}, "cardClasses");
const CardSub = /* @__PURE__ */ __name(({ data }) => {
  const network = data.place === "network";
  const node = network ? { ...data.node, idnumber: networkLine(data.node, data.domain ?? "", true) } : data.node;
  const line = cardLine(node, data.mark, network ? 0 : data.relations, data.findings);
  return line ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-sub", children: [
    line.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${line.icon}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 601,
      columnNumber: 26
    }) : null,
    line.words ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-words", title: line.title, children: line.words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 602,
      columnNumber: 27
    }) : null,
    line.marks.map((mark) => /* @__PURE__ */ jsxDEV("i", { className: `fa ${MARK_ICONS[mark]}`, "aria-hidden": "true" }, mark, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 603,
      columnNumber: 39
    })),
    /* @__PURE__ */ jsxDEV(FindingMark, { count: line.findings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 604,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 600,
    columnNumber: 9
  }) : null;
}, "CardSub");
const OpenButton = /* @__PURE__ */ __name(({ data }) => {
  const { labels, rtl, toggle } = useCanvas();
  const { node, expanded, opening, childcount, place } = data;
  if (!isOpenable(data)) {
    return data.top && opening ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-open", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 622,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 621,
      columnNumber: 13
    }) : null;
  }
  const count = cardCount(node, childcount);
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
      "aria-busy": opening ? true : void 0,
      "aria-label": opensLabel(labels, data),
      tabIndex: -1,
      onClick: onToggle,
      onKeyDown: keepKeys,
      children: [
        count === null ? null : /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: count }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 648,
          columnNumber: 38
        }),
        opening ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 649,
          columnNumber: 24
        }) : /* @__PURE__ */ jsxDEV("i", { className: `fa ${place ? CHEVRON_UNDER : chevron(expanded, rtl)}`, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 650,
          columnNumber: 19
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 638,
      columnNumber: 9
    }
  );
}, "OpenButton");
const useOpens = /* @__PURE__ */ __name(({ held, place }) => {
  const { coarse, onrow = false } = useCanvas();
  const step = useStep({ held });
  const [stood, setStood] = useState(onrow);
  if (!held && stood !== onrow) {
    setStood(onrow);
  }
  return place === "row" ? step !== "blocks" && stood : opensOnCard(step, coarse);
}, "useOpens");
const RowSigns = /* @__PURE__ */ __name(({ data }) => {
  const step = useStep(data);
  const meta = data.mark?.meta;
  return step !== "whole" || data.place !== "row" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    meta ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-sign", "aria-hidden": "true", children: [
      meta.dashed ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa-unused" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 686,
        columnNumber: 36
      }) : null,
      meta.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${meta.icon}` }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 687,
        columnNumber: 34
      }) : null,
      meta.sign ? /* @__PURE__ */ jsxDEV(SimSign, { sign: meta.sign }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
        lineNumber: 688,
        columnNumber: 34
      }) : null,
      rowMark(meta).kept
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 685,
      columnNumber: 17
    }) : null,
    /* @__PURE__ */ jsxDEV(FindingMark, { count: data.findings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 692,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 683,
    columnNumber: 9
  });
}, "RowSigns");
const CardWhat = /* @__PURE__ */ __name(({ data }) => {
  const step = useStep(data);
  const line = data.place === "network" && (step !== "whole" || data.mark?.line) ? networkLine(data.node, data.domain ?? "", step === "whole") : "";
  return step === "blocks" && !isNamedFar(data) ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-text", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-title", title: data.node.shortname, children: data.node.shortname }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 711,
      columnNumber: 13
    }),
    line === "" ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-domain", title: line, children: line }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 712,
      columnNumber: 35
    }),
    step === "whole" && data.place !== "row" ? /* @__PURE__ */ jsxDEV(CardSub, { data }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 713,
      columnNumber: 57
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 710,
    columnNumber: 9
  });
}, "CardWhat");
const colourOf = /* @__PURE__ */ __name((data, step) => isHexColour(data.node.bgcolor) && (step !== "blocks" || isNamedFar(data) || !data.mark) ? data.node.bgcolor : "", "colourOf");
const FarSigns = /* @__PURE__ */ __name(({ data }) => {
  const step = useStep(data);
  return step === "whole" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    data.mark ? /* @__PURE__ */ jsxDEV(ReachStrip, { reach: data.mark.reach }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 738,
      columnNumber: 26
    }) : null,
    /* @__PURE__ */ jsxDEV(FindingMark, { count: data.findings, far: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 739,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 737,
    columnNumber: 9
  });
}, "FarSigns");
const isSignedRow = /* @__PURE__ */ __name((data, step) => {
  const sign = data.mark?.meta?.sign;
  return data.place === "row" && step === "names" && sign !== void 0 && sign !== "open";
}, "isSignedRow");
const DISC = "local-dimensions-hubv2-card-disc";
const DISC_KEEPS = "local-dimensions-hubv2-card-disc local-dimensions-hubv2-card-disc--keeps";
const SimCorner = /* @__PURE__ */ __name(({ data }) => {
  const step = useStep(data);
  const sign = data.mark?.meta?.sign;
  if (!sign) {
    return null;
  }
  const open = sign === "open";
  const inrow = data.place === "row";
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    inrow && (open || step === "whole") ? null : /* @__PURE__ */ jsxDEV("span", { className: open ? DISC : DISC_KEEPS, "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV(SimSign, { sign }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 778,
      columnNumber: 79
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 778,
      columnNumber: 17
    }),
    sign === "stops" && !data.place && !data.top && data.depth > 1 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-ends", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 781,
      columnNumber: 19
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
    lineNumber: 776,
    columnNumber: 9
  });
}, "SimCorner");
const CompetencyNode = /* @__PURE__ */ __name(({ data, selected }) => {
  const { labels, rtl, multiselect, pick } = useCanvas();
  const { node, mark, impact, picked, inside, link, standing = false } = data;
  const step = useStep(data);
  const opens = useOpens(data);
  const { hovered, turn } = useHover(node.id);
  const own = useOwnFocus();
  const named = isNamedFar(data);
  const colour = colourOf(data, step);
  const classes = [
    ...cardClasses(!!selected, mark, impact, picked, link),
    ...placeClasses(data),
    ...farClasses(data, step),
    ...lensClasses(data),
    ...step === "blocks" && !named && colour ? [COLOURED] : [],
    ...step !== "whole" && mark && mark.reach > 0 ? [REACHED] : [],
    ...isSignedRow(data, step) ? ["local-dimensions-hubv2-card-signed"] : []
  ];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: classes.join(" "),
      dir: rtl ? "rtl" : void 0,
      title: step === "blocks" && !named ? node.shortname : void 0,
      onMouseEnter: () => turn(true),
      onMouseLeave: () => turn(false),
      ...own,
      children: [
        /* @__PURE__ */ jsxDEV(Handles, {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 810,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(CardTools, { id: node.id, name: node.shortname, hovered }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 811,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkWords, { id: node.id, link, hovered, standing }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 812,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(LinkEnds, { link, whole: false }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 813,
          columnNumber: 13
        }),
        multiselect && (step !== "blocks" || picked) ? (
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
                    lineNumber: 818,
                    columnNumber: 21
                  }
                ),
                /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: fill(labels.hubv2_bulk_select, node.shortname) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
                  lineNumber: 820,
                  columnNumber: 21
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 816,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV(ImpactMark, { on: impact && step !== "blocks" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 823,
          columnNumber: 13
        }),
        colour ? (
          // The site's colour goes straight into the style, never through the stylesheet: only a hex value passes.
          /* @__PURE__ */ jsxDEV(
            "span",
            {
              className: "local-dimensions-hubv2-cardband local-dimensions-hubv2-band",
              "aria-hidden": "true",
              style: { backgroundColor: colour }
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
              lineNumber: 826,
              columnNumber: 17
            }
          )
        ) : null,
        /* @__PURE__ */ jsxDEV(CardWhat, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 829,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(RowSigns, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 830,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(FarSigns, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 831,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(SimCorner, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 832,
          columnNumber: 13
        }),
        opens ? /* @__PURE__ */ jsxDEV(OpenButton, { data }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 833,
          columnNumber: 22
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 807,
      columnNumber: 9
    }
  );
}, "CompetencyNode");
const MORE_CLASSES = {
  more: "local-dimensions-hubv2-card local-dimensions-hubv2-card-more",
  busy: "local-dimensions-hubv2-card local-dimensions-hubv2-card-more local-dimensions-hubv2-card-more--busy",
  failed: "local-dimensions-hubv2-card local-dimensions-hubv2-card-more local-dimensions-hubv2-card-more--failed"
};
const MoreNode = /* @__PURE__ */ __name(({ data }) => {
  const { loadMore, rtl } = useCanvas();
  const step = useStep(data);
  const { parent, words } = data;
  const onAsk = /* @__PURE__ */ __name((event) => {
    event.currentTarget.closest(CARD_NODE)?.focus({ preventScroll: true });
    loadMore(parent);
  }, "onAsk");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      dir: rtl ? "rtl" : void 0,
      "aria-busy": words.state === "busy" ? true : void 0,
      className: [MORE_CLASSES[words.state], ...placeClasses(data), ...STEP_CLASSES[step]].join(" "),
      onClick: words.action ? onAsk : void 0,
      title: step === "blocks" ? words.action || words.line : void 0,
      children: [
        /* @__PURE__ */ jsxDEV(Handles, { source: false }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 874,
          columnNumber: 13
        }),
        step === "blocks" && words.state === "more" ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 875,
          columnNumber: 60
        }) : null,
        words.state === "busy" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 876,
          columnNumber: 39
        }) : null,
        words.state === "failed" ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 877,
          columnNumber: 41
        }) : null,
        step === "blocks" ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-card-ask", children: [
          words.state === "more" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-card-lines", children: words.line }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 880,
            columnNumber: 54
          }),
          words.action ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: words.state === "failed" ? "btn btn-link btn-sm p-0 nodrag nopan" : "btn btn-sm btn-outline-secondary nodrag nopan", tabIndex: -1, children: words.action }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
            lineNumber: 882,
            columnNumber: 25
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
          lineNumber: 879,
          columnNumber: 17
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Nodes.tsx",
      lineNumber: 870,
      columnNumber: 9
    }
  );
}, "MoreNode");
export {
  CanvasContext,
  CompetencyNode,
  FrameworkNode,
  MoreNode,
  ToolsContext
};
//# sourceMappingURL=Nodes.dev.js.map
