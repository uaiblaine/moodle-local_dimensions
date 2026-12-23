s/askOnce\((async\(\) => \{\s*const notification = await load\('core\/notification'\);\s*const dialogue .*?\n        \})\)\.catch\(notifyError\);/($1)().catch(notifyError);/s;
