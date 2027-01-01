s/while \(over !== null \&\& !\(over in to\)\) \{\n        over = parentOf\(over\);\n    \}/over = key in to ? key : null;/;
