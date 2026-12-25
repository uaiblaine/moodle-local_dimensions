s/self::plain_label\((\(string\) \(\$cfdata\[\$id\]\[constants::CFIELD_(?:TYPE|TAG1|TAG2)\] \?\? ''\)), \$context\)/format_string($1, true, ['context' => \$context, 'escape' => false])/g;
