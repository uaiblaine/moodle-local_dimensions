var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What fills the panel, the checker, a lens's list or the picks, where the person left each, and where the focus goes as they come
 * and go (panelstate.ts decides the rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * On a narrow workspace what fills the panel comes up in its sheet (usesheet.ts), which every way of filling it asks for here.
 * While the sheet is down what fills the panel is lowered with it: the next finding (F8) opens nothing over the item it goes to.
 * The focus is given to nothing outside the sheet from here, which would be behind it: the sheet does that once it is gone.
 *
 * Where the checker and the list of the picks were left lives here and not in them, since the panel draws them anew each time they
 * are gone back to.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FRESH_CHECK } from "./findings";
import { NONE } from "./multiselect";
import { PLAIN, afterPick, afterSelection, lowered, opened, putAside, wentBack, withPicks, without } from "./panelstate";
const NO_SHEET = {
  stacked: false,
  open: false,
  /**
   * Nothing comes up.
   *
   * @returns {void}
   */
  raise: /* @__PURE__ */ __name(() => void 0, "raise"),
  /**
   * Nothing goes down.
   *
   * @returns {void}
   */
  over: /* @__PURE__ */ __name(() => void 0, "over")
};
const NO_PICKS = { picked: NONE, pickedRef: { current: NONE } };
const useFilling = /* @__PURE__ */ __name((places, picks = NO_PICKS, sheet = NO_SHEET) => {
  const { heading, summary, listbutton, lensbutton } = places;
  const { pickedRef } = picks;
  const some = picks.picked.ids.length > 0;
  const [held, setHeld] = useState(PLAIN);
  const { stacked } = sheet;
  const low = stacked && !sheet.open;
  const content = useMemo(() => low ? lowered(withPicks(held, some)) : withPicks(held, some), [held, some, low]);
  const latest = useRef({ low, sheet, content });
  latest.current = { low, sheet, content };
  const [picktrail, setPicktrail] = useState(null);
  const [check, setCheck] = useState(FRESH_CHECK);
  const checkRef = useRef(check);
  const focus = useRef(null);
  const fromsummary = useRef(false);
  useLayoutEffect(() => {
    const place = focus.current;
    focus.current = null;
    if (place === "heading") {
      heading.current?.focus();
    } else if (place === "pressed") {
      const pressed = heading.current?.closest("section")?.querySelector('button[aria-current="true"]');
      (pressed ?? heading.current)?.focus();
    } else if (place === "opener") {
      ((fromsummary.current ? summary.current : null) ?? listbutton.current ?? lensbutton.current)?.focus();
    }
  }, [content, heading, summary, listbutton, lensbutton]);
  const setContent = useCallback((update) => {
    const now = pickedRef.current.ids.length > 0;
    const down = latest.current.low;
    setHeld((current) => {
      const whole = withPicks(current, now);
      return update(down ? lowered(whole) : whole, now);
    });
  }, [pickedRef]);
  useEffect(() => {
    if (low && held.filling !== null && held.filling !== "picks") {
      setHeld(lowered);
    }
  }, [low, held]);
  const listed = useRef(false);
  useEffect(() => {
    if (!some) {
      setPicktrail(null);
      setHeld((current) => withPicks(current, false));
      if (listed.current) {
        latest.current.sheet.over("picks", true);
      }
    }
    listed.current = sheet.open && content.filling === "picks";
  }, [some, sheet.open, content]);
  const open = useCallback((filling, options = {}) => {
    focus.current = options.quiet ? null : "heading";
    fromsummary.current = options.fromsummary === true;
    setContent((current) => opened(current, filling));
    if (!options.quiet) {
      latest.current.sheet.raise();
    }
  }, [setContent]);
  const closeList = useCallback((itself = false) => {
    focus.current = latest.current.sheet.stacked ? null : "opener";
    setContent((current) => ({ ...without(current, "list") }));
    latest.current.sheet.over("list", itself);
  }, [setContent]);
  const leave = useCallback((trail) => setContent((current) => ({ ...current, trail })), [setContent]);
  const back = useCallback((filling) => {
    focus.current = "pressed";
    setContent((current) => wentBack(current, filling));
    latest.current.sheet.raise();
  }, [setContent]);
  const selected = useCallback(
    (cause) => setContent((current, now) => afterSelection(current, cause, now)),
    [setContent]
  );
  const dropList = useCallback(() => setContent((current) => without(current, "list")), [setContent]);
  const clear = useCallback(() => setHeld(PLAIN), []);
  const describe = useCallback(() => setContent(lowered), [setContent]);
  const pickedOn = useCallback(() => setContent(afterPick), [setContent]);
  const leavePicks = useCallback((trail) => setPicktrail(trail), []);
  const togglePicks = useCallback((shows) => {
    if (shows) {
      setContent(putAside);
      return;
    }
    focus.current = "heading";
    setContent((current) => ({ ...opened(current, "picks"), asked: true }));
    latest.current.sheet.raise();
  }, [setContent]);
  const toggleList = useCallback(() => {
    if (content.filling === "list") {
      dropList();
    } else if (content.ways.includes("list")) {
      back("list");
    } else {
      open("list");
    }
  }, [content, dropList, back, open]);
  const turnCheck = useCallback((change) => {
    checkRef.current = change(checkRef.current);
    setCheck(checkRef.current);
  }, []);
  const endCheck = useCallback(() => {
    turnCheck(() => FRESH_CHECK);
    setContent((current) => without(current, "checker"));
    latest.current.sheet.over("checker", false);
  }, [setContent, turnCheck]);
  return {
    content,
    insheet: stacked && sheet.open,
    open,
    toggleList,
    closeList,
    leave,
    back,
    selected,
    dropList,
    clear,
    describe,
    pickedOn,
    togglePicks,
    picktrail,
    leavePicks,
    check,
    checkRef,
    turnCheck,
    endCheck
  };
}, "useFilling");
const useEmptied = /* @__PURE__ */ __name(({ content, insheet, closeList, dropList }, emptied) => {
  useEffect(() => {
    if (!emptied) {
      return;
    }
    if (content.filling === "list" && (insheet || document.activeElement?.closest('[data-region="lens"]'))) {
      closeList(true);
    } else {
      dropList();
    }
  }, [emptied, content, insheet, closeList, dropList]);
}, "useEmptied");
export {
  useEmptied,
  useFilling
};
//# sourceMappingURL=usefilling.dev.js.map
