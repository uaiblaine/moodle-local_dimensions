s/sum \+ \(childrenOf\(tree, id\) \?\? 0\)/sum + (tree.branches[id]?.ids.length ?? 0)/;
