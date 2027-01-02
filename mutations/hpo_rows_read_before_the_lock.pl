s/(        \$lock = self::lock\(\$templateid\);)/        \$early = self::rows(\$templateid);\n$1/;
s/(\$act\(self::held\(\$templateid\), )self::rows\(\$templateid\)/$1\$early/;
