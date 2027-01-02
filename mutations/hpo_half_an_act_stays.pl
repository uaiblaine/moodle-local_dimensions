s/        \$transaction = \$DB->start_delegated_transaction\(\);\n//;
s/            \$transaction->allow_commit\(\);\n//;
s/\$transaction->rollback\(\$e\);/throw \$e;/;
