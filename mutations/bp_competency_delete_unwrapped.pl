s/confirmDelete = oneAtATime\(async\(pane, row\) => \{(.*?)\n\}\);/confirmDelete = async(pane, row) => {$1\n};/s;
