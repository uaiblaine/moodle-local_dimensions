s/const id = competencyOf\(key\);/const id = Number(key.slice(1)) || 0;/;
