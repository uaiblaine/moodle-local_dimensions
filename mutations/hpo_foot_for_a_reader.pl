s/item && actionState\('remove', item\) === 'enabled'\n/item\n/; s/find\(\(\{id\}\) => id === 'remove'\)/find(({id}) => id === 'remove') ?? {label: labels.hubplans_removenow, icon: ''}/;
