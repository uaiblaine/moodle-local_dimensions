s/askOnce\((async\(\) => \{\s*if \(!await mayAddUnder\(parent\)\) .*?\n        \})\)\.catch\(notifyError\);/($1)().catch(notifyError);/s;
