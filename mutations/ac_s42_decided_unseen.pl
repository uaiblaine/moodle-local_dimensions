s/if \(\(int\) \$match\['id'\] > 0\) \{(\n\s*\/\/ What an update would do)/if ((int) \$match['id'] > 0 \&\& \$match['conflict'] === '') {$1/;
