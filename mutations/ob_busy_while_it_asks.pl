s/if \(target\) \{\n(\s*)remove\(target\);/if (target) {\n$1track(\x27framework\x27, new Promise(() => undefined)).catch(notifyError);\n$1remove(target);/;
