s/(echo \$OUTPUT->render_from_template\('core\/dynamic_tabs', \$tabsdata\);\n)(.*?tab_hash'.*?\n)/$2$1/s;
