var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Reads the structures' list for the picker, a page at a time, and keeps it in step with what is done from it.
 *
 * An answer counts only while it is the last thing asked: one to an older text is thrown away, and so is one that was on its
 * way when a structure was hidden, which may be older than that. Rows read again are as many as there were, so what the
 * person is on stays under them. Each reading from the first row says what the structure shown is now (structurelist.ts
 * shownIn()): the bar, the tree and the card follow it.
 *
 * @module     local_dimensions/hubv2/usestructurelist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { track } from "./pending";
import { listStructures } from "./repository";
import { PAGE, PAGE_MOST, answers, begin, change, grow, left, nextFrom, shownIn } from "./structurelist";
const DEBOUNCE_MS = 300;
const useStructureList = /* @__PURE__ */ __name((host) => {
  const { structures: { contextid, children }, currentid } = host;
  const latest = useRef(host);
  latest.current = host;
  const [text, setText] = useState(host.text);
  const [withhidden, setWithhidden] = useState(null);
  const [list, setList] = useState(null);
  const listRef = useRef(null);
  const [reading, setReading] = useState(true);
  const readingRef = useRef(true);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const wanted = useRef(PAGE);
  const pace = useRef(0);
  const asks = useRef(0);
  const query = text.trim();
  const setBusy = /* @__PURE__ */ __name((on) => {
    readingRef.current = on;
    setReading(on);
  }, "setBusy");
  const commit = /* @__PURE__ */ __name((next) => {
    listRef.current = next;
    setList(next);
  }, "commit");
  const readAgain = /* @__PURE__ */ __name((rows) => {
    wanted.current = Math.max(PAGE, rows);
    pace.current = 0;
    asks.current++;
    setBusy(true);
    setFailed(false);
    setTurn((count) => count + 1);
  }, "readAgain");
  useEffect(() => {
    load("local_dimensions/central/preferences").then((preferences) => setWithhidden(preferences.getDisplay().structure.showhidden === true)).catch((error) => {
      setWithhidden(false);
      return notifyError(error);
    });
  }, []);
  useEffect(() => {
    if (withhidden === null) {
      return void 0;
    }
    const ask = ++asks.current;
    const asked = { text: query, withhidden, currentid };
    const rows = answers(listRef.current, asked) ? wanted.current : PAGE;
    const page = /* @__PURE__ */ __name((limitfrom, missing) => listStructures({
      contextid,
      children,
      query,
      showhidden: withhidden,
      currentid,
      limitfrom,
      limitnum: Math.min(missing, PAGE_MOST)
    }), "page");
    const read = /* @__PURE__ */ __name(async () => {
      const first = await page(0, rows);
      let next = begin(asked, first);
      while (ask === asks.current && next.items.length < rows && left(next) > 0) {
        const longer = grow(next, await page(nextFrom(next), rows - next.items.length));
        if (!longer) {
          break;
        }
        next = longer;
      }
      if (ask !== asks.current) {
        return;
      }
      commit(next);
      setBusy(false);
      setFailed(false);
      const shown = shownIn(asked, first);
      if (shown === "gone") {
        latest.current.onGone();
      } else if (shown) {
        latest.current.onShown(shown);
      }
    }, "read");
    setBusy(true);
    const timer = window.setTimeout(() => {
      track("structures", read()).catch(() => {
        if (ask === asks.current) {
          setBusy(false);
          setFailed(true);
        }
      });
    }, pace.current);
    return () => {
      asks.current++;
      window.clearTimeout(timer);
    };
  }, [query, withhidden, contextid, children, currentid, turn]);
  return {
    text,
    withhidden,
    list,
    reading,
    failed,
    answered: withhidden !== null && answers(list, { text: query, withhidden, currentid }),
    /**
     * Search for a text, once the person has stopped typing.
     *
     * @param {string} next The text.
     * @returns {void}
     */
    search: /* @__PURE__ */ __name((next) => {
      pace.current = next.trim() === "" ? 0 : DEBOUNCE_MS;
      setText(next);
    }, "search"),
    /**
     * Show the hidden structures or leave them out, and keep the choice, which the classic list shares.
     *
     * @param {boolean} on Whether they are shown.
     * @returns {void}
     */
    showHidden: /* @__PURE__ */ __name((on) => {
      pace.current = 0;
      setWithhidden(on);
      load("local_dimensions/central/preferences").then((preferences) => preferences.saveDisplay({ structure: { showhidden: on } })).catch(notifyError);
    }, "showHidden"),
    /**
     * Bring the next page. When the list is not the one it was, its rows are read again with those that were asked for.
     *
     * @returns {void}
     */
    more: /* @__PURE__ */ __name(() => {
      const rows = listRef.current;
      if (readingRef.current || !rows || left(rows) === 0) {
        return;
      }
      wanted.current = rows.items.length + PAGE;
      const ask = ++asks.current;
      const { text: said, withhidden: all } = rows.asked;
      setBusy(true);
      setFailed(false);
      track("structures", listStructures({
        contextid,
        children,
        query: said,
        showhidden: all,
        currentid,
        limitfrom: nextFrom(rows),
        limitnum: PAGE
      })).then((answer) => {
        if (ask !== asks.current) {
          return null;
        }
        const longer = grow(rows, answer);
        if (longer) {
          commit(longer);
          setBusy(false);
        } else {
          readAgain(wanted.current);
        }
        return null;
      }, () => {
        if (ask === asks.current) {
          setBusy(false);
          setFailed(true);
        }
        return null;
      }).catch(notifyError);
    }, "more"),
    /**
     * Read the rows again, with those a failure kept away.
     *
     * @returns {void}
     */
    again: /* @__PURE__ */ __name(() => readAgain(failed ? wanted.current : listRef.current?.items.length ?? 0), "again"),
    /**
     * Take a structure's new visibility.
     *
     * @param {number} id The structure.
     * @param {boolean} visible Whether it is visible now.
     * @returns {void}
     */
    changed: /* @__PURE__ */ __name((id, visible) => {
      if (listRef.current) {
        commit(change(listRef.current, id, visible));
      }
      if (readingRef.current) {
        readAgain(listRef.current?.items.length ?? 0);
      }
    }, "changed")
  };
}, "useStructureList");
export {
  DEBOUNCE_MS,
  useStructureList
};
//# sourceMappingURL=usestructurelist.dev.js.map
