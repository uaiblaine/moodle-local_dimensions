var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The competencies of the open template, in the middle of the Learning plans tab: in the plan's order, where they are dragged and
 * moved by key, or under their structures, where they are only looked at; and under each that is open its courses.
 *
 * What a row does, by a press or by a key, is asked of commands.ts first, so that no key does what the menu refuses.
 *
 * @module     local_dimensions/plans/Competencies
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useId, useLayoutEffect, useRef } from "react";
import { DropLine } from "../hubv2/DragLayer";
import { fill } from "../hubv2/strings";
import { EDITS, STEPS, actionState, competencyItem, keyCommand } from "./commands";
import CompetencyRow, { mainStructure } from "./CompetencyRow";
import CourseRows from "./CourseRows";
import { competencyOf, endOf, isUnder, keysUnder } from "./courses";
import { useRowDrag } from "./RowDrag";
import { byStructure } from "./structures";
const CLEAR = 8;
const LINE_FROM = "0.5rem";
const ROWS = {
  still: "local-dimensions-plans-rows",
  dragging: "local-dimensions-plans-rows local-dimensions-plans-rows--dragging"
};
const Under = /* @__PURE__ */ __name(({ structure: { name, count, parts }, row }) => {
  const named = useId();
  const all = /* @__PURE__ */ __name((rows) => rows.map((competency) => /* @__PURE__ */ jsxDEV(Fragment2, { children: row(competency) }, competency.id, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
    lineNumber: 69,
    columnNumber: 34
  })), "all");
  return /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-labelledby": named, className: "local-dimensions-plans-structure", children: [
    /* @__PURE__ */ jsxDEV("div", { id: named, className: "local-dimensions-plans-structurename", children: [
      /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
        lineNumber: 73,
        columnNumber: 17
      }),
      " ",
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-count", children: count }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
        lineNumber: 73,
        columnNumber: 35
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
      lineNumber: 72,
      columnNumber: 13
    }),
    parts.map(({ parentid, path, rows }) => path === "" ? /* @__PURE__ */ jsxDEV(Fragment2, { children: all(rows) }, parentid, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
      lineNumber: 75,
      columnNumber: 67
    }) : /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-labelledby": `${named}-${parentid}`, children: [
      /* @__PURE__ */ jsxDEV("div", { id: `${named}-${parentid}`, className: "local-dimensions-plans-structurepath", title: path, children: path }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
        lineNumber: 77,
        columnNumber: 21
      }),
      all(rows)
    ] }, parentid, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
      lineNumber: 76,
      columnNumber: 17
    }))
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
    lineNumber: 71,
    columnNumber: 9
  });
}, "Under");
const Competencies = /* @__PURE__ */ __name((props) => {
  const { labels, state, plans, stop, pane, menu, coarse, stacked, rtl, actions, order, by, courses, onGoing, drawn } = props;
  const { detail, waiting } = drawn;
  const main = mainStructure(detail.competencies);
  const act = /* @__PURE__ */ __name((action, id) => {
    if (!waiting && actionState(action, competencyItem(detail, id, by)) === "enabled") {
      actions.competency(action, id);
    }
  }, "act");
  const describe = /* @__PURE__ */ __name((id) => {
    if (!waiting) {
      plans.describe(id);
    }
  }, "describe");
  const drag = useRowDrag({ labels, drawn, pane, rtl, order, by, describe });
  const dragging = drag.dragged !== null;
  const line = /* @__PURE__ */ jsxDEV(DropLine, { indent: LINE_FROM, boxed: false }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
    lineNumber: 120,
    columnNumber: 18
  });
  const ask = /* @__PURE__ */ __name((id, anchor, at) => {
    if (!waiting) {
      actions.menu({ kind: "competency", id, anchor, ...at ? { at } : {} });
    }
  }, "ask");
  const isOpen = /* @__PURE__ */ __name((competency) => courses.opened.includes(competency.id) && endOf(detail.courseaccess, competency)?.kind === "some", "isOpen");
  const walkCourses = /* @__PURE__ */ __name((command, key) => {
    const id = competencyOf(key);
    const competency = detail.competencies.find((one) => one.id === id);
    const open = competency !== void 0 && isOpen(competency);
    if (command === "back") {
      if (isUnder(key)) {
        stop.focus(String(id));
      } else if (open) {
        courses.toggle(id, false);
      } else {
        actions.out();
      }
    } else if (open) {
      keysUnder(id, courses.lists[id]).slice(0, 1).forEach(stop.focus);
    } else if (competency && !waiting && endOf(detail.courseaccess, competency)?.kind === "some") {
      courses.toggle(id, true);
    }
  }, "walkCourses");
  const onKey = /* @__PURE__ */ __name((event) => {
    const row = event.target.closest('[role="treeitem"]');
    const key = row?.dataset.key ?? "";
    const command = keyCommand(event, isUnder(key) ? "courses" : "competencies", rtl);
    if (!row || command === "undo" || command === "keys") {
      return;
    }
    if (command === null) {
      stop.walk(event);
      return;
    }
    event.preventDefault();
    const id = Number(key);
    if (command === "courses" || command === "back") {
      walkCourses(command, key);
    } else if (command === "follow") {
      row.querySelector("a[href], button")?.click();
    } else if (command === "select") {
      describe(id);
    } else if (command === "menu") {
      ask(id, row);
    } else if (command === "out") {
      if (event.key === "Escape") {
        event.stopPropagation();
        plans.describe(null);
      }
      actions.out();
    } else if (command !== "held" && command !== "into") {
      if (by === "structure" && STEPS.includes(command) && !event.repeat && actionState(command, competencyItem(detail, id, by)) === "disabled") {
        actions.notinplan();
      }
      act(command, id);
    }
  }, "onKey");
  const drawnby = useRef(by);
  useLayoutEffect(() => {
    const box = pane.current;
    if (drawnby.current === by || !box) {
      return;
    }
    drawnby.current = by;
    const row = [...box.querySelectorAll('[role="treeitem"]')].find(({ dataset }) => dataset.key === stop.active);
    if (row) {
      const [inside, own] = [box.getBoundingClientRect(), row.getBoundingClientRect()];
      box.scrollTop += Math.min(0, own.top - inside.top - CLEAR) || Math.max(0, own.bottom - inside.bottom + CLEAR);
    }
  }, [by, pane, stop.active]);
  const rowOf = /* @__PURE__ */ __name((competency, foreign) => {
    const { id } = competency;
    const end = endOf(detail.courseaccess, competency);
    const open = isOpen(competency);
    return /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV(
        CompetencyRow,
        {
          labels,
          competency,
          foreign,
          item: competencyItem(detail, id, by),
          selected: state.competency === id,
          active: stop.active === String(id),
          usable: !waiting,
          menuopen: menu?.kind === "competency" && menu.id === id,
          coarse,
          stacked,
          rtl,
          grips: drag.offered,
          dragging,
          inhand: drag.dragged === id,
          onGrab: drag.press,
          end,
          open,
          onPress: describe,
          onDouble: () => act(EDITS.competencies, id),
          onContext: (key, event) => {
            event.preventDefault();
            const { left, top } = event.currentTarget.getBoundingClientRect();
            event.currentTarget.focus({ preventScroll: true });
            ask(key, event.currentTarget, { x: event.clientX - left, y: event.clientY - top });
          },
          onTool: (key, action, event) => {
            event.currentTarget.closest('[role="treeitem"]')?.focus({ preventScroll: true });
            if (action === "menu") {
              ask(key, event.currentTarget);
            } else {
              if (action === "remove") {
                onGoing(event);
              }
              act(action, key);
            }
          },
          onEnd: (key, event) => {
            event.currentTarget.parentElement?.focus({ preventScroll: true });
            if (end?.kind === "none") {
              act("links", key);
            } else if (!waiting) {
              courses.toggle(key);
            }
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
          lineNumber: 237,
          columnNumber: 17
        }
      ),
      open ? /* @__PURE__ */ jsxDEV(
        CourseRows,
        {
          labels,
          competency,
          list: courses.lists[id],
          active: stop.active,
          onRetry: () => courses.retry(id),
          onAll: () => {
            if (!waiting) {
              actions.uses(id);
            }
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
          lineNumber: 271,
          columnNumber: 21
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
      lineNumber: 236,
      columnNumber: 13
    });
  }, "rowOf");
  const rows = /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: pane,
      role: "tree",
      "aria-label": fill(labels.hubplans_competencies, detail.template.shortname),
      className: ROWS[dragging ? "dragging" : "still"],
      onFocus: stop.onFocus,
      onBlur: stop.onBlur,
      onKeyDown: onKey,
      children: [
        drag.line === -1 ? line : null,
        by === "plan" ? detail.competencies.map((competency, index) => /* @__PURE__ */ jsxDEV(Fragment2, { children: [
          rowOf(competency, competency.frameworkid !== main),
          drag.line === index ? line : null
        ] }, competency.id, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
          lineNumber: 287,
          columnNumber: 17
        })) : byStructure(detail.competencies).map((structure) => /* @__PURE__ */ jsxDEV(Under, { structure, row: (competency) => rowOf(competency, false) }, structure.frameworkid, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
          lineNumber: 292,
          columnNumber: 17
        }))
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
      lineNumber: 282,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    rows,
    drag.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/Competencies.tsx",
    lineNumber: 296,
    columnNumber: 12
  });
}, "Competencies");
var Competencies_default = Competencies;
export {
  Competencies_default as default
};
//# sourceMappingURL=Competencies.dev.js.map
