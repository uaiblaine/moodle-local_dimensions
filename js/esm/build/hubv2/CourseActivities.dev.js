var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What a linked course shows once it is open: what it lacks for its outcome to happen, its linked activities with what completing
 * each does, and the ones that can be linked.
 *
 * The search of the activities is in the page: all of a course's are here. Escape closes it before the window, which does it by
 * its button (LinksWindow.tsx). An activity that is linked goes up into the list, and the focus to the next that can be. The list
 * may be out of sight by then, so the search says what was linked last.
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
import { useRested } from "./userested";
const OutLink = /* @__PURE__ */ __name(({ labels, href, tabIndex, onFollow, children }) => /* @__PURE__ */ jsxDEV(
  "a",
  {
    href,
    target: "_blank",
    rel: "noopener noreferrer",
    tabIndex,
    className: "local-dimensions-hubv2-linkout",
    onClick: onFollow,
    children: [
      children,
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 71,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
        " ",
        labels["core:opensinnewwindow"]
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 72,
        columnNumber: 9
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 68,
    columnNumber: 5
  }
), "OutLink");
const CourseName = /* @__PURE__ */ __name(({ labels, name, url, tabIndex }) => url === "" ? /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 85,
  columnNumber: 7
}) : /* @__PURE__ */ jsxDEV(OutLink, { labels, href: url, tabIndex, children: /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 85,
  columnNumber: 83
}) }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 85,
  columnNumber: 27
}), "CourseName");
const Never = /* @__PURE__ */ __name(({ labels, id, url, onFollow }) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linktrouble", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 95,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { id, children: labels.hubv2_links_rulemissing }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 96,
    columnNumber: 9
  }),
  url ? /* @__PURE__ */ jsxDEV(OutLink, { labels, href: url, onFollow, children: labels.hubv2_links_setrule }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 97,
    columnNumber: 16
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 94,
  columnNumber: 5
}), "Never");
const ActivityRow = /* @__PURE__ */ __name(({ labels, course, activity, writes = IDLE, outcomes, actions }) => {
  const { id, name, type, canmanage, gone } = activity;
  const target = { kind: "activity", id, course };
  const value = shownOutcome(writes, activity.outcome);
  const isending = writes.out?.kind === "remove" || writes.next?.kind === "remove";
  const warning = useId();
  const isnever = neverHappens(activity, value);
  return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkactivity", "data-activity": id, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkmain", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkactivity-name", children: /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 119,
        columnNumber: 76
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 119,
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
          warning: isnever ? warning : void 0,
          onChoose: (next) => actions.onOutcome(target, name, next)
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 121,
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
            lineNumber: 129,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 126,
          columnNumber: 21
        }
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: type }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 132,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(LinkWord, { labels, writes }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 133,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 118,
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
        lineNumber: 135,
        columnNumber: 13
      }
    ),
    !gone && isnever ? /* @__PURE__ */ jsxDEV(Never, { labels, id: warning, url: activity.editurl, onFollow: actions.onFollow }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 138,
      columnNumber: 19
    }) : null,
    !gone && activity.shared > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
      /* @__PURE__ */ jsxDEV("span", { children: fillCount(labels, "hubv2_links_shared", activity.shared) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 141,
        columnNumber: 21
      }),
      activity.competenciesurl ? /* @__PURE__ */ jsxDEV(OutLink, { labels, href: activity.competenciesurl, onFollow: actions.onFollow, children: labels.hubv2_links_opencompetencies }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 143,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 140,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 117,
    columnNumber: 9
  });
}, "ActivityRow");
const Offers = /* @__PURE__ */ __name(({ labels, course, opened: { available, linked }, writes, actions: { onLink, onResend, onSay } }) => {
  const [text, setText] = useState("");
  const [asked, setAsked] = useState([]);
  const made = asked.filter(({ id }) => linked.some((one) => one.id === id && !one.gone)).at(-1);
  const box = useRef(null);
  useEffect(() => {
    box.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const { shown, more } = offered(available, text);
  const label = fill(labels.hubv2_links_findactivity, course.name);
  const nomatch = fill(labels.hubv2_usage_nomatch, text.trim());
  const told = useRef("");
  useRested(text, () => {
    if (text.trim() !== told.current) {
      told.current = text.trim();
      const count = shown.length + more;
      onSay(count === 0 ? nomatch : fillCount(labels, "hubv2_searchresults", count));
    }
  });
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-linkoffers", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usefield", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 186,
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
          lineNumber: 187,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 185,
      columnNumber: 13
    }),
    made ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkmade", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-check", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 194,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("span", { children: fill(labels.hubv2_links_made, made.name) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 194,
        columnNumber: 69
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 193,
      columnNumber: 17
    }) : null,
    shown.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: nomatch }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 197,
      columnNumber: 35
    }) : null,
    /* @__PURE__ */ jsxDEV("ul", { className: "list-unstyled mb-0", children: shown.map(({ id, name, type }) => {
      const target = { kind: "activity", id, course: course.id };
      const own = writes[keyOf(target)];
      return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-linkoffer", "data-offer": id, children: [
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkoffer-name", children: [
          /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
            lineNumber: 205,
            columnNumber: 33
          }),
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linkmeta", children: type }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
            lineNumber: 205,
            columnNumber: 51
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 204,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(LinkButton, { labels, name, writes: own, onLink: () => {
          setAsked([...asked, { id, name }]);
          onLink(target, name);
        } }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 207,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(LinkTrouble, { labels, writes: own, onAgain: () => onResend(target) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 211,
          columnNumber: 29
        })
      ] }, id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 203,
        columnNumber: 25
      });
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 198,
      columnNumber: 13
    }),
    more > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: fill(labels.hubv2_links_moreactivities, String(more)) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 217,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 184,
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
    onKeyDown: (event) => {
      if (event.repeat && event.key === "Enter") {
        event.preventDefault();
      }
    },
    onClick: (event) => {
      if (!writes?.out && event.detail < 2) {
        onLink();
      }
    },
    children: [
      writes?.out ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 248,
        columnNumber: 24
      }) : null,
      labels.hubv2_links_link
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 236,
    columnNumber: 5
  }
), "LinkButton");
const Unread = /* @__PURE__ */ __name(({ labels, onAgain }) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linktrouble", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 261,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_unread_activities }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 262,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", "data-control": "reopen", onClick: onAgain, children: labels.hubv2_insights_retry }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 263,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 260,
  columnNumber: 5
}), "Unread");
const NoneLinked = /* @__PURE__ */ __name(({ labels, opened: { canmanage, available } }) => /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
  /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_noactivity }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 277,
    columnNumber: 9
  }),
  canmanage && available.length === 0 ? /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_links_nonehere }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 278,
    columnNumber: 48
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
  lineNumber: 276,
  columnNumber: 5
}), "NoneLinked");
const CourseActivities = /* @__PURE__ */ __name(({ labels, id, course, warning, opened, writes, outcomes, actions }) => {
  const [finding, setFinding] = useState(false);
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
      lineNumber: 306,
      columnNumber: 40
    }),
    warning !== void 0 ? /* @__PURE__ */ jsxDEV(Never, { labels, id: warning, url: course.completionurl, onFollow: actions.onFollow }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 308,
      columnNumber: 19
    }) : null,
    course.completes ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: labels.hubv2_links_ruleset }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 309,
      columnNumber: 33
    }) : null,
    opened.status === "loading" ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 312,
        columnNumber: 21
      }),
      labels["core:loading"]
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 311,
      columnNumber: 17
    }) : null,
    opened.status === "failed" || opened.old ? /* @__PURE__ */ jsxDEV(Unread, { labels, onAgain: () => actions.onReopen(course.id) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 316,
      columnNumber: 19
    }) : null,
    opened.status === "ready" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkheads", children: [
        /* @__PURE__ */ jsxDEV("span", { id: heading, children: labels.hubv2_links_activities }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 320,
          columnNumber: 25
        }),
        opened.linked.length > 0 ? /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: labels.hubv2_links_onactivity }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 321,
          columnNumber: 53
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 319,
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
          lineNumber: 326,
          columnNumber: 33
        }
      )) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 324,
        columnNumber: 25
      }) : /* @__PURE__ */ jsxDEV(NoneLinked, { labels, opened }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 331,
        columnNumber: 25
      }),
      canadd ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-sm btn-outline-secondary local-dimensions-hubv2-linkadd",
          "data-control": "addactivity",
          "aria-expanded": finding,
          onClick: () => setFinding(!finding),
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
              lineNumber: 335,
              columnNumber: 29
            }),
            labels.hubv2_links_addactivity
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
          lineNumber: 333,
          columnNumber: 25
        }
      ) : null,
      opened.canmanage && !canadd && opened.linked.length > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linkfact", children: labels.hubv2_links_noneleft }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 339,
        columnNumber: 27
      }) : null,
      canadd && finding ? /* @__PURE__ */ jsxDEV(Offers, { labels, course, opened, writes, actions }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
        lineNumber: 341,
        columnNumber: 25
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
      lineNumber: 318,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/CourseActivities.tsx",
    lineNumber: 305,
    columnNumber: 9
  });
}, "CourseActivities");
var CourseActivities_default = CourseActivities;
export {
  CourseName,
  LinkButton,
  CourseActivities_default as default
};
//# sourceMappingURL=CourseActivities.dev.js.map
