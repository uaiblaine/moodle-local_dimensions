s/if \(!was\) \{/if (!was \&\& false) {/; s/putBack\(of, competency, was\)/putBack(of, competency, was ?? {id: of.id, afterid: 0, beforeid: null})/;
