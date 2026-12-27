var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What a linked course shows once it is open: what it lacks for its outcome to happen, the way to it, its linked activities with
 * what completing each does, and the ones that can be linked.
 *
 * The search of the activities is in the page: all of a course's are here. Escape in it closes it, and not the window. An activity
 * that is linked goes up into the list, and the focus to the next that can be (LinksWindow.tsx).
 *
 * @module     local_dimensions/hubv2/CourseActivities
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { neverHappens, offered } from "./courselinks";
import OutcomeSelect, { LinkTrouble, LinkWord } from "./OutcomeSelect";
import { IDLE, shownOutcome } from "./rowwrites";
import { fill, fillCount } from "./strings";
import { keyOf } from "./uselinks";
const OutLink = /* @__PURE__ */ __name(({ labels, href, onFollow, children }) => /* @__PURE__ */ jsxDEV("a", { href, target: "_blank", rel: "noopener noreferrer", className: "local-dimensions-hubv2-linkout", onClick: onFollow, children: [
  children,
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 67,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
    " ",
    labels["core:opensinnewwindow"]
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 68,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 65,
  columnNumber: 5
}), "OutLink");
const Never = /* @__PURE__ */ __name(({ labels, url, onFollow }) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linktrouble", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 80,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_rulemissing }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 81,
    columnNumber: 9
  }),
  url ? /* @__PURE__ */ jsxDEV(OutLink, { labels, href: url, onFollow, children: labels.hubv2_links_setrule }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 82,
    columnNumber: 16
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 79,
  columnNumber: 5
}), "Never");
const ActivityRow = /* @__PURE__ */ __name(({ labels, course, activity, writes = IDLE, outcomes, actions }) => {
  const { id, name, type, canmanage, gone } = activity;
  const target = { kind: "activity", id, course };
  const value = shownOutcome(writes, activity.outcome);
  const isending = writes.out?.kind === "remove" || writes.next?.kind === "remove";
  return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkactivity", "data-activity": id, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkmain", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkactivity-name", children: /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 102,
        columnNumber: 76
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 102,
        columnNumber: 17
      }),
      gone ? null : /* @__PURE__ */ jsxDEV(
        OutcomeSelect,
        {
          outcomes,
          value,
          label: fill(labels.hubv2_links_onactivity_of, name),
          heading: labels.hubv2_links_onactivity,
          fixed: !canmanage,
          ending: isending,
          onChoose: (next) => actions.onOutcome(target, name, next)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 104,
          columnNumber: 21
        }
      ),
      gone || !canmanage ? null : /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-iconbtn",
          "aria-disabled": isending ? true : void 0,
          "aria-label": fill(labels.hubv2_links_remove_of, name),
          title: labels.hubv2_links_remove,
          onClick: () => actions.onRemove(target, name),
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
            lineNumber: 112,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 109,
          columnNumber: 21
        }
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: type }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 115,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(LinkWord, { labels, writes }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 116,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 101,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      LinkTrouble,
      {
        labels,
        writes: gone ? { ...writes, told: { kind: "gone" } } : writes,
        onAgain: () => actions.onResend(target)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 118,
        columnNumber: 13
      }
    ),
    !gone && neverHappens(activity, value) ? /* @__PURE__ */ jsxDEV(Never, { labels, url: activity.editurl, onFollow: actions.onFollow }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 121,
      columnNumber: 19
    }) : null,
    !gone && activity.shared > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
      /* @__PURE__ */ jsxDEV("span", { children: fillCount(labels, "hubv2_links_shared", activity.shared) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 124,
        columnNumber: 21
      }),
      activity.competenciesurl ? /* @__PURE__ */ jsxDEV(OutLink, { labels, href: activity.competenciesurl, onFollow: actions.onFollow, children: labels.hubv2_links_opencompetencies }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 126,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 123,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 100,
    columnNumber: 9
  });
}, "ActivityRow");
const Offers = /* @__PURE__ */ __name(({ labels, course, available, writes, onLink, onResend, onClose }) => {
  const [text, setText] = useState("");
  const box = useRef(null);
  useEffect(() => {
    box.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const { shown, more } = offered(available, text);
  const label = fill(labels.hubv2_links_findactivity, course.name);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-linkoffers", onKeyDown, children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usefield", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 169,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          type: "search",
          className: "form-control form-control-sm",
          autoComplete: "off",
          maxLength: 100,
          value: text,
          "data-region": "offer-field",
          "aria-label": label,
          placeholder: label,
          autoFocus: true,
          onChange: (event) => setText(event.target.value)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 170,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 168,
      columnNumber: 13
    }),
    shown.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", role: "status", children: fill(labels.hubv2_usage_nomatch, text.trim()) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 176,
      columnNumber: 17
    }) : null,
    /* @__PURE__ */ jsxDEV("ul", { className: "list-unstyled mb-0", children: shown.map(({ id, name, type }) => {
      const target = { kind: "activity", id, course: course.id };
      const own = writes[keyOf(target)];
      return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkoffer", "data-offer": id, children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkoffer-name", children: [
          /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
            lineNumber: 185,
            columnNumber: 33
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: type }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
            lineNumber: 185,
            columnNumber: 51
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 184,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(LinkButton, { labels, name, writes: own, onLink: () => onLink(target, name) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 187,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(LinkTrouble, { labels, writes: own, onAgain: () => onResend(target) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 188,
          columnNumber: 29
        })
      ] }, id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 183,
        columnNumber: 25
      });
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 178,
      columnNumber: 13
    }),
    more > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: fill(labels.hubv2_links_moreactivities, String(more)) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 194,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 167,
    columnNumber: 9
  });
}, "Offers");
const LinkButton = /* @__PURE__ */ __name(({ labels, name, writes, onLink }) => writes?.told?.kind === "unknown" ? null : /* @__PURE__ */ jsxDEV(
  "button",
  {
    type: "button",
    className: "btn btn-sm btn-outline-secondary",
    "data-control": "link",
    "aria-disabled": writes?.out ? true : void 0,
    "aria-label": fill(labels.hubv2_links_link_of, name),
    onClick: writes?.out ? void 0 : onLink,
    children: [
      writes?.out ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 213,
        columnNumber: 24
      }) : null,
      labels.hubv2_links_link
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 210,
    columnNumber: 5
  }
), "LinkButton");
const CourseActivities = /* @__PURE__ */ __name(({ labels, id, course, outcome, opened, writes, outcomes, actions }) => {
  const [finding, setFinding] = useState(false);
  const add = useRef(null);
  const heading = useId();
  const canadd = opened.canmanage && opened.available.length > 0;
  const isover = opened.status === "ready" && !canadd;
  useEffect(() => {
    if (isover) {
      setFinding(false);
    }
  }, [isover]);
  return /* @__PURE__ */ jsxDEV("div", { id, className: "local-dimensions-hubv2-linkinside", children: [
    course.canmanage ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: labels.hubv2_links_locked }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 243,
      columnNumber: 40
    }),
    neverHappens(course, outcome) ? /* @__PURE__ */ jsxDEV(Never, { labels, url: course.completionurl, onFollow: actions.onFollow }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 245,
      columnNumber: 19
    }) : null,
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
      course.completes ? /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_ruleset }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 247,
        columnNumber: 37
      }) : null,
      course.url ? /* @__PURE__ */ jsxDEV(OutLink, { labels, href: course.url, children: labels.hubv2_links_open }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 248,
        columnNumber: 31
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 246,
      columnNumber: 13
    }),
    opened.status === "loading" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 252,
        columnNumber: 21
      }),
      labels["core:loading"]
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 251,
      columnNumber: 17
    }) : null,
    opened.status === "failed" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linktrouble", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 257,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_unread_activities }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 258,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-sm btn-outline-secondary",
          "data-control": "reopen",
          onClick: () => actions.onReopen(course.id),
          children: labels.hubv2_insights_retry
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 259,
          columnNumber: 21
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 256,
      columnNumber: 17
    }) : null,
    opened.status === "ready" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkheads", children: [
        /* @__PURE__ */ jsxDEV("span", { id: heading, children: labels.hubv2_links_activities }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 268,
          columnNumber: 25
        }),
        opened.linked.length > 0 ? /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: labels.hubv2_links_onactivity }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 269,
          columnNumber: 53
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 267,
        columnNumber: 21
      }),
      opened.linked.length > 0 ? /* @__PURE__ */ jsxDEV("ul", { className: "list-unstyled mb-0", "aria-labelledby": heading, children: opened.linked.map((activity) => /* @__PURE__ */ jsxDEV(
        ActivityRow,
        {
          labels,
          course: course.id,
          activity,
          writes: writes[keyOf({ kind: "activity", id: activity.id })],
          outcomes,
          actions
        },
        activity.id,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 274,
          columnNumber: 33
        }
      )) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 272,
        columnNumber: 25
      }) : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: labels.hubv2_links_noactivity }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 279,
        columnNumber: 25
      }),
      canadd ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          ref: add,
          type: "button",
          className: "btn btn-sm btn-outline-secondary local-dimensions-hubv2-linkadd",
          "data-control": "addactivity",
          "aria-expanded": finding,
          onClick: () => setFinding(!finding),
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
              lineNumber: 283,
              columnNumber: 29
            }),
            labels.hubv2_links_addactivity
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 281,
          columnNumber: 25
        }
      ) : null,
      opened.canmanage && !canadd && opened.linked.length > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: labels.hubv2_links_noneleft }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 287,
        columnNumber: 27
      }) : null,
      canadd && finding ? /* @__PURE__ */ jsxDEV(
        Offers,
        {
          labels,
          course,
          available: opened.available,
          writes,
          onLink: actions.onLink,
          onResend: actions.onResend,
          onClose: () => {
            setFinding(false);
            add.current?.focus();
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 289,
          columnNumber: 25
        }
      ) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 266,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 242,
    columnNumber: 9
  });
}, "CourseActivities");
var CourseActivities_default = CourseActivities;
export {
  LinkButton,
  CourseActivities_default as default
};
//# sourceMappingURL=CourseActivities.dev.js.map
