s/const way = steps && wayOf\(steps\);/const way = steps \&\& wayOf(steps) + steps.map((one) => nameOf(one.id ?? 0));/;
