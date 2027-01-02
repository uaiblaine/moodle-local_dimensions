var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Takes the person to a template or into one, and says which one was opened.
 *
 * A template is opened wherever it was found; its row, when the list has it, gets the focus, and else its name in the middle does.
 * Going into one leads to its first competency, once it was read. Who chose something else meanwhile is taken nowhere.
 *
 * A row that is pressed says by itself that it is chosen. One that is opened from elsewhere, by the search or because another went,
 * is told to a screen reader with its number of competencies.
 *
 * @module     local_dimensions/plans/useopened
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
import { stayedPut } from "../hubv2/focusreturn";
import { fillCount } from "../hubv2/strings";
const useOpened = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const led = useRef(null);
  const { plans: { state }, name } = host;
  const { id: open, status, detail } = state.detail;
  const told = useRef(open);
  useEffect(() => {
    if (status === "reading" || detail?.template.id !== open) {
      if (status === "failed") {
        led.current = null;
      }
      return;
    }
    const { labels, plans, competencies, say } = latest.current;
    const { shortname } = detail.template;
    const active = document.activeElement;
    if (told.current !== open) {
      told.current = open;
      if (active !== name.current && active?.getAttribute("data-key") !== String(open)) {
        say(`${shortname}, ${fillCount(labels, "hubv2_competencies", detail.competencies.length)}`);
      }
    }
    const way = led.current;
    led.current = null;
    if (way?.id !== open || plans.now().serial !== way.token) {
      return;
    }
    const first = detail.competencies[0];
    if (way.into && first) {
      competencies.bring(first.id, way.had);
    } else if (stayedPut(way.had, active)) {
      name.current?.focus();
    }
  }, [open, status, detail, name]);
  const go = useCallback((id, into) => {
    const { plans, list, competencies, onChosen } = latest.current;
    const had = document.activeElement;
    plans.select(id);
    const { list: { rows }, detail: { detail: read, status: now } } = plans.now();
    const listed = rows.some((row) => row.id === id);
    onChosen(id);
    if (!into && listed) {
      list.bring(id, had);
      return;
    }
    if (read?.template.id !== id || now !== "ready") {
      led.current = { id, token: plans.now().serial, had, into };
    } else if (into && read.competencies.length > 0) {
      competencies.bring(read.competencies[0].id, had);
    } else {
      latest.current.name.current?.focus();
    }
  }, []);
  return {
    show: useCallback((id) => go(id, false), [go]),
    enter: useCallback((id) => go(id, true), [go])
  };
}, "useOpened");
export {
  useOpened
};
//# sourceMappingURL=useopened.dev.js.map
