var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The outline: the workspace's tree as an APG Tree View, beside the map, on the same store.
 *
 * A flat list of treeitems (outlinerows.ts says why) with one Tab stop; the workspace owns the keyboard
 * (keynav.ts, the same key map as the map's, plus type-ahead here), the selection and every action,
 * and this component only draws the rows and reports clicks. A row's click selects it, or picks the
 * one of two while a press links them; its chevron only opens or closes. Each row is named by the competency
 * alone and described by its meta in words (children, rule, related competencies), so the state a
 * screen reader already reads from aria-expanded and aria-level is not said twice. A lens adds its short meta
 * (a count, a mark) and its words to the description; while the checker is open a row with findings carries a
 * warning mark and their count, said in the description too.
 *
 * What a row shows is drawn whole or not at all (styles.css, `-oend`): as the room ends the level's name goes first, then the
 * ID number, the related competencies, the rule and the count, and only then does the name take an ellipsis. A lens's and the
 * checker's marks were just asked for, so they stay and the name gives way to them; only a rule's words beside the lens's icon
 * go, after the count.
 *
 * A row hovered or selected shows its toolbar (Toolbar.tsx) in the place of the marks and the count, which its description
 * still says; it comes after the name in the page's order, so a name-based locator finds the row first.
 *
 * A row of a manager's is dragged by any part of it that is no control (usetreedrag.ts). The outline draws what the drag, or a
 * move that is out, shows on the rows: those that go, dimmed; the row that would receive them, tinted; and the line of the
 * place.
 *
 * For a manager the tree is multi-select (aria-multiselectable), the APG way: each competency row starts with a real
 * check box named "Select <name>", out of the Tab order (the row is the stop; Space on it toggles the box), and the
 * row's aria-selected follows the box, true or false on every competency row. The competency the panel shows is then
 * the row's aria-current, and Enter keeps choosing it. For a reader the variant is absent: no box, and the tree stays
 * single-select, aria-selected on the panel's competency alone. The framework and "load more" rows are never picked;
 * they keep an empty place of the box's width so the names stay aligned.
 *
 * @module     local_dimensions/hubv2/Outline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { headWords, levelTerm } from "./columns";
import { DropLine } from "./DragLayer";
import { isHexColour } from "./html";
import { marksRule, markWords, rowMark } from "./lenses";
import { isMany } from "./mapsize";
import Menu from "./Menu";
import { moreWords } from "./morewords";
import { rowIndent, rowMeta } from "./outlinerows";
import { bringIntoSight, overKeyboard } from "./scroller";
import SimSign from "./SimSign";
import { fill, fillCount } from "./strings";
import { Toolbar } from "./Toolbar";
import { useBackOverKeyboard } from "./visibleheight";
import { useFoot } from "./usefoot";
import { useRoom } from "./useroom";
import { displayItems } from "./viewmenu";
const ID = "local-dimensions-hubv2-outline";
const TREE_CLASSES = {
  still: "local-dimensions-hubv2-tree",
  dragging: "local-dimensions-hubv2-tree local-dimensions-hubv2-dragging"
};
const TREE_MANY = "local-dimensions-hubv2-tree--many";
const SKELETON_ROWS = 3;
const FOOT_PROPERTY = "--local-dimensions-hubv2-treefoot";
const COVER_PROPERTY = "--local-dimensions-hubv2-treecover";
const STAND_PROPERTY = "--local-dimensions-hubv2-standroom";
const EDITOR_SELECTOR = ".local-dimensions-hubv2-oeditor";
const MESSAGE_STANDS = 12;
const bandOf = /* @__PURE__ */ __name((node) => node && isHexColour(node.bgcolor) ? { className: "local-dimensions-hubv2-mark local-dimensions-hubv2-band", style: { backgroundColor: node.bgcolor } } : { className: "local-dimensions-hubv2-mark", style: void 0 }, "bandOf");
const rowsOf = /* @__PURE__ */ __name((rows, dragged) => {
  const from = rows.findIndex((row) => row.kind === "competency" && row.id === dragged?.id);
  if (from < 0) {
    return { from, to: from };
  }
  const next = rows.findIndex((row, index) => index > from && row.level <= rows[from].level);
  return { from, to: next < 0 ? rows.length : next };
}, "rowsOf");
const chevron = /* @__PURE__ */ __name((expanded, rtl) => {
  if (expanded) {
    return "fa-chevron-down";
  }
  return rtl ? "fa-chevron-left" : "fa-chevron-right";
}, "chevron");
const meta = /* @__PURE__ */ __name((labels, row, count, related, rule, lensrule) => {
  const shown = [];
  const said = [];
  rowMeta(row, count, related, rule || lensrule).forEach((part) => {
    if (part.kind === "count") {
      shown.push(
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-count", children: part.value }, "count", false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 270,
          columnNumber: 17
        })
      );
      said.push(fillCount(labels, row.kind === "framework" ? "hubv2_competencies" : "hubv2_children", part.value));
    } else if (part.kind === "rule") {
      if (rule && !lensrule) {
        shown.push(
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-rule", children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-diagram-project" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 278,
            columnNumber: 25
          }) }, "rule", false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 277,
            columnNumber: 21
          })
        );
      }
      said.push(fill(labels.hubv2_a11y_rule, part.label));
    } else {
      shown.push(
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa local-dimensions-hubv2-ometa-related", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-share-nodes" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 286,
            columnNumber: 21
          }),
          part.value
        ] }, "related", true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 285,
          columnNumber: 17
        })
      );
      said.push(fillCount(labels, "hubv2_outline_related", part.value));
    }
  });
  return { shown, said: said.join(", ") };
}, "meta");
const displayed = /* @__PURE__ */ __name((labels, node, display, term) => {
  const parts = [];
  if (node && display.idnumber && node.idnumber) {
    parts.push({ shown: node.idnumber, said: `${labels["core:idnumber"]} ${node.idnumber}` });
  }
  if (node && display.taxonomy && term) {
    parts.push({ shown: term, said: "" });
  }
  return parts;
}, "displayed");
const rowClasses = /* @__PURE__ */ __name((selected, impact, picked, tooled, out, drag, link) => {
  const classes = ["local-dimensions-hubv2-orow"];
  if (picked) {
    classes.push("local-dimensions-hubv2-orow-picked");
  }
  if (selected) {
    classes.push("local-dimensions-hubv2-orow-selected");
  }
  if (impact) {
    classes.push("local-dimensions-hubv2-impact");
  }
  if (tooled) {
    classes.push("local-dimensions-hubv2-orow-tooled");
  }
  if (out) {
    classes.push("local-dimensions-hubv2-orow-out");
  }
  if (drag.goes) {
    classes.push("local-dimensions-hubv2-orow-dragged");
  }
  if (drag.receives) {
    classes.push("local-dimensions-hubv2-orow-into");
  }
  if (link === "first") {
    classes.push("local-dimensions-hubv2-orow-link-first");
  }
  if (link === "refused") {
    classes.push("local-dimensions-hubv2-orow-link-refused");
  }
  return classes;
}, "rowClasses");
const LensMeta = /* @__PURE__ */ __name(({ mark, findings }) => {
  const meta2 = mark ? mark.meta : null;
  const { kept } = rowMark(meta2);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    meta2 ? /* @__PURE__ */ jsxDEV(
      "span",
      {
        className: "local-dimensions-hubv2-ometa local-dimensions-hubv2-olens",
        "aria-hidden": "true",
        title: meta2.sign ? mark?.full || void 0 : void 0,
        children: [
          meta2.dashed ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa-unused" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 391,
            columnNumber: 36
          }) : null,
          meta2.icon ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${meta2.icon}` }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 392,
            columnNumber: 34
          }) : null,
          meta2.sign ? /* @__PURE__ */ jsxDEV(SimSign, { sign: meta2.sign }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 393,
            columnNumber: 34
          }) : null,
          kept ? /* @__PURE__ */ jsxDEV("bdi", { children: kept }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 394,
            columnNumber: 29
          }) : null
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 389,
        columnNumber: 17
      }
    ) : null,
    findings > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-findmark", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 399,
        columnNumber: 21
      }),
      findings
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 398,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
    lineNumber: 387,
    columnNumber: 9
  });
}, "LensMeta");
const RowEnd = /* @__PURE__ */ __name(({ shown, extras, mark, findings, tooled }) => {
  const words = rowMark(mark ? mark.meta : null).words;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oend", "aria-hidden": "true", children: [
      words && !tooled ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa", children: /* @__PURE__ */ jsxDEV("bdi", { children: words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 427,
        columnNumber: 84
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 427,
        columnNumber: 37
      }) : null,
      tooled ? null : shown,
      extras.length > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oextra", children: extras.map((extra) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa", children: /* @__PURE__ */ jsxDEV("bdi", { children: extra }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 432,
        columnNumber: 88
      }) }, extra, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 432,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 430,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 426,
      columnNumber: 13
    }),
    tooled ? null : /* @__PURE__ */ jsxDEV(LensMeta, { mark, findings }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 437,
      columnNumber: 30
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
    lineNumber: 425,
    columnNumber: 9
  });
}, "RowEnd");
const selectionStates = /* @__PURE__ */ __name((multiselect, row, picked, selected) => {
  if (!multiselect) {
    return selected ? { "aria-selected": true } : {};
  }
  const states = {};
  if (row.kind === "competency") {
    states["aria-selected"] = picked;
  }
  if (selected) {
    states["aria-current"] = "true";
  }
  return states;
}, "selectionStates");
const insideWords = /* @__PURE__ */ __name((labels, inside) => inside > 0 ? fillCount(labels, "hubv2_bulk_inside", inside) : "", "insideWords");
const halfFilled = /* @__PURE__ */ __name((half) => (box) => {
  if (box) {
    box.indeterminate = half;
  }
}, "halfFilled");
const PickBox = /* @__PURE__ */ __name((props) => {
  const { multiselect, row, picked, holds, usable, labels, actions } = props;
  if (!multiselect) {
    return null;
  }
  if (row.kind !== "competency" || !usable) {
    return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-pickwrap", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 513,
      columnNumber: 16
    });
  }
  return (
    // The label stops its click from also choosing the row; the box's change picks it.
    /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-pickwrap", onClick: (event) => event.stopPropagation(), children: [
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "checkbox",
          className: "local-dimensions-hubv2-pickbox",
          tabIndex: -1,
          checked: picked,
          ref: halfFilled(holds && !picked),
          onChange: () => actions.pick(row.id)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 518,
          columnNumber: 13
        }
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: fill(labels.hubv2_bulk_select, row.name) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 520,
        columnNumber: 13
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 517,
      columnNumber: 9
    })
  );
}, "PickBox");
const linkedAs = /* @__PURE__ */ __name((link, active) => ({
  look: link?.look ?? null,
  said: link?.said || active && link?.enter || "",
  refused: link?.look === "refused" ? true : void 0
}), "linkedAs");
const lookIn = /* @__PURE__ */ __name((link) => (row) => link && row.kind !== "more" ? link(row.id) : null, "lookIn");
const UnreadRow = /* @__PURE__ */ __name(({ common, box, words, goes, onAsk }) => {
  const { state, line, action, name } = words;
  const classes = [
    "local-dimensions-hubv2-orow local-dimensions-hubv2-orow-more",
    `local-dimensions-hubv2-orow-more--${state}`,
    ...goes ? ["local-dimensions-hubv2-orow-dragged"] : []
  ];
  return /* @__PURE__ */ jsxDEV(
    "li",
    {
      ...common,
      className: classes.join(" "),
      "aria-label": name,
      "aria-busy": state === "busy" ? true : void 0,
      onClick: (event) => {
        event.currentTarget.focus({ preventScroll: true });
        onAsk();
      },
      children: [
        box,
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-otoggle", "aria-hidden": "true", children: state === "failed" ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 575,
          columnNumber: 39
        }) : null }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 574,
          columnNumber: 13
        }),
        state === "more" ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oline", "aria-hidden": "true", title: line, children: line }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 578,
          columnNumber: 17
        }),
        action ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-omore", tabIndex: -1, "aria-hidden": "true", children: action }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 581,
          columnNumber: 17
        }) : null,
        state === "more" ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oend", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-ometa", children: /* @__PURE__ */ jsxDEV("bdi", { children: line }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 585,
          columnNumber: 68
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 585,
          columnNumber: 21
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 584,
          columnNumber: 17
        }) : null,
        state === "busy" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 588,
          columnNumber: 33
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 568,
      columnNumber: 9
    }
  );
}, "UnreadRow");
const Row = /* @__PURE__ */ __name((props) => {
  const {
    row,
    labels,
    count,
    selected,
    related,
    active,
    rtl,
    pagesize,
    busy,
    actions,
    display,
    narrow,
    toolsFor,
    menuopen,
    term,
    mark,
    findings,
    findingwords,
    impact,
    multiselect,
    picked,
    inside,
    placing,
    link,
    out,
    dragging,
    drag
  } = props;
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (dragging) {
      setHovered(false);
    }
  }, [dragging]);
  const box = /* @__PURE__ */ jsxDEV(
    PickBox,
    {
      multiselect,
      row,
      picked,
      holds: inside > 0,
      usable: !placing,
      labels,
      actions
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 645,
      columnNumber: 17
    }
  );
  const indent = { paddingInlineStart: rowIndent(row.level, narrow) };
  const common = {
    "role": "treeitem",
    "data-key": row.key,
    "aria-level": row.level,
    "aria-setsize": row.setsize,
    "aria-posinset": row.posinset,
    "tabIndex": active ? 0 : -1,
    "style": indent
  };
  if (row.kind === "more") {
    return /* @__PURE__ */ jsxDEV(
      UnreadRow,
      {
        common,
        box,
        words: moreWords(labels, row, busy, pagesize),
        goes: drag.goes,
        onAsk: () => actions.loadMore(row.id)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 660,
        columnNumber: 16
      }
    );
  }
  const linked = linkedAs(link, active);
  const { shown, said: metasaid } = meta(labels, row, count, related, display.rule, marksRule(mark));
  const node = row.node;
  const extras = displayed(labels, node, display, term);
  const level = row.kind === "competency" ? headWords(labels.hubv2_fw_level, { level: row.level - 1, term }) : "";
  const said = [
    level,
    ...extras.map((extra) => extra.said),
    metasaid,
    ...markWords(mark, findings, findingwords),
    insideWords(labels, inside),
    linked.said
  ].filter((part) => part !== "").join(", ");
  const band = bandOf(node);
  const tools = toolsFor(row, hovered);
  const classes = rowClasses(selected, impact, picked, tools !== null, out !== null, drag, linked.look);
  const hover = /* @__PURE__ */ __name((on) => {
    setHovered(on);
    actions.hover(row.id, on);
  }, "hover");
  const onChevron = /* @__PURE__ */ __name((event) => {
    event.stopPropagation();
    actions.toggle(row.id);
  }, "onChevron");
  return /* @__PURE__ */ jsxDEV(
    "li",
    {
      ...common,
      className: classes.join(" "),
      "aria-expanded": row.expandable ? row.expanded : void 0,
      "aria-busy": out !== null ? true : void 0,
      "aria-disabled": linked.refused,
      ...selectionStates(multiselect, row, picked, selected),
      "aria-labelledby": `${ID}-${row.key}-name`,
      "aria-describedby": said ? `${ID}-${row.key}-desc` : void 0,
      onClick: (event) => actions.activate(row, event),
      onDoubleClick: (event) => actions.doubleClick(row, event),
      onContextMenu: (event) => actions.rightClick(row, event),
      onPointerDown: node ? (event) => actions.grab(row.id, event) : void 0,
      onMouseEnter: () => hover(true),
      onMouseLeave: () => hover(false),
      children: [
        box,
        row.expandable && row.kind === "competency" ? /* @__PURE__ */ jsxDEV(
          "span",
          {
            className: "local-dimensions-hubv2-otoggle local-dimensions-hubv2-otoggle-on",
            "aria-hidden": "true",
            onClick: onChevron,
            children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${chevron(row.expanded, rtl)}` }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
              lineNumber: 717,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 715,
            columnNumber: 17
          }
        ) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-otoggle", "aria-hidden": "true", children: row.kind === "framework" ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-layer-group" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 721,
          columnNumber: 49
        }) : null }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 720,
          columnNumber: 17
        }),
        node ? /* @__PURE__ */ jsxDEV("span", { className: band.className, style: band.style, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 724,
          columnNumber: 21
        }) : null,
        /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${row.key}-name`, className: "local-dimensions-hubv2-oname", title: row.name, children: row.name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 727,
          columnNumber: 13
        }),
        link?.part ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-opart", "aria-hidden": "true", children: link.part }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 728,
          columnNumber: 27
        }) : null,
        out === null ? /* @__PURE__ */ jsxDEV(
          RowEnd,
          {
            shown,
            extras: extras.map((extra) => extra.shown),
            mark,
            findings,
            tooled: tools !== null && tools.replaces
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 730,
            columnNumber: 17
          }
        ) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-owait", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 734,
            columnNumber: 21
          }),
          out
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 733,
          columnNumber: 17
        }),
        tools ? /* @__PURE__ */ jsxDEV(
          Toolbar,
          {
            labels,
            name: row.name,
            tools,
            row: true,
            tipbelow: row.kind === "framework",
            menuopen,
            rtl,
            onPress: (action, event) => actions.press(row.id, action, event)
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 738,
            columnNumber: 17
          }
        ) : null,
        said ? /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${row.key}-desc`, className: "visually-hidden", children: said }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 741,
          columnNumber: 21
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 697,
      columnNumber: 9
    }
  );
}, "Row");
const SkeletonRows = /* @__PURE__ */ __name(({ level, parent, narrow, multiselect }) => /* @__PURE__ */ jsxDEV(Fragment, { children: Array.from({ length: SKELETON_ROWS }, (_, index) => /* @__PURE__ */ jsxDEV(
  "li",
  {
    role: "none",
    "aria-hidden": "true",
    className: "local-dimensions-hubv2-orow local-dimensions-hubv2-orow-sk local-dimensions-sk",
    style: { paddingInlineStart: rowIndent(level, narrow) },
    children: [
      multiselect ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-pickwrap" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 759,
        columnNumber: 32
      }) : null,
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-otoggle" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 760,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-mark" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 761,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
        lineNumber: 762,
        columnNumber: 17
      })
    ]
  },
  `${parent}-sk${index}`,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
    lineNumber: 756,
    columnNumber: 13
  }
)) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
  lineNumber: 754,
  columnNumber: 5
}), "SkeletonRows");
const useEditorInSight = /* @__PURE__ */ __name((listRef, editor, covered) => {
  const at = editor?.key;
  useEffect(() => {
    const list = listRef.current;
    const fields = list?.querySelector(EDITOR_SELECTOR);
    if (!list || !fields) {
      return void 0;
    }
    const bring = /* @__PURE__ */ __name(() => {
      bringIntoSight(list, fields, covered, "always");
      overKeyboard(list, fields);
    }, "bring");
    bring();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(bring);
    observer?.observe(fields);
    return () => observer?.disconnect();
  }, [at, covered, listRef]);
  useBackOverKeyboard(() => {
    const list = listRef.current;
    const fields = list?.querySelector(EDITOR_SELECTOR);
    if (list && fields?.contains(document.activeElement)) {
      overKeyboard(list, fields);
    }
  });
}, "useEditorInSight");
const Outline = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    framework,
    count,
    rows,
    selected,
    relatedcount,
    active,
    loading,
    paging,
    expanding,
    notice,
    rtl,
    pagesize,
    listRef,
    actions,
    display,
    bare = false,
    narrow,
    toolsFor,
    menuOpen,
    editor,
    mac,
    marks,
    findings,
    findingwords,
    impact,
    multiselect,
    picked,
    inside,
    link,
    out,
    dragged,
    cue,
    message,
    room,
    dock,
    line,
    legend,
    empty,
    asked,
    landed
  } = props;
  const scrolled = useRef(null);
  const optionsButton = useRef(null);
  const [options, setOptions] = useState(false);
  const stand = useRef(null);
  const [standroom, setStandroom] = useState(0);
  useRoom(stand, setStandroom);
  const covered = room === 0 ? 0 : room + MESSAGE_STANDS;
  const foot = useFoot(listRef, covered + dock);
  const roomy = foot >= covered + dock;
  const pressed = useRef(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list || scrolled.current === active) {
      return;
    }
    scrolled.current = active;
    const row = list.querySelector(`[data-key="${active}"]`);
    if (row && pressed.current !== active) {
      bringIntoSight(list, row, covered, row === document.activeElement ? "keys" : "never");
    }
    pressed.current = null;
  }, [active, rows, listRef, covered]);
  useEffect(() => {
    const list = listRef.current;
    const row = landed ? list?.querySelector(`[data-key="${landed.key}"]`) : null;
    if (list && row && roomy) {
      bringIntoSight(list, row, covered, "always");
    }
  }, [landed, covered, roomy, listRef]);
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector('[role="treeitem"]:focus-visible');
    if (list && row && covered + dock > 0 && roomy) {
      bringIntoSight(list, row, covered, "keys");
    }
  }, [covered, dock, roomy, listRef]);
  useEditorInSight(listRef, editor, covered);
  useEffect(() => {
    if (asked || bare) {
      setOptions(false);
    }
  }, [asked, bare]);
  const placing = link !== null && link !== void 0;
  const lookOf = lookIn(link);
  const selectedkey = selected === null ? "f" : `c${selected}`;
  const outkey = out === null ? null : `c${out.id}`;
  const waiting = out === null ? null : out.words;
  const dragging = dragged !== null;
  const going = rowsOf(rows, dragged);
  const dragOf = /* @__PURE__ */ __name((index) => ({ goes: index >= going.from && index < going.to, receives: cue?.inside === index }), "dragOf");
  const lineUnder = /* @__PURE__ */ __name((index) => cue?.line?.row === index ? [/* @__PURE__ */ jsxDEV(DropLine, { indent: rowIndent(cue.line.level, narrow), boxed: multiselect }, "dropline", false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
    lineNumber: 903,
    columnNumber: 12
  })] : [], "lineUnder");
  const asks = /* @__PURE__ */ __name((row) => row.kind === "more" && paging.includes(row.id), "asks");
  const insideOf = /* @__PURE__ */ __name((row) => row.kind === "competency" ? inside.get(row.id) ?? 0 : 0, "insideOf");
  const items = [];
  rows.forEach((row, index) => {
    if (editor && editor.replace && editor.key === row.key) {
      items.push(editor.node);
      return;
    }
    items.push(
      /* @__PURE__ */ jsxDEV(
        Row,
        {
          row,
          labels,
          count,
          selected: row.key === selectedkey,
          related: row.key === selectedkey ? relatedcount : null,
          active: row.key === active,
          rtl,
          pagesize,
          busy: asks(row),
          actions,
          display,
          narrow,
          toolsFor,
          menuopen: row.kind !== "more" && menuOpen === row.id,
          term: row.kind === "competency" ? levelTerm(framework.taxonomies, framework.taxonomyfallback, row.level - 1) : "",
          mark: row.kind === "competency" ? marks.get(row.id) ?? null : null,
          findings: row.kind === "more" ? 0 : findings.get(row.id) ?? 0,
          findingwords,
          impact: row.kind !== "more" && impact.has(row.id),
          multiselect,
          picked: row.kind === "competency" && picked.has(row.id),
          inside: insideOf(row),
          placing,
          link: lookOf(row),
          out: row.key === outkey ? waiting : null,
          dragging,
          drag: dragOf(index)
        },
        row.key,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 925,
          columnNumber: 13
        }
      )
    );
    items.push(...lineUnder(index));
    if (row.kind === "competency" && !row.expanded && loading.includes(row.id)) {
      items.push(/* @__PURE__ */ jsxDEV(
        SkeletonRows,
        {
          level: row.level + 1,
          parent: row.key,
          narrow,
          multiselect
        },
        `${row.key}-loading`,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 958,
          columnNumber: 24
        }
      ));
    }
    if (editor && !editor.replace && editor.key === row.key) {
      items.push(editor.node);
    }
  });
  const closeOptions = /* @__PURE__ */ __name((outside) => {
    setOptions(false);
    if (!outside) {
      optionsButton.current?.focus();
    }
  }, "closeOptions");
  return /* @__PURE__ */ jsxDEV(
    "section",
    {
      id: ID,
      className: "local-dimensions-hubv2-outline",
      "aria-labelledby": `${ID}-title`,
      style: {
        [FOOT_PROPERTY]: `calc(0.5rem + ${foot}px)`,
        [COVER_PROPERTY]: `calc(0.5rem + ${covered}px)`,
        [STAND_PROPERTY]: `${standroom}px`
      },
      children: [
        bare ? /* @__PURE__ */ jsxDEV("h3", { id: `${ID}-title`, className: "visually-hidden", children: labels.hubv2_outline }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 984,
          columnNumber: 21
        }) : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-ohead", children: [
          /* @__PURE__ */ jsxDEV("h3", { id: `${ID}-title`, className: "local-dimensions-hubv2-otitle", children: labels.hubv2_outline }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 986,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
              "aria-label": labels.managecompetencies_expandall,
              "data-dim-tip": labels.managecompetencies_expandall,
              disabled: expanding || count === 0,
              onClick: actions.expandAll,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-down", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
                lineNumber: 995,
                columnNumber: 25
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
              lineNumber: 987,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
              "aria-label": labels.managecompetencies_collapseall,
              "data-dim-tip": labels.managecompetencies_collapseall,
              disabled: count === 0,
              onClick: actions.collapseAll,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-up", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
                lineNumber: 1005,
                columnNumber: 25
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
              lineNumber: 997,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              ref: optionsButton,
              type: "button",
              className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
              "aria-label": labels.managecompetencies_displayoptions,
              "data-dim-tip": labels.managecompetencies_displayoptions,
              "aria-haspopup": "menu",
              "aria-expanded": options,
              onClick: () => setOptions((open) => !open),
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-sliders", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
                  lineNumber: 1017,
                  columnNumber: 25
                }),
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
                  lineNumber: 1018,
                  columnNumber: 25
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
              lineNumber: 1007,
              columnNumber: 21
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 985,
          columnNumber: 17
        }),
        options && !bare && optionsButton.current ? /* @__PURE__ */ jsxDEV(
          Menu,
          {
            name: "display",
            label: labels.managecompetencies_displayoptions,
            items: displayItems(labels, display),
            anchor: optionsButton.current,
            pane: null,
            rtl,
            mac,
            onRun: (option) => actions.toggleDisplay(option),
            onClose: closeOptions
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 1023,
            columnNumber: 17
          }
        ) : null,
        notice ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-onotice", children: notice }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 1035,
          columnNumber: 23
        }) : null,
        /* @__PURE__ */ jsxDEV(
          "ul",
          {
            ref: listRef,
            className: `${TREE_CLASSES[dragging ? "dragging" : "still"]}${isMany(rows.length) ? ` ${TREE_MANY}` : ""}`,
            role: "tree",
            "aria-label": framework.shortname,
            "aria-multiselectable": multiselect ? true : void 0,
            "aria-busy": loading.length > 0 || expanding ? true : void 0,
            onKeyDown: actions.onKeyDown,
            onPointerDownCapture: (event) => {
              pressed.current = event.target.closest("[data-key]")?.dataset.key ?? null;
            },
            onFocus: actions.onFocus,
            onBlur: actions.onBlur,
            children: items
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 1036,
            columnNumber: 13
          }
        ),
        empty ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-treeempty", children: empty }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 1052,
          columnNumber: 22
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { ref: stand, className: "local-dimensions-hubv2-treestand", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-messageslot", children: message }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
            lineNumber: 1054,
            columnNumber: 17
          }),
          line,
          legend
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
          lineNumber: 1053,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Outline.tsx",
      lineNumber: 981,
      columnNumber: 9
    }
  );
}, "Outline");
var Outline_default = Outline;
export {
  ID as OUTLINE_ID,
  bandOf,
  Outline_default as default,
  halfFilled
};
//# sourceMappingURL=Outline.dev.js.map
