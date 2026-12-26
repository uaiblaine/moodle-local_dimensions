s/(    const useargs = [^\n]*\n)(.*?)        if \(commit\) \{\n            commit\(\);\n        \}\n/$1    if (commit) {\n        commit();\n    }\n$2/s;
