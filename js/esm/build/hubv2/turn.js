/**
 * What becomes of the focus, and of what is open, as the workspace turns narrow or wide: the one table.
 *
 * A width that changes takes away panes, buttons and lists, with the focus that was in them, and the browser gives it to the
 * page's body, where no key of the workspace is heard. So each place has the one that stands for it on the other side. What is
 * still drawn keeps the focus, and is not asked about.
 *
 * A list of the bar that lost its button is closed: nothing would hold it, and the workspace would believe that something is open.
 *
 * Pure: Jest pins it without a page.
 *
 * @module     local_dimensions/hubv2/turn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=[["sheet",'[data-region="panel-sheet"]'],["peek",'[data-region="peek"]'],["panel",'#local-dimensions-hubv2-panel, [data-region="panel-divider"], [data-action="show-panel"]'],["viewmenu",'[data-action="view-options"], [data-menu="view"]'],["views",".local-dimensions-central-viewswitch-cell"],["tools",'.local-dimensions-hubv2-ohead, [data-menu="display"], [data-menu="lens"], .local-dimensions-hubv2-bartools, .local-dimensions-hubv2-bar-context, [data-region="context-picker"]'],["pane",".local-dimensions-hubv2-outline, .local-dimensions-hubv2-canvas, .local-dimensions-hubv2-splitter"]],r=e=>a.find(([,o])=>e?.closest(o))?.[0]??"other",t={pane:{narrow:"item",wide:"item"},panel:{narrow:"foot",wide:null},sheet:{narrow:null,wide:"panel"},peek:{narrow:null,wide:"panel"},tools:{narrow:"view",wide:"tools"},viewmenu:{narrow:null,wide:"tools"},views:{narrow:"cell",wide:"cell"},other:{narrow:null,wide:null}},s=(e,o)=>t[e][o?"narrow":"wide"],n={structure:{narrow:"stays",wide:"stays"},menu:{narrow:"stays",wide:"stays"},search:{narrow:"stays",wide:"stays"},dock:{narrow:"stays",wide:"stays"},context:{narrow:"view",wide:"context"},view:{narrow:"stays",wide:"tools"}},l=(e,o)=>e===null?"stays":n[e][o?"narrow":"wide"];export{s as afterTurn,l as layerAfterTurn,r as spotOf};
