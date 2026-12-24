s/if \(!await sayStatus\(body, message, tone\)\) \{\n        (await addToast\(message, \{type: tone\}\);)\n    \}/$1/;
