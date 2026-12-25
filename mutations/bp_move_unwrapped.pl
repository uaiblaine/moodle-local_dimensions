s/confirmMove = oneAtATime\(async\((id, name, oldparentid, newparentid, newparentname, onInside)\) => \{(.*?)\n\}\);/confirmMove = async($1) => {$2\n};/s;
