# Queue the scripts only for a form that was not sent, as when definition_after_data() did.
s/(public function render\(\) \{\n        global \$PAGE;\n)/$1\n        if (\$this->is_submitted()) {\n            return parent::render();\n        }\n/;
