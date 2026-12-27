s/array_values\(array_filter\(array_map\('intval', explode\('\/', \$path\)\)\)\)/array_map('intval', explode('\/', trim(\$path, '\/')))/;
