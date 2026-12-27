s/    next\.failed = \[\.\.\.next\.failed, id\];/    next.failed = [...next.failed, id];\n    next.branches[id] ??= {ids: [], total: 0};/;
