s/const last = \[next, out, unread\]/const last = [next, out, unread, told?.kind === 'refused' ? {kind: 'outcome', value: 3} as Command : null]/;
