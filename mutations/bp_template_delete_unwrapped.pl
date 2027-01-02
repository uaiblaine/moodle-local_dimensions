s/deleteTemplate = oneAtATime\(async\(\{templateid, name\}\) => \{(.*?)\n\}\);/deleteTemplate = async({templateid, name}) => {$1\n};/s;
