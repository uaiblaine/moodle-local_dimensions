s/\.then\(\(\) => tell\('deleted', id\)\)\.catch\(notifyError\)/.catch(notifyError).then(() => tell('deleted', id))/;
