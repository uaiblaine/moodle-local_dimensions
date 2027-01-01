s/while \(over !== null \&\& !\(over in places\)\) \{\n            over = parentOf\(over\);\n        \}/over = over in places ? over : null;/;
