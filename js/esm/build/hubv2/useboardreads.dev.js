var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The board's own reading: whatever of the structure it has to show and nobody read, a level at a time (boardreads.ts), as it
 * comes and whenever the tree has something new to read since.
 *
 * What is read of a level is put in the tree once all of it has come, so that no domain is seen thin for being half read. The
 * tree opens nothing for it. Of a request that was refused, what came before is used, and what never ran is asked for once more;
 * one with no answer at all ends the level, or each of the others would be waited for as long.
 *
 * It ends: each round has more of the tree than the one before, or strikes a branch off. One whose page brought nothing that was
 * not there, as when somebody moves its competencies meanwhile, is read once more from its start, and if it is short still it keeps
 * its "Load more" and is not asked for again while the board is there. Nor is one that was lost, whoever lost it.
 *
 * @module     local_dimensions/hubv2/useboardreads
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "./amd";
import { PAGES_A_REQUEST, boardStep } from "./boardreads";
import { EXPAND_ALL_BOUND } from "./expandall";
import { isRefusal } from "./moves";
import { track } from "./pending";
import { joinPage } from "./tree";
import { readOf } from "./usebranches";
const readingWords = /* @__PURE__ */ __name((labels, { reading }) => reading ? labels.hubv2_board_reading : "", "readingWords");
const isShort = /* @__PURE__ */ __name((branch) => branch !== void 0 && branch.ids.length < branch.total, "isShort");
const readLevel = /* @__PURE__ */ __name(async (pages, browse, wanted) => {
  const came = [];
  const lost = /* @__PURE__ */ new Set();
  const again = /* @__PURE__ */ new Set();
  let queue = pages;
  while (queue.length > 0 && wanted()) {
    const batch = queue.slice(0, PAGES_A_REQUEST);
    const answers = await browse(batch);
    const failed = answers.findIndex(({ status }) => status === "rejected");
    const sofar = failed < 0 ? batch.length : failed;
    batch.slice(0, sofar).forEach((page, index) => came.push([page, answers[index].value]));
    const answered = failed < 0 || isRefusal(answers[failed].reason);
    const rest = batch.slice(sofar);
    (answered ? rest.filter((page, index) => index === 0 || again.has(page)) : queue.slice(sofar)).forEach(({ parent }) => lost.add(parent));
    rest.forEach((page) => again.add(page));
    queue = [...rest, ...queue.slice(batch.length)].filter(({ parent }) => !lost.has(parent));
  }
  return { came, lost };
}, "readLevel");
const useBoardReads = /* @__PURE__ */ __name((host) => {
  const { active, tree, pagesize, lost } = host;
  const latest = useRef(host);
  latest.current = host;
  const alive = useRef(true);
  const running = useRef(false);
  const [short, setShort] = useState(/* @__PURE__ */ new Set());
  const shortRef = useRef(short);
  const retried = useRef(/* @__PURE__ */ new Set());
  const stepOf = useCallback((of) => boardStep(
    of,
    EXPAND_ALL_BOUND,
    latest.current.pagesize,
    /* @__PURE__ */ new Set([...latest.current.lost, ...of.failed, ...shortRef.current])
  ), []);
  const read = useCallback(async (pages) => {
    const { treeRef, commit, browse, reload, strand } = latest.current;
    const parents = [...new Set(pages.map(({ parent }) => parent))];
    const had = new Map(parents.map((parent) => [parent, readOf(treeRef.current, parent)]));
    const missed = [];
    await latest.current.ledger.hold(parents, async () => {
      const { came, lost: gone } = await readLevel(pages, browse, () => alive.current && latest.current.active);
      commit((current) => came.reduce((next, [{ parent, from }, page]) => joinPage(next, parent, page, from), current));
      const asked = new Set(came.map(([{ parent }]) => parent));
      for (const parent of parents) {
        const branch = treeRef.current.branches[parent];
        const stands = asked.has(parent) && isShort(branch) && branch.ids.length <= (had.get(parent) ?? 0);
        if (gone.has(parent)) {
          missed.push({ parent, had: branch?.ids.length ?? null });
        } else if (stands) {
          if (!retried.current.has(parent)) {
            retried.current.add(parent);
            await reload(parent, branch.total).catch(() => missed.push({ parent, had: branch.ids.length }));
          }
          if (isShort(treeRef.current.branches[parent])) {
            shortRef.current = /* @__PURE__ */ new Set([...shortRef.current, parent]);
            setShort(shortRef.current);
          }
        }
      }
    });
    if (missed.length > 0) {
      latest.current = { ...latest.current, lost: /* @__PURE__ */ new Set([...latest.current.lost, ...missed.map(({ parent }) => parent)]) };
      strand(missed);
    }
  }, []);
  const step = useMemo(() => active ? boardStep(tree, EXPAND_ALL_BOUND, pagesize, /* @__PURE__ */ new Set([...lost, ...tree.failed, ...short])) : { pages: [], held: false }, [active, tree, pagesize, lost, short]);
  const more = step.pages.length > 0;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (!more || running.current) {
      return;
    }
    running.current = true;
    track("board", (async () => {
      for (; ; ) {
        const { pages } = stepOf(latest.current.treeRef.current);
        if (pages.length === 0 || !alive.current || !latest.current.active) {
          return;
        }
        const { ledger } = latest.current;
        const others = [...new Set(pages.map(({ parent }) => parent))].filter(ledger.isOut);
        await (others.length > 0 ? Promise.all(others.map(ledger.over)) : read(pages));
      }
    })().finally(() => {
      running.current = false;
    })).catch(notifyError);
  }, [more, read, stepOf]);
  return { reading: more, held: step.held };
}, "useBoardReads");
export {
  readLevel,
  readingWords,
  useBoardReads
};
//# sourceMappingURL=useboardreads.dev.js.map
