s/\(sheet === null \? stayedPut\(had, active\) : [^;]+\);/(stayedPut(had, active) || sheet === null);/;
