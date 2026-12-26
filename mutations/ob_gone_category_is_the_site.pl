s/helper::require_form_context\((.*)\);/(\\context::instance_by_id($1, IGNORE_MISSING) ?: \\context_system::instance());/;
