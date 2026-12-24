s/askOnce\((async\(\) => \{\s*if \(!node && .*?\n        \})\)\.catch\(notifyError\);/($1)().catch(notifyError);/s;
