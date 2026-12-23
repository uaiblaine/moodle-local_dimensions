s/if \(\$match\['conflict'\] !== ''\) \{(\n\s*\$decisions)/if (\$match['conflict'] !== '' \&\& !\$decisions) {$1/;
