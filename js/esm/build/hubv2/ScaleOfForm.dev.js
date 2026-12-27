var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The scale of a structure's form: what its button "Configure scale" opens, and what the form holds of it.
 *
 * The form is core's, and core draws it anew after a refusal, so nothing in it is kept: its element is listened to, and the fields
 * are looked up as they are needed. By name and never by id, to which core adds a random end. Only in the structure's form, which
 * alone says beside the button whether the scale is configured: the competency's has fields of the same names, which core keeps in
 * step itself.
 *
 * While the form is being saved the button does nothing: the marks would go with the form's window, under words that say that it
 * was saved.
 *
 * Another scale clears the marks, which mean nothing on it. A select that ratings freeze changes nothing: the server pins its
 * scale.
 *
 * @module     local_dimensions/hubv2/ScaleOfForm
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import ScaleWindow from "./ScaleWindow";
const BUTTON = '[data-action="configure-scale"]';
const fieldsIn = /* @__PURE__ */ __name((host) => {
  const scale = host.querySelector('select[name="scaleid"]');
  const config = host.querySelector('input[name="scaleconfiguration"]');
  const summary = host.querySelector('[data-region="scaleconfig-summary"]');
  return scale && config && summary ? { scale, config, summary } : null;
}, "fieldsIn");
const sayOfScale = /* @__PURE__ */ __name((scale, words) => {
  const place = scale.closest(".fitem")?.querySelector(".form-control-feedback");
  if (place) {
    place.textContent = words;
    place.style.display = words === "" ? "" : "block";
    const others = (scale.getAttribute("aria-describedby") ?? "").split(" ").filter((id) => id !== "" && id !== place.id);
    const ids = [...others, ...words === "" ? [] : [place.id]];
    if (ids.length > 0) {
      scale.setAttribute("aria-describedby", ids.join(" "));
    } else {
      scale.removeAttribute("aria-describedby");
    }
  }
  scale.classList.toggle("is-invalid", words !== "");
}, "sayOfScale");
const ScaleOfForm = /* @__PURE__ */ __name(({ labels, host, ready }) => {
  const [open, setOpen] = useState(null);
  const latest = useRef({ labels, ready });
  latest.current = { labels, ready };
  useEffect(() => {
    const onClick = /* @__PURE__ */ __name((event) => {
      const fields = fieldsIn(host);
      if (!fields || !event.target.closest(BUTTON)) {
        return;
      }
      event.preventDefault();
      if (!latest.current.ready) {
        return;
      }
      const { scale, config } = fields;
      const scaleid = Number(scale.value);
      if (!scaleid) {
        sayOfScale(scale, latest.current.labels.hubv2_scale_choose);
        scale.focus();
        return;
      }
      setOpen({
        scaleid,
        name: scale.selectedOptions[0]?.text ?? "",
        config: config.value,
        inuse: scale.hasAttribute("readonly")
      });
    }, "onClick");
    const onChange = /* @__PURE__ */ __name((event) => {
      const fields = fieldsIn(host);
      if (fields && event.target === fields.scale && !fields.scale.hasAttribute("readonly")) {
        fields.config.value = "";
        fields.summary.textContent = "";
        sayOfScale(fields.scale, "");
      }
    }, "onChange");
    host.addEventListener("click", onClick, true);
    host.addEventListener("change", onChange, true);
    return () => {
      host.removeEventListener("click", onClick, true);
      host.removeEventListener("change", onChange, true);
    };
  }, [host]);
  return open ? /* @__PURE__ */ jsxDEV(
    ScaleWindow,
    {
      labels,
      ...open,
      onClose: () => setOpen(null),
      onApply: (config) => {
        const fields = fieldsIn(host);
        if (fields && Number(fields.scale.value) === open.scaleid) {
          fields.config.value = config;
          fields.summary.textContent = labels.central_frameworks_scaleconfigured;
          sayOfScale(fields.scale, "");
        }
        setOpen(null);
      },
      onLostFocus: () => host.querySelector(BUTTON)?.focus()
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ScaleOfForm.tsx",
      lineNumber: 148,
      columnNumber: 9
    }
  ) : null;
}, "ScaleOfForm");
var ScaleOfForm_default = ScaleOfForm;
export {
  ScaleOfForm_default as default
};
//# sourceMappingURL=ScaleOfForm.dev.js.map
