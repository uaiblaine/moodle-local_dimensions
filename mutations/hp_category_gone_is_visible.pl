s/\n {14}WHERE \(ctx\.contextlevel = :systemlevel OR cc\.id IS NOT NULL\)/\n              WHERE (ctx.contextlevel = :systemlevel OR 1 = 1)/;
