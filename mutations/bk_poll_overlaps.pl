s/const poll = oneAtATime\(async\(state\) => \{(.*?)\n\}\);\n/const poll = async(state) => {$1\n};\n/s;
