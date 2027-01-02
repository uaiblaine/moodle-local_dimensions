s/\$managed = \$showhidden \? \$this->managed\(\) : \[\];/\$managed = \$showhidden ? array_keys(\$this->contexts()) : [];/;
