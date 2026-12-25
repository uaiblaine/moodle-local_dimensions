# Queue the scripts only for a form that was not sent, as when definition_after_data() did.
s/(            \$this->redraw_parent\(\);\n        \}\n)/$1        if (\$this->is_submitted()) {\n            return parent::render();\n        }\n/;
