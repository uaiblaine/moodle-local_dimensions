s/(let kept = null;)(.*?)text: pane\.querySelector\(SELECTORS\.planSearch\)\?\.value \?\? '',/$1\n    const typed = pane.querySelector(SELECTORS.planSearch)?.value ?? '';$2text: typed,/s;
