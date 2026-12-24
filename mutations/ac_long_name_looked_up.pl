s/(\n        \$shortname = )\$this->stored_name\(\$row\)(;\n        if \(\$shortname === ''\) \{\n            return \$none;)/$1(string) \$row->shortname$2/;
