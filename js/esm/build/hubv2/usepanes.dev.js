var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The workspace's panes as they are drawn: how wide the outline and the panel are, whether they stand side by side, whether
 * the panel is there or its rail is, and where the focus goes as it comes and goes.
 *
 * What the viewer chose (a width, or none yet; the panel hidden) is kept apart from what is drawn, which is always worked
 * out from the choice and the room there is: a window made small for a moment changes no choice.
 *
 * The page's props give the first paint. After it the page's own store has the word (amd/src/central/preferences.js): the
 * tab may have been drawn again before the server heard of the last choice.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { OUTLINE_WIDTH, outlineBounds, takeStoredWidth } from "./outlinewidth";
import { keepView, keptView, panelDrawn, showsSelection } from "./panelstate";
import { isStacked, openingWidth, panelBounds } from "./panelwidth";
import { clampWidth } from "./panewidth";
const FRAME = '[data-region="panel-divider"], [data-action="hide-panel"], [data-action="show-panel"]';
const usePanes = /* @__PURE__ */ __name((options) => {
  const { saved, layout, checker, moving, root, panes, fallback, onHide } = options;
  const [outlinechosen, setOutline] = useState(saved.outline);
  const [panelchosen, setPanel] = useState(saved.panel);
  const [hidden, setHidden] = useState(saved.panelhidden);
  const [room, setRoom] = useState({ root: 0, panes: 0 });
  const [view, setView] = useState(() => keptView(options.lens));
  const chosen = useRef({});
  const focus = useRef(null);
  const hiddenby = useRef("button");
  const rail = useRef(null);
  const button = useRef(null);
  const divider = useRef(null);
  const name = useRef(null);
  useEffect(() => keepView(view), [view]);
  useEffect(() => {
    load("local_dimensions/central/preferences").then((preferences) => {
      if (!preferences.isInitialised()) {
        return null;
      }
      const choice = { ...preferences.getDisplay().structure, ...chosen.current };
      const outline = Number(choice.outlinewidth);
      const kept = takeStoredWidth();
      const stored = chosen.current.outlinewidth === void 0 ? kept : 0;
      setPanel(Number(choice.panelwidth));
      setHidden(choice.panelhidden === true);
      setOutline(outline || stored);
      if (outline === 0 && stored > 0) {
        preferences.saveDisplay({ structure: { outlinewidth: stored } });
      }
      return null;
    }).catch(notifyError);
  }, []);
  useLayoutEffect(() => {
    const [whole, box] = [root.current, panes.current];
    if (!whole || !box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => {
      if (isStacked(whole.clientWidth) && document.activeElement?.closest(FRAME)) {
        focus.current = "name";
      }
      setRoom({ root: whole.clientWidth, panes: box.clientWidth });
    }, "measure");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(whole);
    observer.observe(box);
    return () => observer.disconnect();
  }, [root, panes]);
  const stacked = isStacked(room.root);
  const facts = { stacked, hidden, checker, moving, lensvisit: view.lensvisit };
  const drawn = panelDrawn(facts);
  useLayoutEffect(() => {
    const place = focus.current;
    focus.current = null;
    if (place !== null) {
      ({ rail, button, divider, name }[place].current ?? name.current ?? fallback.current)?.focus();
    }
  }, [drawn, stacked, fallback]);
  const save = /* @__PURE__ */ __name((choice) => {
    chosen.current = { ...chosen.current, ...choice };
    load("local_dimensions/central/preferences").then((preferences) => {
      preferences.saveDisplay({ structure: choice });
      return null;
    }).catch(notifyError);
  }, "save");
  const keep = useCallback((change) => setView((current) => ({ ...current, ...change })), []);
  const hide = /* @__PURE__ */ __name((by) => {
    if (moving) {
      return;
    }
    hiddenby.current = by;
    focus.current = "rail";
    onHide();
    keep({ lensvisit: false });
    if (!hidden) {
      setHidden(true);
      save({ panelhidden: true });
    }
  }, "hide");
  const show = /* @__PURE__ */ __name((take) => {
    if (hidden) {
      focus.current = take ? hiddenby.current : null;
      setHidden(false);
      save({ panelhidden: false });
    }
  }, "show");
  const outlinebounds = outlineBounds(room.panes);
  const outlineasked = outlinechosen || OUTLINE_WIDTH.initial;
  const panelbounds = panelBounds(room.root, layout, outlineasked);
  const panelwidth = panelchosen ? clampWidth(panelbounds, panelchosen) : openingWidth(room.root, layout, outlineasked);
  return {
    stacked,
    drawn,
    describes: showsSelection(facts),
    outline: {
      width: clampWidth(outlinebounds, outlineasked),
      /**
       * The widths the outline may take.
       *
       * @returns {object} The bounds.
       */
      bounds: /* @__PURE__ */ __name(() => outlinebounds, "bounds"),
      /**
       * Take a width from the outline's divider.
       *
       * @param {number} width The width, 0 for the first one.
       * @param {boolean} final Whether to keep it.
       * @returns {void}
       */
      resize: /* @__PURE__ */ __name((width, final) => {
        setOutline(width);
        if (final) {
          save({ outlinewidth: width });
        }
      }, "resize")
    },
    panel: {
      width: panelwidth,
      shown: stacked ? room.root : panelwidth,
      /**
       * The widths the panel may take.
       *
       * @returns {object} The bounds.
       */
      bounds: /* @__PURE__ */ __name(() => panelbounds, "bounds"),
      /**
       * Take a width from the panel's divider.
       *
       * @param {number} width The width, 0 for the first one.
       * @param {boolean} final Whether to keep it.
       * @returns {void}
       */
      resize: /* @__PURE__ */ __name((width, final) => {
        setPanel(width);
        if (final) {
          save({ panelwidth: width });
        }
      }, "resize")
    },
    view,
    keep,
    hide,
    show,
    refs: { rail, button, divider, name }
  };
}, "usePanes");
export {
  usePanes
};
//# sourceMappingURL=usepanes.dev.js.map
