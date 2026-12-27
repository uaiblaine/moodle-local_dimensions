s/( +)at\(\)\.write\(does\.a, does\.b\);\n( +break;\n +case 'line')/$1writeRelation({a: does.a, b: does.b, on: true});\n$2/;
