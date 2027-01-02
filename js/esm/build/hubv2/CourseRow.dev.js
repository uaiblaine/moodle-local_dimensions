var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * A course a competency is linked to: what opens the row, its name, which leads to the course in another tab, what completing it
 * does, and what removes it. Four stops for the Tab key while it is closed; the ways to its other pages are inside.
 *
 * What can never happen is seen while it is closed, and said whole once it is open. What it holds is brought into sight as it
 * opens, which at the list's end would change nothing one sees but the chevron. One that somebody unlinked meanwhile says so and
 * has nothing to press; it leaves with the next reading.
 *
 * @module     local_dimensions/hubv2/CourseRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo, useEffect, useId, useRef } from "react";
import CourseActivities, { CourseName } from "./CourseActivities";
import { neverHappens } from "./courselinks";
import OutcomeSelect, { LinkTrouble, LinkWord } from "./OutcomeSelect";
import { IDLE, shownOutcome } from "./rowwrites";
import { fill, fillCount } from "./strings";
const CourseFacts = /* @__PURE__ */ __name(({ labels, id, link, seesall, warning }) => /* @__PURE__ */ jsxDEV("span", { id, className: "local-dimensions-hubv2-linkmeta", children: [
  /* @__PURE__ */ jsxDEV("bdi", { children: link.code }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
    lineNumber: 64,
    columnNumber: 9
  }),
  link.count === null ? null : /* @__PURE__ */ jsxDEV("span", { children: link.count > 0 ? fillCount(labels, "hubv2_links_count", link.count) : labels[seesall ? "hubv2_links_whole" : "hubv2_links_noneseen"] }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
    lineNumber: 66,
    columnNumber: 13
  }),
  link.hidden ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: labels.hubv2_links_hidden }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
    lineNumber: 71,
    columnNumber: 24
  }) : null,
  warning !== null ? /* @__PURE__ */ jsxDEV("span", { id: warning, className: "local-dimensions-hubv2-linknever", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
      lineNumber: 74,
      columnNumber: 17
    }),
    labels.hubv2_links_never
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
    lineNumber: 73,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
  lineNumber: 63,
  columnNumber: 5
}), "CourseFacts");
const CourseRow = memo((props) => {
  const { labels, link, opened, own = IDLE, writes, courseoutcomes, moduleoutcomes, seesall, actions } = props;
  const id = useId();
  const { id: course, name, canmanage } = link;
  const target = { kind: "course", id: course };
  const value = shownOutcome(own, link.outcome);
  const row = useRef(null);
  const isshown = opened !== void 0 && opened.status !== "loading";
  const wasshown = useRef(isshown);
  useEffect(() => {
    if (isshown && !wasshown.current && row.current?.contains(document.activeElement)) {
      row.current.scrollIntoView?.({ block: "nearest" });
    }
    wasshown.current = isshown;
  }, [isshown]);
  if (link.gone) {
    return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkrow", "data-course": course, children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkmain", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkname local-dimensions-hubv2-linkname--gone", children: /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 120,
          columnNumber: 109
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 120,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: /* @__PURE__ */ jsxDEV("bdi", { children: link.code }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 121,
          columnNumber: 71
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 121,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
        lineNumber: 119,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(LinkTrouble, { labels, writes: { ...IDLE, told: { kind: "gone" } }, onAgain: () => void 0 }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
        lineNumber: 123,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
      lineNumber: 118,
      columnNumber: 13
    });
  }
  const isending = own.out?.kind === "remove" || own.next?.kind === "remove";
  const warning = neverHappens(link, value) ? `${id}-never` : void 0;
  return /* @__PURE__ */ jsxDEV("li", { ref: row, className: "local-dimensions-hubv2-linkrow", "data-course": course, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkmain", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkname", children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-linktoggle",
            "data-control": "course",
            "aria-expanded": opened !== void 0,
            "aria-controls": opened ? `${id}-inside` : void 0,
            "aria-label": fill(labels.hubv2_links_activities_of, name),
            title: labels.hubv2_links_activities,
            "aria-describedby": `${id}-facts`,
            onClick: () => actions.onToggle(course),
            children: /* @__PURE__ */ jsxDEV(
              "i",
              {
                className: `fa ${opened ? "fa-chevron-down" : "fa-chevron-right"} local-dimensions-hubv2-chevron`,
                "aria-hidden": "true"
              },
              void 0,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
                lineNumber: 137,
                columnNumber: 25
              }
            )
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
            lineNumber: 133,
            columnNumber: 21
          }
        ),
        /* @__PURE__ */ jsxDEV(CourseName, { labels, name, url: link.url }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 140,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
        lineNumber: 132,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        OutcomeSelect,
        {
          outcomes: courseoutcomes,
          value,
          label: fill(labels.hubv2_links_oncourse_of, name),
          heading: labels.hubv2_links_oncourse,
          fixed: !canmanage,
          ending: isending,
          warning,
          onChoose: (next) => actions.onOutcome(target, name, next)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 142,
          columnNumber: 17
        }
      ),
      canmanage ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-iconbtn",
          "aria-disabled": isending ? true : void 0,
          "aria-label": fill(labels.hubv2_links_remove_of, name),
          title: labels.hubv2_links_remove,
          onClick: () => actions.onRemove(target, name),
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
            lineNumber: 149,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 146,
          columnNumber: 21
        }
      ) : null,
      /* @__PURE__ */ jsxDEV(
        CourseFacts,
        {
          labels,
          id: `${id}-facts`,
          link,
          seesall,
          warning: opened ? null : warning ?? null
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
          lineNumber: 152,
          columnNumber: 17
        }
      ),
      /* @__PURE__ */ jsxDEV(LinkWord, { labels, writes: own }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
        lineNumber: 154,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
      lineNumber: 131,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(LinkTrouble, { labels, writes: own, onAgain: () => actions.onResend(target) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
      lineNumber: 156,
      columnNumber: 13
    }),
    opened ? /* @__PURE__ */ jsxDEV(
      CourseActivities,
      {
        labels,
        id: `${id}-inside`,
        course: link,
        warning,
        opened,
        writes: writes ?? {},
        outcomes: moduleoutcomes,
        actions
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
        lineNumber: 158,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseRow.tsx",
    lineNumber: 130,
    columnNumber: 9
  });
});
CourseRow.displayName = "CourseRow";
var CourseRow_default = CourseRow;
export {
  CourseRow_default as default
};
//# sourceMappingURL=CourseRow.dev.js.map
