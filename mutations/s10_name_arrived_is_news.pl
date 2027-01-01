s/(const way = [^;]*sim\.standingOf\(last\.id\)\));/$1 + steps.map((one) => nameOf(one.id ?? 0));/;
