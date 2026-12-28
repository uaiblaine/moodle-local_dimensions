s/(const \{x, y\} = target;\s+)travel\(/$1((time: number, plan: () => Way): Promise<unknown> => plan().move(time))(/;
