var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Link courses and activities": what a competency is linked to and what completing it does, and what else can be linked. A tab
 * for each, which keeps its text, its rows and its scrolling while the window is open.
 *
 * It draws and gives the focus; what is read and written is uselinks.ts's. Every change is saved at once, so nothing waits for a
 * button. What is asked first is what nothing brings back, a removal, and a closing over something nobody knows the end of.
 *
 * The focus never falls on the page's body, where Escape is unheard (heldfocus.ts). What had it is noted by its row and not by the
 * element (linksfocus.ts). One line says what happened, with the name of the course or the activity in it.
 *
 * Whoever sets a course's completion does so in another tab of the browser: what is shown is read again when they are back.
 *
 * @module     local_dimensions/hubv2/LinksWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { notifyError } from "./amd";
import { preview } from "./bulk";
import { PAGE, countsOf, isLinked, shownCourses } from "./courselinks";
import Dialog from "./Dialog";
import { useHeldDialogue } from "./heldfocus";
import * as choices from "./linkables";
import LinkableCourses from "./LinkableCourses";
import LinkedCourses from "./LinkedCourses";
import { drawnIn, inCourse, landing, placeOf } from "./linksfocus";
import { Nothing } from "./ListParts";
import { scrollerOf } from "./listscroll";
import { fill, fillObject } from "./strings";
import Tabs from "./Tabs";
import { keyOf } from "./uselinks";
import { useAnnouncer } from "./useannouncer";
import { useQuestion } from "./usequestion";
import { useRested } from "./userested";
const MORE = '[data-control="more"]';
const choicesShown = /* @__PURE__ */ __name(({ canlink }, { rows }) => canlink === false ? 0 : rows.length, "choicesShown");
const Reach = /* @__PURE__ */ __name(({ words }) => words ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-note local-dimensions-hubv2-linknote", children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
    lineNumber: 105,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
    lineNumber: 106,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
  lineNumber: 104,
  columnNumber: 5
}) : null, "Reach");
const LinksWindow = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, name, session, access, courseoutcomes, moduleoutcomes, note, onClose, onLostFocus } = props;
  const { first = "linked" } = props;
  const id = useId();
  const { linked, linkable, writes, said } = useSyncExternalStore(session.subscribe, session.state);
  const [tab, setTab] = useState(first);
  const heading = useRef(null);
  const linkedlist = useRef(null);
  const addlist = useRef(null);
  const lists = { linked: linkedlist, add: addlist };
  const sentinel = useRef(null);
  const scrolled = useRef({ linked: 0, add: 0 });
  const where = useRef(null);
  const drawn = useRef({ courses: [], activities: {}, offers: {} });
  const want = useRef(null);
  const away = useRef(false);
  const question = useQuestion(labels, () => heading.current?.focus());
  const { words, announce } = useAnnouncer();
  const barred = access.courses === "none";
  const seesall = access.activities === "all";
  useEffect(() => {
    if (!barred) {
      session.start(first);
    }
  }, []);
  const isold = (tab === "linked" ? linked : linkable).stale;
  useEffect(() => {
    if (isold) {
      session.show(tab);
    }
  }, [isold, tab, session]);
  useEffect(() => {
    if (said.words !== "") {
      announce(said.words);
    }
  }, [said, announce]);
  useRested(linked.typed, () => session.find("linked"));
  useRested(linkable.typed, () => session.find("add"));
  useEffect(() => {
    const back = /* @__PURE__ */ __name(() => {
      if (away.current && document.visibilityState === "visible") {
        away.current = false;
        session.again("linked");
      }
    }, "back");
    window.addEventListener("focus", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("focus", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [session]);
  const rows = shownCourses(linked);
  const counts = countsOf(linked);
  const found = choices.countsOf(linkable, (course) => isLinked(linked, course));
  const next = Math.min(PAGE, counts.left);
  const nextchoices = Math.min(choices.PAGE, found.left);
  const canscroll = tab === "linked" && next > 0 && !linked.reading && !linked.failed;
  useEffect(() => {
    const end = sentinel.current;
    if (!end || !canscroll || typeof IntersectionObserver === "undefined") {
      return void 0;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        session.more("linked");
      }
    }, { root: null });
    observer.observe(end);
    return () => observer.disconnect();
  }, [canscroll, rows.length, session]);
  const searchField = /* @__PURE__ */ __name(() => document.getElementById(`${id}-search-${tab}`), "searchField");
  const wantedRow = /* @__PURE__ */ __name(() => {
    const to = want.current;
    if (to?.kind !== "row") {
      return null;
    }
    const box = lists[to.tab].current;
    if ((to.tab === "linked" ? linked : linkable).reading) {
      return box;
    }
    want.current = null;
    return box?.querySelectorAll("[data-course], [data-choice]")[to.at]?.querySelector("button, select") ?? box?.querySelector(MORE) ?? box;
  }, "wantedRow");
  const held = useHeldDialogue((gone) => {
    if (gone.isConnected) {
      return lists[tab].current;
    }
    const row = wantedRow();
    if (row) {
      return row;
    }
    return (where.current && landing(where.current, {
      list: lists[tab].current,
      linked: lists.linked.current,
      before: drawn.current,
      courses: rows.filter((course) => isLinked(linked, course))
    })) ?? (barred ? heading.current : searchField()) ?? lists[tab].current;
  });
  useLayoutEffect(() => {
    const box = scrollerOf(lists[tab].current);
    if (box) {
      box.scrollTop = scrolled.current[tab];
    }
  }, [tab]);
  useLayoutEffect(() => {
    const to = want.current;
    if (to?.kind === "outcome") {
      const target = inCourse(lists.linked.current, to.course, "select") ?? inCourse(lists.linked.current, to.course, '[data-control="course"]');
      if (target && tab === "linked") {
        want.current = null;
        target.focus({ preventScroll: true });
        target.closest("[data-course]")?.scrollIntoView?.({ block: "nearest" });
      }
    } else if (to?.kind === "field" && tab === to.tab) {
      want.current = null;
      searchField()?.focus();
    } else if (to?.kind === "row") {
      const box = lists[to.tab].current;
      const active = document.activeElement;
      const row = wantedRow();
      if (row && (active === box || active === box?.querySelector(MORE))) {
        row.focus();
      }
    }
    drawn.current = drawnIn(lists.linked.current);
  });
  const choose = /* @__PURE__ */ __name((to) => {
    scrolled.current[tab] = scrollerOf(lists[tab].current)?.scrollTop ?? 0;
    setTab(to);
    session.show(to);
  }, "choose");
  const [restarted, researched] = [linked.reading === "first", linkable.reading === "first"];
  useLayoutEffect(() => {
    const box = scrollerOf(lists.linked.current);
    if (restarted && box) {
      box.scrollTop = 0;
    }
  }, [restarted]);
  useLayoutEffect(() => {
    const box = scrollerOf(lists.add.current);
    if (researched && box) {
      box.scrollTop = 0;
    }
  }, [researched]);
  const more = /* @__PURE__ */ __name((from) => {
    const list = from === "linked" ? linked : linkable;
    if (list.reading) {
      return;
    }
    want.current = { kind: "row", tab: from, at: from === "linked" ? rows.length : linkable.rows.length };
    if (list.failed) {
      session.retry(from);
    } else {
      session.more(from);
    }
  }, "more");
  const askRemove = useCallback((target, called) => {
    const kind = target.kind;
    const { out, next: waits } = session.state().writes[keyOf(target)] ?? {};
    if (out?.kind === "remove" || waits?.kind === "remove") {
      return;
    }
    question.ask({
      title: fill(labels[`hubv2_links_remove${kind}_title`], called),
      body: [
        labels[`hubv2_links_remove${kind}`],
        ...kind === "course" && !seesall ? [labels.hubv2_links_removeunseen] : []
      ].join(" "),
      yes: labels.hubv2_links_remove,
      danger: true
    }).then((yes) => yes ? session.remove(target, called) : void 0).catch(notifyError);
  }, [labels, question.ask, seesall, session]);
  const leaving = useRef(false);
  useEffect(() => {
    if (leaving.current && session.unsettled().length === 0) {
      leaving.current = false;
      question.drop();
    }
  }, [writes]);
  const removal = useRef(askRemove);
  removal.current = askRemove;
  const actions = useMemo(() => ({
    onToggle: session.toggle,
    onReopen: session.reopen,
    onLink: session.link,
    onOutcome: session.outcome,
    /**
     * Ask whether to remove it.
     *
     * @param {object} target It.
     * @param {string} called Its name.
     * @returns {void}
     */
    onRemove: /* @__PURE__ */ __name((target, called) => removal.current(target, called), "onRemove"),
    onResend: session.resend,
    /**
     * Note that the person goes to change something elsewhere.
     *
     * @returns {void}
     */
    onFollow: /* @__PURE__ */ __name(() => {
      away.current = true;
    }, "onFollow"),
    onSay: announce
  }), [session, announce]);
  const chooseRef = useRef(choose);
  chooseRef.current = choose;
  const see = useCallback((course) => {
    want.current = { kind: "outcome", course };
    session.lead(course);
    chooseRef.current("linked");
    scrolled.current.linked = 0;
  }, [session]);
  const dismiss = /* @__PURE__ */ __name(() => {
    const names = session.unsettled();
    if (names.length === 0) {
      onClose();
      return;
    }
    const { shown: shown2, more: rest } = preview(names);
    leaving.current = true;
    question.ask({
      title: labels.hubv2_links_leave_title,
      body: fill(
        labels.hubv2_links_leave,
        [...shown2, ...rest > 0 ? [fill(labels.hubv2_bulk_more, String(rest))] : []].join("; ")
      ),
      yes: labels.hubv2_form_leave_button
    }).then((yes) => {
      const isasked = leaving.current;
      leaving.current = false;
      return yes && isasked ? onClose() : void 0;
    }).catch(notifyError);
  }, "dismiss");
  const endOne = /* @__PURE__ */ __name(() => {
    const active = document.activeElement;
    const searches = '[data-control="addactivity"][aria-expanded="true"]';
    const open = tab === "linked" ? [...lists.linked.current?.querySelectorAll(searches) ?? []] : [];
    const own = open.find((button) => button.closest("[data-course]")?.contains(active));
    const field = searchField();
    if (!own && (tab === "linked" ? linked : linkable).typed !== "" && (open.length === 0 || active === field)) {
      session.type(tab, "");
      return true;
    }
    const search = own ?? open.at(-1);
    search?.click();
    own?.focus();
    return search !== void 0;
  }, "endOne");
  const goAdd = /* @__PURE__ */ __name(() => {
    want.current = { kind: "field", tab: "add" };
    choose("add");
  }, "goAdd");
  const listprops = { labels, id, outcomes: courseoutcomes, actions };
  const shown = tab === "linked" ? { shown: counts.shown, total: counts.total } : found;
  const isreading = Boolean(linked.reading || tab === "add" && linkable.reading);
  const isbeginning = (tab === "linked" ? linked : linkable).reading === "first";
  const hascount = !isbeginning && (tab === "linked" ? rows.length : choicesShown(linked, linkable)) > 0;
  const showing = hascount ? `${fillObject(labels.hubv2_usage_shown, { shown: String(shown.shown), total: String(shown.total) })}. ` : "";
  const frame = /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      initialFocus: heading,
      returnTo: "opener",
      onClose: dismiss,
      onEscape: endOne,
      onLostFocus,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin local-dimensions-hubv2-linkswin",
      held: {
        ...held,
        /**
         * Note where the focus is, by its row: the element may be gone with nothing around it.
         *
         * @param {object} event The focus event.
         * @returns {void}
         */
        onFocus: /* @__PURE__ */ __name((event) => {
          where.current = placeOf(event.target);
          held.onFocus(event);
        }, "onFocus")
      },
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-head", children: [
          /* @__PURE__ */ jsxDEV(
            "h2",
            {
              id: `${id}-title`,
              ref: heading,
              tabIndex: -1,
              className: "local-dimensions-hubv2-dialog-title",
              "data-region": "title",
              children: fill(labels.hubv2_links_title, name)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 473,
              columnNumber: 17
            }
          ),
          barred ? null : /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:refresh"],
              title: labels["core:refresh"],
              "aria-disabled": isreading ? true : void 0,
              onClick: isreading ? void 0 : () => session.again(tab),
              children: /* @__PURE__ */ jsxDEV("i", { className: `fa fa-rotate-right${linked.reading === "again" ? " fa-spin" : ""}`, "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
                lineNumber: 479,
                columnNumber: 25
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 476,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:closebuttontitle"],
              onClick: dismiss,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
                lineNumber: 484,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 482,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
          lineNumber: 472,
          columnNumber: 13
        }),
        barred ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-uselist", children: /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-lock", words: labels.hubv2_usage_noaccess_courses }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
          lineNumber: 489,
          columnNumber: 21
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
          lineNumber: 488,
          columnNumber: 17
        }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV(
            Tabs,
            {
              id,
              label: fill(labels.hubv2_links_title, name),
              chosen: tab,
              rtl,
              onChoose: choose,
              panelOf: (key) => `${id}-list-${key}`,
              tabs: [
                { key: "linked", label: labels.hubv2_links_linked, count: linked.whole ?? void 0 },
                { key: "add", label: labels.hubv2_links_add }
              ]
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 493,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkpanel", hidden: tab !== "linked", children: /* @__PURE__ */ jsxDEV(
            LinkedCourses,
            {
              ...listprops,
              linked,
              writes,
              moduleoutcomes,
              seesall,
              next,
              boxRef: lists.linked,
              endRef: sentinel,
              onMore: () => more("linked"),
              onAdd: goAdd,
              onType: (text) => session.type("linked", text)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 499,
              columnNumber: 25
            }
          ) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 498,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-linkpanel", hidden: tab !== "add", children: /* @__PURE__ */ jsxDEV(
            LinkableCourses,
            {
              ...listprops,
              list: linkable,
              linked,
              writes,
              next: nextchoices,
              boxRef: lists.add,
              onMore: () => more("add"),
              onSee: see,
              onType: (text) => session.type("add", text)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
              lineNumber: 504,
              columnNumber: 25
            }
          ) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 503,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV(Reach, { words: note }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 508,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
          lineNumber: 492,
          columnNumber: 17
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usefoot", children: [
          barred ? null : /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: [
            showing,
            labels.hubv2_links_atonce,
            access.courses === "some" ? ` ${labels.hubv2_usage_scoped}` : ""
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 513,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: words }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 517,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: dismiss, children: labels["core:closebuttontitle"] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
            lineNumber: 518,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
          lineNumber: 511,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
      lineNumber: 457,
      columnNumber: 9
    }
  );
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    frame,
    question.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinksWindow.tsx",
    lineNumber: 524,
    columnNumber: 12
  });
}, "LinksWindow");
var LinksWindow_default = LinksWindow;
export {
  LinksWindow_default as default
};
//# sourceMappingURL=LinksWindow.dev.js.map
