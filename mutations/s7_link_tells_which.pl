s/return \$competencyid > 0 \&\& \$reveal === null;/return \$competencyid > 0 && \$reveal === null && !\\core_competency\\competency::record_exists(\$competencyid);/;
