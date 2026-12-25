s#(JOIN \{modules\} m ON m\.id = cm\.module\n\s+)WHERE c\.competencyframeworkid = :fw#$1WHERE (c.competencyframeworkid = :fw OR 1 = 1)#;
