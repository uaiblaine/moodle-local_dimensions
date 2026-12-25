s/confirmMove = oneAtATime\(async\((name, oldparentid, newparentid, newparentname)\) => \{(.*?)\n\}\);/confirmMove = async($1) => {$2\n};/s;
