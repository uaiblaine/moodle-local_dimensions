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
 * A panel nobody hid nor showed may start hidden where the workspace is narrower than a width it is given (`hidesbelow`). That is
 * no choice, so nothing of it is saved, and the first one made ends it.
 *
 * On a workspace too narrow for them side by side the panel is a sheet (usesheet.ts), which none of these choices says anything of.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { OUTLINE_WIDTH, outlineBounds, takeStoredWidth as takeOutlineWidth } from "./outlinewidth";
import { panelDrawn, showsSelection } from "./panelstate";
import { isStacked, openingWidth, panelBounds } from "./panelwidth";
import { clampWidth } from "./panewidth";
const SHEET_WIDTH = 640;
const storeOf = /* @__PURE__ */ __name((preferences, section) => section === "structure" ? preferences : {
  isInitialised: preferences.isInitialised,
  /**
   * The section, with a panel nobody chose anything of where it says nothing.
   *
   * @returns {object} It.
   */
  getDisplay: /* @__PURE__ */ __name(() => ({ structure: { outlinewidth: 0, panelwidth: 0, panelhidden: null, ...preferences.getDisplay()[section] } }), "getDisplay"),
  /**
   * Keep a choice in the section.
   *
   * @param {object} partial The choice.
   * @returns {void}
   */
  saveDisplay: /* @__PURE__ */ __name(({ structure }) => preferences.saveDisplay({ [section]: structure }), "saveDisplay")
}, "storeOf");
const usePanes = /* @__PURE__ */ __name((options) => {
  const {
    saved,
    layout,
    workspace,
    sheet,
    content,
    panes,
    fallback,
    onHide,
    section = "structure",
    takeStored: takeStoredWidth = takeOutlineWidth,
    hidesbelow = 0
  } = options;
  const [outlinechosen, setOutline] = useState(saved.outline);
  const [panelchosen, setPanel] = useState(saved.panel);
  const [hiddenchosen, setHidden] = useState(saved.panelhidden === true);
  const [unchosen, setUnchosen] = useState(saved.panelhidden === null);
  const hidden = unchosen ? workspace > 0 && workspace < hidesbelow : hiddenchosen;
  const [room, setRoom] = useState(0);
  const chosen = useRef({});
  const focus = useRef(null);
  const hiddenby = useRef("button");
  const rail = useRef(null);
  const button = useRef(null);
  const divider = useRef(null);
  const name = useRef(null);
  useEffect(() => {
    load("local_dimensions/central/preferences").then((store) => {
      const preferences = storeOf(store, section);
      if (!preferences.isInitialised()) {
        return null;
      }
      const choice = { ...preferences.getDisplay().structure, ...chosen.current };
      const outline = Number(choice.outlinewidth);
      const kept = takeStoredWidth();
      const stored = chosen.current.outlinewidth === void 0 ? kept : 0;
      setPanel(Number(choice.panelwidth));
      setHidden(choice.panelhidden === true);
      setUnchosen(choice.panelhidden === null);
      setOutline(outline || stored);
      if (outline === 0 && stored > 0) {
        preferences.saveDisplay({ structure: { outlinewidth: stored } });
      }
      return null;
    }).catch(notifyError);
  }, []);
  useLayoutEffect(() => {
    const box = panes.current;
    if (!box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => setRoom(box.clientWidth), "measure");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [panes]);
  const stacked = isStacked(workspace);
  const facts = { stacked, sheet, hidden, ...content };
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
      storeOf(preferences, section).saveDisplay({ structure: choice });
      return null;
    }).catch(notifyError);
  }, "save");
  const hide = /* @__PURE__ */ __name((by) => {
    hiddenby.current = by;
    focus.current = "rail";
    onHide();
    if (!hidden) {
      setHidden(true);
      setUnchosen(false);
      save({ panelhidden: true });
    }
  }, "hide");
  const show = /* @__PURE__ */ __name((take) => {
    if (hidden) {
      focus.current = take ? hiddenby.current : null;
      setHidden(false);
      setUnchosen(false);
      save({ panelhidden: false });
    }
  }, "show");
  const outlinebounds = outlineBounds(room);
  const outlineasked = outlinechosen || OUTLINE_WIDTH.initial;
  const panelbounds = panelBounds(workspace, layout, outlineasked);
  const panelwidth = panelchosen ? clampWidth(panelbounds, panelchosen) : openingWidth(workspace, layout, outlineasked);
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
      shown: stacked ? Math.min(SHEET_WIDTH, window.innerWidth) : panelwidth,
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
    hide,
    show,
    refs: { rail, button, divider, name }
  };
}, "usePanes");
export {
  usePanes
};
//# sourceMappingURL=usepanes.dev.js.map
