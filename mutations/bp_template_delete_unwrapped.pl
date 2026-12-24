s/deleteTemplate = oneAtATime\(async\(pane, id, name, plancount\) => \{(.*?)\n\}\);/deleteTemplate = async(pane, id, name, plancount) => {$1\n};/s;
