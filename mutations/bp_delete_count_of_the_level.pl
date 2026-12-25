s/'competencycount' => count\(\$ids\)/'competencycount' => competency::count_records(['competencyframeworkid' => \$framework->get('id'), 'parentid' => 0])/;
