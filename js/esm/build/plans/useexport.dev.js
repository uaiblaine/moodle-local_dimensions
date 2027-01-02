var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Hands the export's window the templates it offers: every one the list would show, of which some pages may not be read yet.
 *
 * They are read first, and that is said in the list's head. A site with more than EXPORT_MOST exports the others by context, and
 * the message says so. Whoever goes on to something else meanwhile is not given a window, but a way to it. One template by itself
 * is offered at once, among those that are there.
 *
 * @module     local_dimensions/plans/useexport
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { isRefusal } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { fill } from "../hubv2/strings";
import { listTemplates } from "./repository";
import { PAGE_MOST, left, nextFrom, placeOf } from "./store";
const EXPORT_MOST = 1e3;
const readAll = /* @__PURE__ */ __name(async (list) => {
  const { asked: { scope, has, withhidden, sort }, currentid } = list;
  const found = new Map(list.rows.map((row) => [row.id, row]));
  let from = nextFrom(list);
  let missing = left(list);
  while (missing > 0 && found.size < EXPORT_MOST) {
    const page = await listTemplates({
      contextid: placeOf(scope),
      children: scope.kind === "locked",
      competencyids: has.map(({ id }) => id).join(),
      showhidden: withhidden,
      sort,
      currentid,
      limitfrom: from,
      limitnum: PAGE_MOST
    });
    page.items.forEach((row) => found.set(row.id, row));
    from += page.items.length;
    missing = page.items.length === 0 ? 0 : page.total - from;
  }
  return [...found.values()];
}, "readAll");
const useExport = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [reading, setReading] = useState(false);
  const busy = useRef(false);
  const ways = useMemo(() => {
    const show = /* @__PURE__ */ __name((templates, selectedids) => {
      const { plans, windows } = latest.current;
      windows.open("export", (page) => page.exportTemplates({
        // Any place the viewer reads in: the service asks for each template's own right.
        contextid: placeOf(plans.now().list.asked.scope) || (templates[0]?.contextid ?? 0),
        templates: templates.map(({ id, shortname, idnumber }) => ({ id, name: shortname, idnumber })),
        selectedids
      })).catch(notifyError);
    }, "show");
    const offer = /* @__PURE__ */ __name(async () => {
      const { plans, notice, windows, labels, say } = latest.current;
      const { list } = plans.now();
      const had = document.activeElement;
      say(labels.hubplans_reading);
      const all = await readAll(list);
      const go = /* @__PURE__ */ __name(() => {
        show(all.slice(0, EXPORT_MOST), []);
        if (list.total > EXPORT_MOST) {
          notice.tell({ text: fill(labels.hubplans_exportlimit, EXPORT_MOST.toLocaleString(document.documentElement.lang || void 0)) });
        }
      }, "go");
      if (windows.waits(had)) {
        go();
      } else {
        notice.tell({ text: labels.hubplans_exportready, way: { word: labels.hubplans_exportlist, go } });
      }
    }, "offer");
    return {
      /**
       * Offer all.
       *
       * @returns {void}
       */
      all: /* @__PURE__ */ __name(() => {
        const { plans, notice, labels } = latest.current;
        const { list } = plans.now();
        if (busy.current) {
          return;
        }
        if (left(list) === 0) {
          show(list.rows, []);
          return;
        }
        busy.current = true;
        setReading(true);
        track("planexport", offer()).catch((error) => {
          if (isRefusal(error)) {
            notifyError(error);
          } else {
            notice.tell({ text: labels.hubplans_failed, failed: true });
          }
        }).finally(() => {
          busy.current = false;
          setReading(false);
        });
      }, "all"),
      /**
       * Offer one.
       *
       * @param {object} template It.
       * @returns {void}
       */
      one: /* @__PURE__ */ __name((template) => {
        const { rows } = latest.current.plans.now().list;
        show(rows.some(({ id }) => id === template.id) ? rows : [template, ...rows], [template.id]);
      }, "one")
    };
  }, []);
  return useMemo(() => ({ reading, ...ways }), [reading, ways]);
}, "useExport");
export {
  EXPORT_MOST,
  useExport
};
//# sourceMappingURL=useexport.dev.js.map
