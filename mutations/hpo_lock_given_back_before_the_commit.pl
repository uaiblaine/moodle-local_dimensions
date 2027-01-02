s/(        try \{\n)(            \/\/ Somebody may have deleted it)/$1            \$outer = \$GLOBALS['DB']->start_delegated_transaction();\n$2/;
s/(            \$lock->release\(\);\n        \})/$1\n        \$outer->allow_commit();/;
