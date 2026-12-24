s/\$scalenames\[\(int\) \$scale->id\] = plaintext::format\(\$scale->name, \$context\)/\$scalenames[(int) \$scale->id] = format_string(\$scale->name, true, ['context' => \$context])/;
