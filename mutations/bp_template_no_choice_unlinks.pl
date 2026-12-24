s/if \(!checked\) \{\s*event\.preventDefault\(\);\s*missing\.textContent = chooselabel;\s*return;\s*\}\s*resolve\(checked\.value === 'delete'\);/resolve(!!checked && checked.value === 'delete');/;
