s/(function count_hidden.*?\$managed = )\$this->managed\(\)/$1array_keys(\$this->contexts())/s;
