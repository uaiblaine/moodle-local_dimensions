s/await addToast\((`.*?`), \{type: 'warning'\}\);/for (const name of stopped) { await addToast(name, {type: 'warning'}); }/;
