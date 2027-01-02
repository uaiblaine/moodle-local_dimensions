var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The courses of a competency, under its row: the second level of the tree. Each row has one thing in it, a link or a button, which
 * the keyboard presses by the row's own Enter: none of them is a stop of the Tab key.
 *
 * What could not be read is said here, with the way to ask again, and is never "no course". The grey lines of a wait come after a
 * moment, or every row that is opened would flicker.
 *
 * @module     local_dimensions/plans/CourseRows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { CourseName } from "../hubv2/CourseActivities";
import { ownsPress } from "../hubv2/gestures";
import { fill } from "../hubv2/strings";
import { useSlowly } from "../hubv2/useslowly";
import { AGAIN, ALL, NO_COURSES, keyUnder, keysUnder } from "./courses";
const GREY = 3;
const Under = /* @__PURE__ */ __name(({ id, at, of, active, children }) => /* @__PURE__ */ jsxDEV(
  "div",
  {
    role: "treeitem",
    "data-key": id,
    tabIndex: active === id ? 0 : -1,
    "aria-level": 2,
    "aria-posinset": at,
    "aria-setsize": of,
    className: "local-dimensions-plans-course",
    onClick: (event) => {
      if (!ownsPress(event.target)) {
        event.currentTarget.focus({ preventScroll: true });
      }
    },
    children
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
    lineNumber: 58,
    columnNumber: 5
  }
), "Under");
const Course = /* @__PURE__ */ __name(({ labels, course: { name, code, url, hidden }, twin }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-coursename", children: /* @__PURE__ */ jsxDEV(CourseName, { labels, name, url, tabIndex: -1 }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
    lineNumber: 78,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
    lineNumber: 77,
    columnNumber: 9
  }),
  twin ? /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-plans-coursecode", children: code }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
    lineNumber: 80,
    columnNumber: 17
  }) : null,
  hidden ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
      lineNumber: 83,
      columnNumber: 17
    }),
    labels.hubv2_links_hidden
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
    lineNumber: 82,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
  lineNumber: 76,
  columnNumber: 5
}), "Course");
const CourseRows = /* @__PURE__ */ __name((props) => {
  const { labels, competency: { id, shortname, coursecount }, list = NO_COURSES, active, onAll, onRetry } = props;
  const { status, rows } = list;
  const grey = useSlowly(status === "reading" && rows.length === 0 ? labels.hubv2_usage_loading : "") !== "";
  const keys = keysUnder(id, list);
  const names = rows.map(({ name }) => name);
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "group",
      "data-after": id,
      "aria-label": fill(labels.hubplans_courses_open, shortname),
      className: "local-dimensions-plans-courses",
      children: [
        keys.map((key, index) => {
          const course = rows[index];
          return /* @__PURE__ */ jsxDEV(Under, { id: key, at: index + 1, of: keys.length, active, children: [
            course && key === keyUnder(id, course.id) ? /* @__PURE__ */ jsxDEV(
              Course,
              {
                labels,
                course,
                twin: names.filter((name) => name === course.name).length > 1
              },
              void 0,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                lineNumber: 109,
                columnNumber: 31
              }
            ) : null,
            key === keyUnder(id, AGAIN) ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation local-dimensions-plans-courseslost", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                lineNumber: 114,
                columnNumber: 33
              }),
              /* @__PURE__ */ jsxDEV("span", { children: labels.hubplans_courses_failed }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                lineNumber: 115,
                columnNumber: 33
              }),
              /* @__PURE__ */ jsxDEV(
                "button",
                {
                  type: "button",
                  tabIndex: -1,
                  className: "local-dimensions-hubv2-quiet",
                  "aria-disabled": status === "again" ? true : void 0,
                  onClick: onRetry,
                  children: [
                    status === "again" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                      lineNumber: 119,
                      columnNumber: 43
                    }) : null,
                    labels.hubv2_insights_retry
                  ]
                },
                void 0,
                true,
                {
                  fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                  lineNumber: 116,
                  columnNumber: 33
                }
              )
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
              lineNumber: 113,
              columnNumber: 29
            }) : null,
            key === keyUnder(id, ALL) ? /* @__PURE__ */ jsxDEV(
              "button",
              {
                type: "button",
                tabIndex: -1,
                className: "local-dimensions-hubv2-quiet",
                "aria-haspopup": "dialog",
                onClick: onAll,
                children: [
                  labels.hubplans_courses_all,
                  /* @__PURE__ */ jsxDEV("i", { className: "fa-regular fa-window-maximize", "aria-hidden": "true" }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                    lineNumber: 127,
                    columnNumber: 62
                  })
                ]
              },
              void 0,
              true,
              {
                fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
                lineNumber: 125,
                columnNumber: 29
              }
            ) : null
          ] }, key, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
            lineNumber: 107,
            columnNumber: 21
          });
        }),
        grey ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-coursessk local-dimensions-sk", "aria-hidden": "true", "aria-busy": "true", children: Array.from({ length: Math.min(GREY, coursecount ?? 1) }, (_, index) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block local-dimensions-hubv2-sk-line" }, index, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
          lineNumber: 136,
          columnNumber: 25
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
          lineNumber: 134,
          columnNumber: 17
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/CourseRows.tsx",
      lineNumber: 102,
      columnNumber: 9
    }
  );
}, "CourseRows");
var CourseRows_default = CourseRows;
export {
  CourseRows_default as default
};
//# sourceMappingURL=CourseRows.dev.js.map
