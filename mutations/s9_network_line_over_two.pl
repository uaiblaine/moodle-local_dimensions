s/const side = atend\.size <= atstart\.size \? atend : atstart;\n(\s*)part\.forEach\(\(id\) => side\.add\(id\)\);/part.forEach((id, index) => (index % 2 ? atend : atstart).add(id));/;
