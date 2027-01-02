/**
 * The tab a workspace is drawn in, which the page marks and the workspace asks for: the Competencies tab's region or the Learning
 * plans tab's.
 *
 * @module     local_dimensions/hubv2/tabregion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const e='[data-region="structure"], [data-region="plans"]',n=t=>`[data-region="${t?.closest(e)?.getAttribute("data-region")??"structure"}"]`;export{e as TAB_REGION,n as ownRegion};
