s/                const to = again\(\);\n                await move\(\{to, again\}, motion,/                const to = again();\n                await move({to, again: () => to}, motion,/;
