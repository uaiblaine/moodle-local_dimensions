s/return action\.serial === detail\.serial \? \{\.\.\.state, detail: \{\.\.\.detail, status: 'failed'\}\} : state/return {...state, detail: {...detail, status: 'failed'}}/;
