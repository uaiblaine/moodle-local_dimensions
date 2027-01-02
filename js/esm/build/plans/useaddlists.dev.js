var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the window that adds competencies reads: the structures offered, the open levels of each one's tree, and what a text finds.
 *
 * A text of two characters or more is looked for once it has rested, or at once by Enter; until its answer comes what was shown
 * stays. Every tree stays as it was left, with its open branches, while the window is open. An answer goes to the list it was asked
 * for: one that comes after its text was replaced changes nothing of what is shown.
 *
 * @module     local_dimensions/plans/useaddlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { isRefusal, reasonOf } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { PAGE, QUERY_LEAST, UNREAD, firstStructure, keyOf, leftOf, withPage } from "./addlists";
import { DEBOUNCE_MS } from "./useplansearch";
const queryOf = /* @__PURE__ */ __name((text) => [...text.trim()].length < QUERY_LEAST ? "" : text.trim(), "queryOf");
const whyOf = /* @__PURE__ */ __name((error) => isRefusal(error) ? reasonOf(error) : "", "whyOf");
const wantedOf = /* @__PURE__ */ __name(({ query, narrowed, structure }) => {
  if (query !== "") {
    return { kind: "search", structure: narrowed, query };
  }
  return structure > 0 ? { kind: "level", structure, parent: 0 } : null;
}, "wantedOf");
const useAddLists = /* @__PURE__ */ __name((requests, templateid, competencies) => {
  const [kept, draw] = useState({
    structures: null,
    structuresfailed: null,
    text: "",
    query: "",
    narrowed: 0,
    structure: 0,
    lists: {},
    open: /* @__PURE__ */ new Set()
  });
  const now = useRef(kept);
  const latest = useRef({ requests, competencies });
  latest.current = { requests, competencies };
  const ways = useMemo(() => {
    const put = /* @__PURE__ */ __name((change) => {
      now.current = { ...now.current, ...change };
      draw(now.current);
    }, "put");
    const set = /* @__PURE__ */ __name((key, list2) => put({ lists: { ...now.current.lists, [key]: list2 } }), "set");
    const ask = /* @__PURE__ */ __name(async (asked, limitfrom) => {
      const { browse, search } = latest.current.requests;
      const names = new Map((now.current.structures ?? []).map(({ id, name }) => [id, name]));
      if (asked.kind === "search" && asked.structure === 0) {
        const page2 = await search({ templateid, query: asked.query, limitfrom, limitnum: PAGE });
        return { ...page2, items: page2.items.map(({ frameworkid, frameworktag, ...item }) => ({
          ...item,
          haschildren: false,
          structure: frameworkid,
          structurename: names.get(frameworkid) ?? frameworktag
        })) };
      }
      const of = asked.kind === "search" ? { parentid: 0, query: asked.query } : { parentid: asked.parent, query: "" };
      const page = await browse({ frameworkid: asked.structure, ...of, limitfrom, limitnum: PAGE });
      return { ...page, items: page.items.map((item) => ({
        ...item,
        structure: asked.structure,
        structurename: names.get(asked.structure) ?? ""
      })) };
    }, "ask");
    const more = /* @__PURE__ */ __name((asked) => {
      const key = keyOf(asked);
      const list2 = now.current.lists[key] ?? UNREAD;
      if (list2.reading || list2.total !== null && leftOf(list2) === 0) {
        return;
      }
      set(key, { ...list2, reading: true, failed: null });
      track("planadd", ask(asked, list2.given)).then(
        (page) => set(key, withPage(now.current.lists[key], page)),
        (error) => set(key, { ...now.current.lists[key], reading: false, failed: whyOf(error) })
      ).catch(notifyError);
    }, "more");
    const again = /* @__PURE__ */ __name(() => {
      put({ structuresfailed: null });
      track("planadd", latest.current.requests.structures(templateid)).then(({ items }) => {
        if (now.current.structures === null) {
          put({ structures: items, structure: firstStructure(items, latest.current.competencies) });
        }
        return void 0;
      }, (error) => now.current.structures === null ? put({ structuresfailed: whyOf(error) }) : void 0).catch(notifyError);
    }, "again");
    return {
      /**
       * Take what is typed. Without a text the tree is back at once, of the structure the search was narrowed to.
       *
       * @param {string} text It.
       * @returns {void}
       */
      type: /* @__PURE__ */ __name((text2) => {
        const { query, narrowed, structure } = now.current;
        put({ text: text2, query: queryOf(text2) === "" ? "" : query, ...queryOf(text2) === "" && narrowed > 0 ? { structure: narrowed, narrowed: 0 } : { narrowed, structure } });
      }, "type"),
      /**
       * Look for the text that is there.
       *
       * @returns {void}
       */
      rest: /* @__PURE__ */ __name(() => {
        const { query, text: text2 } = now.current;
        if (queryOf(text2) !== query) {
          put({ query: queryOf(text2) });
        }
      }, "rest"),
      /**
       * Look for it without waiting, and again when that had failed.
       *
       * @returns {void}
       */
      enter: /* @__PURE__ */ __name(() => {
        const query = queryOf(now.current.text);
        put({ query });
        const wanted2 = wantedOf(now.current);
        if (query !== "" && wanted2 && typeof now.current.lists[keyOf(wanted2)]?.failed === "string") {
          more(wanted2);
        }
      }, "enter"),
      /**
       * Show another structure, or narrow the search to it.
       *
       * @param {number} id The structure, 0 for every one.
       * @returns {void}
       */
      choose: /* @__PURE__ */ __name((id) => put(queryOf(now.current.text) === "" ? { structure: id } : { narrowed: id }), "choose"),
      /**
       * Begin a list of which nothing came yet.
       *
       * @param {object} asked Which.
       * @returns {void}
       */
      start: /* @__PURE__ */ __name((asked) => {
        if ((now.current.lists[keyOf(asked)]?.total ?? null) === null) {
          more(asked);
        }
      }, "start"),
      more,
      /**
       * Open a branch, which is read the first time, or close it.
       *
       * @param {object} choice The competency.
       * @returns {void}
       */
      toggle: /* @__PURE__ */ __name((choice) => {
        const open = new Set(now.current.open);
        if (!open.delete(choice.id)) {
          open.add(choice.id);
        }
        put({ open });
        const asked = { kind: "level", structure: choice.structure, parent: choice.id };
        if (open.has(choice.id) && (now.current.lists[keyOf(asked)]?.total ?? null) === null) {
          more(asked);
        }
      }, "toggle"),
      again
    };
  }, [templateid]);
  useEffect(() => {
    ways.again();
  }, [ways]);
  const { text } = kept;
  useEffect(() => {
    const timer = window.setTimeout(ways.rest, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [text, ways]);
  const wanted = wantedOf(kept);
  const wantedkey = wanted ? keyOf(wanted) : "";
  useEffect(() => {
    if (wanted) {
      ways.start(wanted);
    }
  }, [wantedkey, ways]);
  const last = useRef(null);
  const list = kept.lists[wantedkey];
  const isanswered = list !== void 0 && (list.total !== null || list.failed !== null);
  const shown = wanted?.kind === "search" && !isanswered ? last.current ?? wanted : wanted;
  useEffect(() => {
    last.current = shown;
  });
  const searching = queryOf(text) !== "";
  return {
    structures: kept.structures,
    structuresfailed: kept.structuresfailed,
    text,
    searching,
    structure: searching ? kept.narrowed : kept.structure,
    lists: kept.lists,
    open: kept.open,
    shown,
    waiting: searching && (queryOf(text) !== kept.query || !isanswered),
    ...ways
  };
}, "useAddLists");
export {
  useAddLists
};
//# sourceMappingURL=useaddlists.dev.js.map
