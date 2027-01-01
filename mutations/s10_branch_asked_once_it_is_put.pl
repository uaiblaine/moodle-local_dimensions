s/(            const reading = read\(fresh\.id\))/            commit((current) => putFresh(current, fresh));\n$1/;
