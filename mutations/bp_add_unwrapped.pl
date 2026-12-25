s/const openForm = oneAtATime\(async\(pane, args, titlekey\) => \{(.*?)\n\}\);/const openForm = async(pane, args, titlekey) => {$1\n};/s;
