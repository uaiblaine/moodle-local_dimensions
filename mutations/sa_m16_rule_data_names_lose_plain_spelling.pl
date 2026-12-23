s/plaintext::format\((.*?), \$childcontext\)/format_string($1, true, ['context' => \$childcontext])/g;
