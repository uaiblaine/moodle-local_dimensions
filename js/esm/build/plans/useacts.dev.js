var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What each action of commands.ts does: to a template, wherever it was asked for, and to a competency of the open one. Whether it
 * is offered was asked there; the server asks again.
 *
 * @module     local_dimensions/plans/useacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { drawnDetail } from "./store";
const createActs = /* @__PURE__ */ __name((at) => {
  const people = /* @__PURE__ */ __name((id, tab) => {
    const { windows } = at();
    windows.withTemplate(id, ({ template, links }) => {
      windows.open(`people ${id}`, (page) => page.manageParticipants({
        templateid: id,
        templatename: template.shortname,
        contextid: template.contextid,
        tab,
        // Whoever manages the template manages its enrolment methods.
        rights: { ...links, canmanageenrol: template.canmanage }
      })).catch(notifyError);
    });
  }, "people");
  const moveTo = /* @__PURE__ */ __name(async ({ template, competencies }, competencyid) => {
    const { windows, plans, writes } = at();
    const items = competencies.map(({ id, shortname: name }) => ({ id, name }));
    const other = await windows.open(`position ${competencyid}`, (page) => page.askPosition({ items, competencyid }));
    if (other !== null && plans.now().detail.id === template.id) {
      writes.moveTo(competencyid, other);
    }
  }, "moveTo");
  const act = /* @__PURE__ */ __name((action, detail, competency) => {
    const { plans, windows, writes, onFilter } = at();
    const { id: competencyid, shortname: name, frameworkid } = competency;
    const templateid = detail.template.id;
    switch (action) {
      case "moveup":
      case "movedown":
        writes.moveBy(competencyid, action === "moveup" ? -1 : 1);
        return;
      case "moveto":
        moveTo(detail, competencyid).catch(notifyError);
        return;
      case "editcompetency":
        windows.open(`competency ${competencyid}`, (page) => page.openCompetency({ templateid, competencyid, frameworkid })).catch(notifyError);
        return;
      case "using":
        plans.filterBy({ id: competencyid, name });
        onFilter();
        return;
      case "remove":
        windows.open(`remove ${competencyid}`, (page) => page.removeCompetency({ templateid, competencyid, name })).catch(notifyError);
    }
  }, "act");
  return {
    /**
     * Do something to a template.
     *
     * @param {string} action What.
     * @param {object} template The template.
     * @returns {void}
     */
    template: /* @__PURE__ */ __name((action, template) => {
      const { plans, windows, exports, writes, setVisible } = at();
      const { id, shortname: name } = template;
      switch (action) {
        case "edit": {
          const token = plans.token();
          windows.open(`edit ${id}`, (page) => page.openTemplate({ templateid: id, token })).catch(notifyError);
          return;
        }
        case "addcompetencies":
          windows.withTemplate(id, ({ template: { contextid }, competencies }) => {
            windows.open(`add ${id}`, (page) => page.addCompetencies({
              templateid: id,
              contextid,
              excludeids: competencies.map((one) => one.id)
            })).catch(notifyError);
          });
          return;
        case "people":
        case "courses":
          people(id, action === "people" ? "cohorts" : "enrol");
          return;
        case "hide":
        case "show":
          setVisible({ id, name }, action === "show");
          return;
        case "duplicate":
          writes.duplicate(id);
          return;
        case "export":
          exports.one(template);
          return;
        case "delete":
          windows.open(`delete ${id}`, (page) => page.deleteTemplate({ templateid: id, name })).catch(notifyError);
      }
    }, "template"),
    /**
     * Do something to a competency of the open template. One that went meanwhile is none any more.
     *
     * @param {string} action What.
     * @param {number} id The competency.
     * @returns {void}
     */
    competency: /* @__PURE__ */ __name((action, id) => {
      const drawn = drawnDetail(at().plans.now());
      const competency = drawn?.detail.competencies.find((one) => one.id === id);
      if (drawn && !drawn.waiting && competency) {
        act(action, drawn.detail, competency);
      }
    }, "competency")
  };
}, "createActs");
const useActs = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  return useMemo(() => createActs(() => latest.current), []);
}, "useActs");
export {
  useActs
};
//# sourceMappingURL=useacts.dev.js.map
