s/self::lock_plans\(\$templateid, 60\)/self::lock_plans(\$templateid * 1000000 + \$cohortid, 60)/m;
