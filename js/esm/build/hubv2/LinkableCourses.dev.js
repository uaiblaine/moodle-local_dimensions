var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The courses a competency can still be linked to, a row each. One that is linked from here keeps its place and has its outcome in
 * place of the button, so several can be linked and set in a row; its activities are in the other list, a press away.
 *
 * @module     local_dimensions/hubv2/LinkableCourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { memo, useId } from "react";
import { CourseName, LinkButton } from "./CourseActivities";
import { isLinked, neverHappens } from "./courselinks";
import { ListEnd, ListHeads, ListSearch, NoRows, Nothing } from "./ListParts";
import OutcomeSelect, { LinkTrouble, LinkWord } from "./OutcomeSelect";
import { IDLE, shownOutcome } from "./rowwrites";
import { fill } from "./strings";
import { UsageSkeleton } from "./UsageRows";
import { keyOf } from "./uselinks";
const LinkableRow = memo(({ labels, course: { id, name, code, url }, link, writes = IDLE, outcomes, actions, onSee }) => {
  const target = { kind: "course", id };
  const value = shownOutcome(writes, link?.outcome ?? 0);
  const warning = useId();
  const isnever = link !== null && neverHappens(link, value);
  const isending = writes.out?.kind === "remove" || writes.next?.kind === "remove";
  return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkrow", "data-choice": id, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkmain", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkname", children: /* @__PURE__ */ jsxDEV(CourseName, { labels, name, url }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 74,
        columnNumber: 67
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 74,
        columnNumber: 17
      }),
      link ? /* @__PURE__ */ jsxDEV(
        OutcomeSelect,
        {
          outcomes,
          value,
          label: fill(labels.hubv2_links_oncourse_of, name),
          heading: labels.hubv2_links_oncourse,
          fixed: !link.canmanage,
          ending: isending,
          warning: isnever ? warning : void 0,
          onChoose: (next) => actions.onOutcome(target, name, next)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
          lineNumber: 76,
          columnNumber: 21
        }
      ) : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkoutcome local-dimensions-hubv2-linkoutcome--button", children: /* @__PURE__ */ jsxDEV(LinkButton, { labels, name, writes, onLink: () => actions.onLink(target, name) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 81,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 80,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: [
        /* @__PURE__ */ jsxDEV("bdi", { children: code }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
          lineNumber: 85,
          columnNumber: 21
        }),
        link ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linksaved", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
              lineNumber: 89,
              columnNumber: 33
            }),
            labels.hubv2_links_islinked
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
            lineNumber: 88,
            columnNumber: 29
          }),
          isnever ? /* @__PURE__ */ jsxDEV("span", { id: warning, className: "local-dimensions-hubv2-linknever", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
              lineNumber: 93,
              columnNumber: 37
            }),
            labels.hubv2_links_never
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
            lineNumber: 92,
            columnNumber: 33
          }) : null,
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-linksee",
              "aria-label": fill(labels.hubv2_links_see_of, name),
              onClick: () => onSee(id),
              children: labels.hubv2_links_see
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
              lineNumber: 96,
              columnNumber: 29
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
          lineNumber: 87,
          columnNumber: 25
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 84,
        columnNumber: 17
      }),
      link ? /* @__PURE__ */ jsxDEV(LinkWord, { labels, writes }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 103,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 73,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(LinkTrouble, { labels, writes, onAgain: () => actions.onResend(target) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 105,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
    lineNumber: 72,
    columnNumber: 9
  });
});
LinkableRow.displayName = "LinkableRow";
const LinkableCourses = /* @__PURE__ */ __name((props) => {
  const { labels, id, list, linked, writes, outcomes, actions, next, boxRef, onType, onMore, onSee } = props;
  const panel = {
    id: `${id}-list-add`,
    className: "local-dimensions-hubv2-uselist",
    role: "tabpanel",
    tabIndex: 0,
    "aria-labelledby": `${id}-add`
  };
  if (linked.canlink === false) {
    return /* @__PURE__ */ jsxDEV("div", { ref: boxRef, ...panel, children: /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-eye-slash", words: labels.hubv2_links_hiddenfw }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 143,
      columnNumber: 45
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 143,
      columnNumber: 16
    });
  }
  const search = `${id}-search-add`;
  const isreading = list.reading === "first" || list.total === null && !list.failed;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(ListSearch, { id: search, label: labels.hubv2_links_findnew, text: list.typed, onType }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 149,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { ref: boxRef, ...panel, "aria-busy": list.reading ? true : void 0, children: [
      list.rows.length > 0 ? /* @__PURE__ */ jsxDEV(ListHeads, { labels }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 151,
        columnNumber: 41
      }) : null,
      list.rows.length > 0 ? /* @__PURE__ */ jsxDEV("ul", { className: "list-unstyled mb-0", "aria-label": labels.hubv2_links_add, children: list.rows.map((course) => /* @__PURE__ */ jsxDEV(
        LinkableRow,
        {
          labels,
          course,
          outcomes,
          actions,
          link: isLinked(linked, course.id) ? linked.links[course.id] : null,
          onSee,
          writes: writes[keyOf({ kind: "course", id: course.id })]
        },
        course.id,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
          lineNumber: 155,
          columnNumber: 29
        }
      )) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 153,
        columnNumber: 21
      }) : null,
      isreading ? /* @__PURE__ */ jsxDEV(UsageSkeleton, { labels, lines: 6 }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 161,
        columnNumber: 30
      }) : null,
      !isreading && !list.failed && list.rows.length === 0 && next === 0 ? /* @__PURE__ */ jsxDEV(NoRows, { labels, query: list.query, words: labels.hubv2_links_nochoice, onClear: () => {
        onType("");
        document.getElementById(search)?.focus();
      } }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 163,
        columnNumber: 21
      }) : null,
      isreading ? null : /* @__PURE__ */ jsxDEV(ListEnd, { labels, reading: list.reading, failed: list.failed, next, onMore }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
        lineNumber: 169,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
      lineNumber: 150,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkableCourses.tsx",
    lineNumber: 148,
    columnNumber: 9
  });
}, "LinkableCourses");
var LinkableCourses_default = LinkableCourses;
export {
  LinkableCourses_default as default
};
//# sourceMappingURL=LinkableCourses.dev.js.map
