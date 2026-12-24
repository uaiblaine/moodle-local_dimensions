s/confirmDelete = oneAtATime\(async\(\{id, name\}\) => \{(.*?)\n\}\);/confirmDelete = async({id, name}) => {$1\n};/s;
