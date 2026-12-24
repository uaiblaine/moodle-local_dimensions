s/(\n\s*)('canmanage' => competency_framework::can_manage_context\(\$framework->get_context\(\)\),)/$1'deletable' => competency::can_all_be_deleted(competency::get_ids_by_frameworkid(\$id)),$1$2/;
