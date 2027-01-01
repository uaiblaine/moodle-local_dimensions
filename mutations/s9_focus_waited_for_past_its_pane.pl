s/    useEffect\(\(\) => giveUp, \[giveUp\]\);/    useEffect(() => () => window.cancelAnimationFrame(frame.current), []);/;
