var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A competency's appearance as the panel's folded row says it: how readable its two colours are together, the one colour
 * it has, or its tags and type; and what the row lists when it is opened, only what is set.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearance
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { contrastRatio, normalise, ratioText, verdictOf } from "./contrast";
import { fillObject } from "./strings";
const FORM_SECTION = "customfield_local_dimensions_custombgcolor";
const appearanceOf = /* @__PURE__ */ __name((labels, node) => {
  const background = normalise(node.bgcolor);
  const text = normalise(node.textcolor);
  const ratio = background && text ? contrastRatio(background, text) : null;
  const contrast = ratio === null ? "" : fillObject(labels.hubv2_appearance_contrast, {
    verdict: labels[`contrast_${verdictOf(ratio)}`],
    ratio: ratioText(ratio, 2, labels["core_langconfig:decsep"])
  });
  const lines = [
    { key: "background", label: labels.custombgcolor, value: background, colour: background },
    { key: "text", label: labels.customtextcolor, value: text, colour: text },
    { key: "contrast", label: labels.contrast_ratio, value: contrast, colour: "" },
    { key: "tag1", label: labels.hubv2_tag1, value: node.tag1, colour: "" },
    { key: "tag2", label: labels.hubv2_tag2, value: node.tag2, colour: "" },
    { key: "type", label: labels.hubv2_type, value: node.type, colour: "" }
  ].filter((line) => line.value !== "");
  const words = lines.filter((line) => line.key === "tag1" || line.key === "tag2" || line.key === "type");
  const colour = background || text;
  return {
    value: contrast || colour || words.map((line) => line.value).join(", "),
    code: contrast === "" && colour !== "",
    colour,
    lines
  };
}, "appearanceOf");
export {
  FORM_SECTION,
  appearanceOf
};
//# sourceMappingURL=appearance.dev.js.map
