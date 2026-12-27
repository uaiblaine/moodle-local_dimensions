var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The list of the courses a competency is linked to, with its search: those linked while the window is open first, under a heading
 * of their own, and the pages read of the others.
 *
 * @module     local_dimensions/hubv2/LinkedCourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { countsOf, freshShown, shownCourses } from "./courselinks";
import CourseRow from "./CourseRow";
import { ListEnd, ListHeads, ListSearch, NoRows } from "./ListParts";
import { UsageSkeleton } from "./UsageRows";
import { keyOf } from "./uselinks";
const LinkedCourses = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    id,
    linked,
    writes,
    outcomes,
    moduleoutcomes,
    seesall,
    actions,
    next,
    boxRef,
    endRef,
    onType,
    onMore,
    onAdd
  } = props;
  const isreading = linked.reading === "first" || linked.whole === null && linked.query === "" && !linked.failed;
  const isbare = !isreading && !linked.failed && shownCourses(linked).length === 0 && countsOf(linked).left === 0;
  const search = `${id}-search-linked`;
  const groups = [{ ids: freshShown(linked), label: labels.hubv2_links_now }, { ids: linked.rows, label: labels.hubv2_links_linked }].filter(({ ids }) => ids.length > 0);
  const isparted = freshShown(linked).length > 0;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(ListSearch, { id: search, label: labels.hubv2_links_find, text: linked.typed, onType }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
      lineNumber: 77,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: boxRef,
        id: `${id}-list-linked`,
        className: "local-dimensions-hubv2-uselist",
        role: "tabpanel",
        tabIndex: 0,
        "aria-labelledby": `${id}-linked`,
        "aria-busy": linked.reading ? true : void 0,
        children: [
          groups.length > 0 ? /* @__PURE__ */ jsxDEV(ListHeads, { labels }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 80,
            columnNumber: 38
          }) : null,
          groups.map(({ ids, label }) => /* @__PURE__ */ jsxDEV("div", { children: [
            isparted ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkgroup", "aria-hidden": "true", children: label }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
              lineNumber: 83,
              columnNumber: 37
            }) : null,
            /* @__PURE__ */ jsxDEV("ul", { className: "list-unstyled mb-0", "aria-label": label, children: ids.map((course) => /* @__PURE__ */ jsxDEV(
              CourseRow,
              {
                labels,
                link: linked.links[course],
                opened: linked.open[course],
                own: writes[keyOf({ kind: "course", id: course })],
                writes: linked.open[course] ? writes : null,
                courseoutcomes: outcomes,
                moduleoutcomes,
                seesall,
                actions
              },
              course,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
                lineNumber: 86,
                columnNumber: 33
              }
            )) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
              lineNumber: 84,
              columnNumber: 25
            })
          ] }, label, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 82,
            columnNumber: 21
          })),
          isreading ? /* @__PURE__ */ jsxDEV(UsageSkeleton, { labels, lines: 6 }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 93,
            columnNumber: 30
          }) : null,
          isbare ? /* @__PURE__ */ jsxDEV(NoRows, { labels, query: linked.query, words: labels.central_links_nocourses, onClear: () => {
            onType("");
            document.getElementById(search)?.focus();
          }, children: linked.canlink === false ? null : /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onAdd, children: labels.hubv2_links_add }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 100,
            columnNumber: 29
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 95,
            columnNumber: 21
          }) : null,
          isreading ? null : /* @__PURE__ */ jsxDEV("div", { ref: endRef, children: /* @__PURE__ */ jsxDEV(ListEnd, { labels, reading: linked.reading, failed: linked.failed, next, onMore }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 108,
            columnNumber: 25
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
            lineNumber: 107,
            columnNumber: 21
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
        lineNumber: 78,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkedCourses.tsx",
    lineNumber: 76,
    columnNumber: 9
  });
}, "LinkedCourses");
var LinkedCourses_default = LinkedCourses;
export {
  LinkedCourses_default as default
};
//# sourceMappingURL=LinkedCourses.dev.js.map
