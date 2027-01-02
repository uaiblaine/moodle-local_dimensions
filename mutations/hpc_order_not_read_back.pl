s/const outcome = await plans\.readTemplate\(id, true\);/const outcome: {kind: string, detail?: TemplateDetail} = {kind: "lost"};/; s/outcome\.detail\.competencies/outcome.detail!.competencies/;
