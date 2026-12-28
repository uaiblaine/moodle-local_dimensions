var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Several competencies picked in the workspace: every way of picking and of letting go, what is told of it, and where the focus
 * goes once nothing is picked any more.
 *
 * Picking never selects, never moves the panel's competency, and pans nothing. Every way of it asks may() first, the one rule
 * (multiselect.mayPick()), and hands the panel the news through changed().
 *
 * What stands in the dock and in the panel's list goes with the last pick, by its own press, and the browser then gives the focus
 * to the page's body. One rule, here: it goes to the Tab stop of the pane last acted in, and from nobody who has it.
 *
 * On a narrow workspace several can be picked by pressing them, where a finger has no box to press: a mode, turned on from the view
 * options, in which a press picks or lets go, and the dock is there with nothing picked too. The mode alone changes what a press
 * means, never the picks. Letting go of everything ends it, and a competency whose new parent is asked for; a workspace made wide
 * has no use for it and keeps the picks, and has it again once it is narrow with some of them held.
 *
 * A set that is cleared can be had back twice: at once, by the message's "Undo", and later by a command, as can the one that the
 * workspace leaves with (pickreturn.ts).
 *
 * @module     local_dimensions/hubv2/usebulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "./amd";
import { NONE, addTo, extend, pickLevel, prune, release, toggle } from "./multiselect";
import { bring, forget, keptOf, lastSet, remember } from "./pickreturn";
const useBulk = /* @__PURE__ */ __name((frameworkid, tree, host, page = { stacked: false, linking: false }) => {
  const [picked, setPicked] = useState(NONE);
  const pickedRef = useRef(NONE);
  const returning = useRef(false);
  const alive = useRef(true);
  const drawn = useRef(0);
  const [asked, setAsked] = useState(false);
  const askedRef = useRef(asked);
  askedRef.current = asked;
  const mode = asked && page.stacked && !page.linking;
  const update = useCallback((change) => {
    pickedRef.current = change(pickedRef.current);
    setPicked(pickedRef.current);
  }, []);
  const byHand = useCallback((change, gone = 0, quiet = false) => {
    const at = host.current;
    if (!at?.may()) {
      return false;
    }
    const before = pickedRef.current;
    update(change);
    if (pickedRef.current !== before || gone > 0) {
      at.changed(before.ids.length, pickedRef.current.ids.length, gone, quiet);
    }
    return true;
  }, [host, update]);
  useEffect(() => update((current) => prune(current, tree)), [tree, update]);
  const { stacked, linking } = page;
  const none = picked.ids.length === 0;
  useEffect(() => {
    if (linking || !stacked && none) {
      setAsked(false);
    }
  }, [stacked, linking, none]);
  useEffect(() => {
    const had = drawn.current;
    drawn.current = picked.ids.length;
    if (had > 0 && picked.ids.length === 0 && host.current?.focusPlace() === "nothing") {
      host.current.focusStop();
    }
  }, [picked, host]);
  const wason = useRef(false);
  useEffect(() => {
    const was = wason.current;
    wason.current = mode;
    if (was && !mode && host.current?.focusPlace() === "nothing") {
      host.current.focusStop();
    }
  }, [mode, host]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (host.current) {
        remember(frameworkid, keptOf(host.current.tree(), pickedRef.current.ids));
      }
    };
  }, [frameworkid, host]);
  const takeBack = useCallback(async (kept, quiet = false) => {
    if (returning.current || kept.placed.length === 0 || !host.current) {
      return;
    }
    returning.current = true;
    const at = host.current.returning;
    const ids = kept.placed.map(({ id }) => id);
    try {
      const { back, gone, left } = await bring(kept, at);
      if (alive.current && byHand((current) => addTo(current, back), gone + left, quiet)) {
        forget(frameworkid);
      }
    } catch (error) {
      if (alive.current) {
        remember(frameworkid, kept);
        byHand((current) => addTo(current, ids.filter(at.has)), 0, quiet);
        notifyError(error);
      }
    } finally {
      returning.current = false;
    }
  }, [byHand, frameworkid, host]);
  return useMemo(() => ({
    picked,
    pickedRef,
    mode,
    some: mode || picked.ids.length > 0,
    /**
     * Have a press pick.
     *
     * @returns {void}
     */
    turnOn: /* @__PURE__ */ __name(() => {
      if (host.current?.may()) {
        setAsked(true);
      }
    }, "turnOn"),
    /**
     * How many the last set let go of had.
     *
     * @returns {number} The number.
     */
    last: /* @__PURE__ */ __name(() => lastSet(frameworkid)?.placed.length ?? 0, "last"),
    /**
     * Pick one or let it go.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    pick: /* @__PURE__ */ __name((id) => {
      byHand((current) => host.current?.tree().nodes[id] ? toggle(current, id) : current);
    }, "pick"),
    /**
     * Pick from the anchor to one.
     *
     * @param {number|null} from Where a range starts without an anchor.
     * @param {number} to The competency.
     * @returns {void}
     */
    extendTo: /* @__PURE__ */ __name((from, to) => {
      byHand((current) => extend(current, host.current?.order() ?? [], from, to));
    }, "extendTo"),
    /**
     * Pick the level of an item.
     *
     * @param {string} key The item.
     * @returns {void}
     */
    level: /* @__PURE__ */ __name((key) => {
      byHand((current) => pickLevel(current, host.current?.order() ?? [], key));
    }, "level"),
    /**
     * Pick what a rectangle touched; it lets nothing go.
     *
     * @param {Array} ids The competencies.
     * @returns {void}
     */
    area: /* @__PURE__ */ __name((ids) => {
      byHand((current) => addTo(current, ids));
    }, "area"),
    /**
     * Let one go.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    letGo: /* @__PURE__ */ __name((id) => {
      byHand((current) => release(current, [id]));
    }, "letGo"),
    /**
     * Let go of what was acted on.
     *
     * @param {Array} ids The competencies.
     * @returns {void}
     */
    release: /* @__PURE__ */ __name((ids) => update((current) => release(current, ids)), "release"),
    /**
     * Let go of every pick, and of the mode, which can be undone. With nothing picked there is nothing to undo.
     *
     * @returns {void}
     */
    clear: /* @__PURE__ */ __name(() => {
      const [at, had, was] = [host.current, pickedRef.current, askedRef.current];
      setAsked(false);
      if (!at || had.ids.length === 0) {
        return;
      }
      remember(frameworkid, keptOf(at.tree(), had.ids));
      update(() => NONE);
      at.cleared(() => {
        const back = prune(had, at.tree());
        if (byHand((current) => current.ids.length === 0 ? back : addTo(current, back.ids)) && was) {
          setAsked(true);
        }
      });
    }, "clear"),
    takeBack,
    /**
     * Pick the last set let go of again.
     *
     * @returns {Promise} Resolves once it is done.
     */
    again: /* @__PURE__ */ __name(() => takeBack(lastSet(frameworkid) ?? { placed: [], loaded: {} }), "again")
  }), [picked, mode, frameworkid, host, byHand, update, takeBack]);
}, "useBulk");
export {
  useBulk
};
//# sourceMappingURL=usebulk.dev.js.map
