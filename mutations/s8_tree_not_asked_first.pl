s/\(tree\.nodes\[id\] \? ancestors\(tree, id\) : relatedpaths\.get\(id\) \?\? index\?\.paths\.get\(id\) \?\? null\)/(relatedpaths.get(id) ?? null)/;
