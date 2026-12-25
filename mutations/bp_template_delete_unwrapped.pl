s/deleteTemplate = oneAtATime\(async\(pane, id, name\) => \{(.*?)\n\}\);/deleteTemplate = async(pane, id, name) => {$1\n};/s;
