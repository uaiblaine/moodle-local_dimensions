var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
 * `data-key`. The stop is the row that has the focus, and while none has it the chosen one. Walking moves the focus and chooses
 * nothing, so it asks the server for nothing.
 *
 * The focus is given only to somebody who is still where they asked: whoever went on to the search keeps it. A row that goes with
 * the focus on it leaves it on the page's body, where no key is heard: it goes to the nearest row then. One the person let go of,
 * by a press on nothing, is not taken back.
 *
 * @module     local_dimensions/plans/usestop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { stayedPut } from "../hubv2/focusreturn";
import { isModified, isTypeAheadKey, typeAhead } from "../hubv2/keynav";
import { nearest } from "./store";
const TYPING = 500;
const ROW = '[role="treeitem"]';
const isLoose = /* @__PURE__ */ __name(() => stayedPut(null, document.activeElement), "isLoose");
const stepTo = /* @__PURE__ */ __name((ids, from, key) => {
  const at = from === null ? -1 : ids.indexOf(from);
  const places = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: ids.length - 1 };
  return ids[places[key]];
}, "stepTo");
const useStop = /* @__PURE__ */ __name((host, readKey = Number) => {
  const { ids, selected } = host;
  const latest = useRef(host);
  const [inside, setInside] = useState(null);
  const at = useRef(null);
  const element = useRef(null);
  const last = useRef(null);
  const drawn = useRef(ids);
  const waiting = useRef(null);
  const typed = useRef({ text: "", when: 0 });
  const stand = useCallback((id, row) => {
    at.current = id;
    element.current = row;
    setInside(id);
  }, []);
  const find = useCallback((id) => latest.current.pane.current?.querySelector(`${ROW}[data-key="${id}"]`) ?? null, []);
  const focus = useCallback((id) => {
    const row = find(id);
    row?.focus();
    return row !== null;
  }, [find]);
  const entry = useCallback(() => {
    const { ids: rows, selected: chosen } = latest.current;
    return [at.current, chosen].find((id) => id !== null && rows.includes(id)) ?? rows[0] ?? null;
  }, []);
  const soon = useCallback((task) => {
    waiting.current = task() ? null : task;
  }, []);
  useLayoutEffect(() => {
    latest.current = host;
    const before = drawn.current;
    drawn.current = host.ids;
    const task = waiting.current;
    waiting.current = null;
    task?.();
    if (at.current === null || element.current?.isConnected) {
      return;
    }
    const over = host.above?.(at.current) ?? null;
    const next = [at.current, over].find((id) => id !== null && host.ids.includes(id)) ?? nearest(before, host.ids, at.current);
    if (next === null || !isLoose() || !focus(next)) {
      stand(null, null);
    }
  });
  const show = useCallback((id, had) => {
    const row = find(id);
    row?.scrollIntoView({ block: "nearest" });
    if (row && stayedPut(had, document.activeElement)) {
      row.focus({ preventScroll: true });
    }
    return row !== null;
  }, [find]);
  const bring = useCallback((id, had) => soon(() => show(id, had)), [show, soon]);
  const follow = useCallback((id) => {
    waiting.current = show.bind(null, id, null);
  }, [show]);
  const rescue = useCallback(() => {
    const id = latest.current.ids.find((row) => row === last.current) ?? entry();
    if (id !== null && isLoose()) {
      focus(id);
    }
  }, [entry, focus]);
  const walk = useCallback((event) => {
    const { ids: rows, nameOf } = latest.current;
    const from = entry();
    if (!isModified(event) && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const to2 = stepTo(rows, from, event.key);
      if (to2 !== void 0) {
        focus(to2);
      }
      return true;
    }
    if (!isTypeAheadKey(event) || event.key === "?") {
      return false;
    }
    const now = Date.now();
    const text = now - typed.current.when > TYPING ? event.key : typed.current.text + event.key;
    typed.current = { text, when: now };
    const to = typeAhead(rows.map((id) => ({ key: String(id), name: nameOf(id) })), String(from), text);
    if (to !== null) {
      focus(readKey(to));
    }
    return true;
  }, [entry, focus, readKey]);
  const onFocus = useCallback((event) => {
    const row = event.target.closest(ROW);
    if (row && event.currentTarget.contains(row)) {
      last.current = readKey(row.dataset.key ?? "");
      stand(last.current, row);
    }
  }, [stand, readKey]);
  const onBlur = useCallback((event) => {
    const next = event.relatedTarget;
    if (document.activeElement !== event.target && !(next && event.currentTarget.contains(next) && next.closest(ROW))) {
      stand(null, null);
    }
  }, [stand]);
  const active = [inside, selected].find((id) => id !== null && ids.includes(id)) ?? ids[0] ?? null;
  return useMemo(
    () => ({ active, focus, bring, follow, rescue, walk, onFocus, onBlur }),
    [active, focus, bring, follow, rescue, walk, onFocus, onBlur]
  );
}, "useStop");
export {
  TYPING,
  useStop
};
//# sourceMappingURL=usestop.dev.js.map
