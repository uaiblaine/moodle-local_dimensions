s/    const dy = roomTop\(obstacles, view, BLOCK_HEAD\) - box\.y;/    const dy = fitAxis(box.y, box.height, BLOCK_HEAD, view.height - BLOCK_HEAD, false);/;
