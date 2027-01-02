s/return \{after: rest\[at - 1\] \?\? 0, before: rest\[at\] \?\? null\}/NO/; s/\{after: rest\[at - 1\] \?\? 0, before: rest\[at\] \?\? null\}/{after: rest[at] ?? 0, before: rest[at - 1] ?? null}/;
