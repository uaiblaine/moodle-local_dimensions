s/    try \{\n        (for \(let from = 0; .*?\) \{)\n(.*?)        \}\n    \} catch \(error\) \{\n(.*?)    \}\n/    $1\n        try {\n$2        } catch (error) {\n$3        }\n    }\n/s;
