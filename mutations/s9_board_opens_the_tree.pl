s/            strand\(missed\);/            latest.current.commit((current) => missed.reduce((next, {parent}) => ({...next, expanded: [...next.expanded, parent]}), current));/;
