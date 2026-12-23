H=900
K=lambda *a: ''.join(f'<kbd>{x}</kbd>' for x in a)
def menu(items, w, st='position:relative'):
    out=''
    for m in items:
        if m is None: out+='<div class="ms"></div>'
        elif isinstance(m,str): out+=f'<p class="mh">{m}</p>'
        else:
            i,t,k,*r=m; r=r[0] if r else ''
            lead = f'<span class="box {"on" if i=="on" else ""}">{ic("tick","s") if i=="on" else ""}</span>' if i in('on','off') else (ic(i) if i else '')
            out+=f'<button type="button" role="menuitem" class="mi {"d" if "d" in r else ""}" style="{"font-weight:600" if "s" in r else ""}">{lead}{t}<span class="k">{k}</span>{ic("tick") if "s" in r else ""}</button>'
    return f'<div class="menu" role="menu" style="{st};width:{w}px">{out}</div>'
NODE=[('pen','Editar…',K('⌥','Enter')),('name','Renomear',K('F2')),('plus','Adicionar filha',''),('under','Adicionar irmã abaixo',K('⌘','Enter')),None,('move','Mover para…',''),('up','Mover para cima',K('⌥','↑')),('down','Mover para baixo',K('⌥','↓')),None,('rule','Definir regra…',''),('link','Vincular cursos e atividades…',''),('ligar','Relacionar no mapa',''),('focus','Ver só este ramo',''),None,('trash','Excluir…',K('Del'),'d')]
# 1
board('Main.dc.html','1 · Ambas, com uma competência selecionada',1440,H, page(bar(), tree(rows())+SPL+mapmain()+SPL+panel(MAIN)))
# 2
def cell(t, d, inner, h=150): return f'<section style="display:grid;gap:8px;align-content:start"><h3 class="lab">{t}</h3><p class="cap1" style="min-height:41px">{d}</p><div class="map" style="height:{h}px;border:1px solid var(--line);border-radius:12px">{inner}</div></section>'
def rcell(t,inner): return f'<div style="display:grid;gap:6px;align-content:start"><div style="padding:8px;border:1px solid var(--line);border-radius:12px">{inner}</div><span class="cap1">{t}</span></div>'
S=('Seleção de recursos','2',f'HUBUX-2.1 {R} {L}','3'); SN='Seleção de recursos'
g=f'''<div style="padding:32px;display:grid;gap:24px">
<header><h1 style="font-size:28px;font-weight:600">Um gesto, um significado</h1><p class="cap1" style="margin-top:4px;font-size:16px">As ações ficam no nó, no pane onde você está. O painel só mostra dados.</p></header>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px">
{cell('Repouso','Nome primeiro. Nenhum botão de ação.',card(44,72,*S))}
{cell('Pairar','Três ações e a caixa de marcar, sem clicar antes.',card(44,72,*S,cls='hov',pick=False)+tools(56,43,False))}
{cell('Clicar','Seleciona, mostra os dados no painel e fixa a barra com mais duas ações.',card(44,72,*S,cls='cur')+tools(56,43))}
{cell('Duplo clique','Abre o formulário de edição.',f'<div class="dlg" style="left:28px;right:28px;top:16px"><header style="padding:8px 12px">Editar competência{ic("x")}</header><div class="b" style="padding:10px 12px"><div class="fld"><span class="l">Nome</span><span class="in" style="height:32px">{SN}</span></div></div></div>')}
</div>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 24px">
{rcell('Repouso',row(SN,'2',1,False,'3',marks=M_RULE))}
{rcell('Pairar: a linha inteira arrasta',row(SN,'2',1,False,'',cls='hov',pick=False,tools=rowtools()))}
{rcell('Selecionada: a barra fica. As outras ações estão no ⋮',row(SN,'2',1,False,'',cls='cur',tools=rowtools()))}
{rcell('Marcada para lote: caixa cheia, só contorno',row(SN,'2',1,False,'3',marks=M_RULE,cls='pick',pick=True))}
{rcell('Foco do teclado: anel, sem selecionar',row(SN,'2',1,False,'3',marks=M_RULE,cls='foc',pick=False))}
{rcell('Selecionada na visão Árvore, onde há largura',row(SN,'2',1,False,'',cls='cur',tools=rowtools(True)))}
</div>
<div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:40px;align-items:start">
<section><h2 class="lab" style="margin-bottom:8px">Toda ação do mouse tem tecla</h2><ul class="list">
{''.join(f'<li>{a}<span class="m" style="font-size:14px;display:inline-flex;gap:4px">{k}</span></li>' for a,k in (
('Clicar: selecionar e mostrar no painel',K('Enter')),('Duplo clique: editar',K('⌥','Enter')),('Botão direito ou ⋮: menu completo',K('⇧','F10')),('Caixa ou ⌘ clique: marcar para lote',K('Espaço')),('Arrastar entre irmãs',K('⌥','↑')+' '+K('⌥','↓')),('Arrastar para outro lugar','Mover para…, no menu')))}
</ul><p class="cap1" style="margin-top:12px">Tab entra na árvore uma vez só; as setas andam por ela. Os botões da linha e do cartão ficam fora do Tab, porque o menu os repete para o teclado.</p></section>
<section><h2 class="lab" style="margin-bottom:8px">O menu completo</h2>{menu(NODE,340)}<p class="cap1" style="margin-top:12px">Saíram dois itens: “Nova primeira filha”, que segue em {K('⇧','⌘','Enter')}, e “Escolher o novo pai no mapa”, que passou para dentro de “Mover para…”.</p></section></div></div>'''.replace('no pane onde você está','no lado onde você está')
board('Gestos.dc.html','2 · O nó: pairar, clicar, duplo clique',1440,1170,g)
# 3
dr=lambda *a,**k: row(*a,**k)
dragrows=''.join([
 dr('Envolvimento profissional','1',1,False,'4',id='HUBUX-1'), dr('Recursos digitais','2',1,True,'3',id='HUBUX-2',marks=M_RULE),
 dr('Seleção de recursos','2',2,False,'3',id='HUBUX-2.1',marks=M_RULE), dr('Criação e modificação','2',2,False,'2',id='HUBUX-2.2',st='opacity:.45'),
 dr('Gestão, proteção e compartilhamento','2',2,False,'1',id='HUBUX-2.3'), dr('Ensino e aprendizagem','3',1,True,'4',id='HUBUX-3',cls='into'),
 dr('Ensino','3',2,False,'2',id='HUBUX-3.1'), '<div class="drop" style="--x:44px"></div>', dr('Orientação','3',2,False,'1',id='HUBUX-3.2'),
 dr('Aprendizagem colaborativa','3',2,False,'2',id='HUBUX-3.3'), dr('Aprendizagem autorregulada','3',2,None,'',id='HUBUX-3.4'),
 dr('Avaliação','4',1,False,'3',id='HUBUX-4'), dr('Empoderamento dos estudantes','5',1,False,'2',id='HUBUX-5')])
def ghost(x,y,note,w=300,bad=False,under=False): return f'<div class="row" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;z-index:9;padding-left:12px;border:1px solid var(--cline);background:var(--raised);box-shadow:var(--lg)"><span class="sw" style="background:{COL["2"]}"></span><span class="n" style="font-weight:600">Criação e modificação</span><span class="grow"></span><span class="c">+ 2 filhas</span></div><span class="tip" style="left:{x if under else x+w+8}px;top:{y+42 if under else y+5}px;{"background:var(--da-i)" if bad else ""}">{note}</span>'
dlg=f'''<div class="dlg" role="dialog" aria-label="Mover Criação e modificação" style="position:relative"><header>Mover “Criação e modificação”{ib("x","Fechar")}</header><div class="b">
<div class="fld"><span class="l">Dentro de</span><span class="in">Ensino e aprendizagem{ic("search")}</span></div>
<div class="fld"><span class="l">Posição</span><span class="in">2: depois de Ensino{ic("down","s")}</span></div>
<div class="note">{ic("warn")}<span>A regra de <b>Recursos digitais</b> será apagada, porque a lista de filhas muda.</span></div></div>
<footer>{btn("Cancelar")}{btn("Mover","", "p")}</footer></div>'''
mini=lambda t,inner,h: f'<section style="display:grid;gap:8px"><h3 class="lab">{t}</h3><div style="position:relative;height:{h}px;padding:8px;border:1px solid var(--line);border-radius:12px;overflow:hidden">{inner}</div></section>'
inside=row('Ensino','3',1,False,'2',cls='into')+row('Orientação','3',1,False,'1')+ghost(150,32,'Filha de Ensino, no fim',290,under=True)
refuse=row('Criação e modificação','2',1,True,'2',st='opacity:.45')+row('Produz materiais próprios','2',2,None,'')+ghost(90,56,'Não cabe dentro dela mesma',290,True,True)
done=row('Ensino','3',1,False,'2')+row('Criação e modificação','2',1,False,'2',cls='cur')+f'<div class="toast" role="status" style="left:8px;right:8px;bottom:8px"><span class="grow">Movida para Ensino e aprendizagem, posição 2</span><button type="button">Desfazer</button></div>'
board('Arrastar.dc.html','3 · Árvore: arrastar e soltar',1440,1380, page(bar('Árvore'), f'<div class="tree" style="flex:1 1 auto">{thead()}{rootrow()}{dragrows}{ghost(300,340,"Em Ensino e aprendizagem, posição 2 de 5",330)}</div>'+SPL+panel(phead('Competência · HUBUX-2.2','Criação e modificação')+uses(None,('5','2','1'))+'<div class="sec"><h3>Como se conclui</h3><p class="big">Sem regra</p><p class="sub">A avaliação é manual</p></div>'+desc('Criação e modificação')+FOLDS))+f'''<div style="display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:40px;padding:28px 32px">
<div style="display:grid;gap:20px;align-content:start"><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">{mini("Soltar em cima: vira filha",inside,120)}{mini("Lugar recusado",refuse,140)}</div>{mini("Depois de soltar",done,148)}<p class="cap1">Na linha da estrutura, vai para o primeiro nível. Parada sobre um ramo fechado, ele abre. {K("Esc")} cancela.</p></div>
<div style="display:grid;gap:12px;align-content:start">{dlg}<p class="cap1">Abre ao soltar só quando a mudança apaga uma regra. Em “Mover para…” abre sempre: é o caminho do teclado.</p></div></div>''')
# 4
def usel(rowsx): return f'<ul class="list" style="margin:0 20px 12px">{"".join(f"<li><a class=lk href=#>{e(a)}</a>{X}<span class=m>{m}</span></li>" for a,m in rowsx)}</ul>'
X=ic('ext','s')
TP=[('Trilha de ingresso docente','Visível'),('Autoria e curadoria','Visível'),('Avaliação para coordenadores','Oculto')]
CR=[('Introdução à docência digital','FORM-101'),('Autoria de materiais abertos','FORM-102'),('Acessibilidade em materiais didáticos','FORM-105'),('Proteção de dados na escola','FORM-106')]
wide_list='<div style="padding:0 20px 16px"><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr style="color:var(--muted);font-size:12px"><th style="padding:6px 0">Modelo de plano</th><th>Situação</th><th style="text-align:right">Competências</th></tr></thead><tbody>'+''.join(f'<tr style="border-top:1px solid var(--line);height:38px"><td><a class="lk" href="#">{a}</a></td><td><span class="st {c}">{s_}</span></td><td class="num" style="text-align:right">{n}</td></tr>' for a,s_,c,n in (('Trilha de ingresso docente','Visível','ok','4'),('Autoria e curadoria','Visível','ok','4'),('Avaliação para coordenadores','Oculto','','4')))+'</tbody></table></div>'
frame=lambda inner,w,h=680: f'<div style="position:relative;display:flex;width:{w}px;height:{h}px;border:1px solid var(--line);border-radius:12px;overflow:hidden">{inner}</div>'
fig=lambda t,d,inner: f'<section style="display:grid;gap:8px;align-content:start"><h2 class="lab">{t}</h2><p class="cap1" style="min-height:41px">{d}</p>{inner}</section>'
rootp=f'<div class="ph">{ptop("Estrutura · HUBUX")}<h2>Competências digitais docentes</h2><p class="path">{ic("eye")}Visível · Sistema</p></div><div class="sec"><h3>Descrição</h3><p>Referencial interno para docentes, revisto a cada ano.</p></div><div class="sec" style="padding-bottom:4px"><h3>Situação</h3>'+''.join(f'<button type="button" class="num-l"><b class="num">{a}</b>{b}{ic("right","s")}</button>' for a,b in (('29','sem uso, no verificador'),('4','com regra, na lente Regras'),('5','pares relacionados, na lente Relações')))+f'</div>'+fold('Níveis','Domínio, Competência, Indicador')+fold('Escala','Padrão, 2 níveis')
rail=f'<div style="width:240px" class="map">{tools(8,83)}{card(4,112,"Seleção de recursos","2",f"HUBUX-2.1 {R} {L}","3",cls="cur",w=230)}</div><div style="width:45px;padding:8px 6px;border-left:1px solid var(--line);display:grid;align-content:start;justify-items:center">{ib("show","Mostrar o painel",cls="hov")}</div><span class="tip" style="right:52px;top:12px">Mostrar o painel</span>'
SPR='<div class="split" style="width:3px;background:var(--ring)"></div>'
board('Painel.dc.html','4 · Painel: lista curta, largo, recolhido e estrutura',1640,840,f'''<div style="padding:32px;display:grid;grid-template-columns:360px 520px 286px 340px;gap:24px">
{fig('Até 5: a lista abre ali mesmo','A seta para baixo avisa. Cada curso abre em outra aba.',frame(panel(phead('Competência · HUBUX-1.1','Comunicação institucional','Envolvimento profissional')+uses(0,('4','2','1'))+usel(CR)+'<div class="sec"><h3>Como se conclui</h3><p class="big">Concluir todas as filhas</p><p class="sub">Ao cumprir, só anexa uma evidência</p></div>'+desc('Comunicação institucional'),358),360))}
{fig('Alargado até 520 px','Arraste a divisa. Pelo teclado, Tab até ela e as setas movem 24 px; Enter recolhe.',frame(SPR+panel(phead()+uses(2)+wide_list+RULE+DESC+RELS,515),520))}
{fig('Recolhido','O mapa ganha o espaço. As ações continuam no cartão.',frame(rail,286))}
{fig('Nada selecionado: a estrutura','Cada número leva a um lugar, e a linha diz qual.',frame(panel(rootp,338),340))}
</div>''')
# 5
PK={'2.1','2.3','5'}
pkpanel=f'<div class="ph"><div class="top"><span class="eye grow">Marcadas</span>{ib("hide","Ocultar o painel")}</div></div><ul class="list" style="padding:0 12px 0 20px;margin-top:-12px">'+''.join(f'<li><span style="width:4px;height:20px;border-radius:4px;background:{COL[d]}"></span><span><span style="display:block;font-weight:600">{n}</span><span class="cap1" style="font-size:12px">{q}</span></span><span class="grow"></span>{ib("x","Desmarcar "+n)}</li>' for n,d,q in (('Seleção de recursos','2','HUBUX-2.1 · 38 cursos'),('Gestão, proteção e compartilhamento','2','HUBUX-2.3 · 1 curso'),('Empoderamento dos estudantes','5','HUBUX-5 · 2 filhas')))+'</ul>'
dock=f'<div class="dock" role="region" aria-label="Ações em lote"><strong class="num">3 marcadas</strong>{btn("Definir aparência…","pal","p")}{btn("Mover para…","move")}{btn("Limpar seleção")}{btn("Excluir…","trash","d")}</div>'
board('Selecao.dc.html','5 · Seleção múltipla',1440,H, page(bar(), f'<div style="position:relative;display:flex;flex:1 1 auto;min-width:0">{tree(rows(cur="",picks=PK))}{SPL}{mapmain(cur="",tool=False,picks=PK)}{dock}</div>'+SPL+panel(pkpanel)).replace('aria-label="Mapa" style=""','aria-label="Mapa" style="bottom:80px"'))
# 6
subs={'1':'0 cursos','2':'0 cursos','3':'0 cursos','4':'0 cursos','5':'0 cursos','2.1':'38 cursos','2.2':'5 cursos','2.3':'1 curso'}
none='border-style:dashed;border-color:var(--cline);box-shadow:none'
stl={**{k:none for k in '12345'},'2.1':'background:var(--in-e)','2.2':'background:var(--in-e)','2.3':'background:var(--in-t)'}
sw=lambda s_,t,n: f'<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:4px;{s_}"></span>{t} <b class="num" style="font-weight:600">{n}</b></span>'
legend=f'<div class="cap" style="position:absolute;right:12px;bottom:12px;gap:12px;padding:3px 12px 3px 3px;font-size:12px;height:40px"><b style="font-weight:600;padding-left:9px">Cursos</b>{sw("border:1px dashed var(--cline)","nenhum","30")}{sw("background:var(--in-t)","1 a 4","8")}{sw("background:var(--in-e)","5 ou mais","5")}</div>'
LM=[('eyeoff','Nenhuma',''),('link','Uso','','s'),('rule','Regras',''),('rel','Relações',''),None,'Contar o uso por',('','Cursos','','s'),('','Atividades',''),('','Modelos de plano',''),('','Planos de aprendizagem','')]
lensmenu=menu(LM,220,'position:absolute;right:178px;top:52px')
b6=page(bar(lens='uso'), tree(rows(lens=subs))+SPL+mapmain(tool=False,sub=subs,stl=stl,extra=legend,short=True)+SPL+panel(MAIN)).replace('class="map"','class="map lens"').replace('<div class="panes">',lensmenu+'<div class="panes">')
board('Lentes.dc.html','6 · Lente de uso, com o menu aberto',1440,H,b6)
# 7
vf=lambda n: f'<li style="padding:0"><button type="button" style="display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:0;border:0;background:none;text-align:start">{n}<span class="grow"></span>{ic("right","s")}</button></li>'
chk=f'<div class="ph"><div class="top"><span class="eye grow">Verificador · lido agora</span>{ib("redo","Verificar de novo")}{ib("x","Fechar o verificador")}</div><h2>29 competências sem uso</h2><p class="path">Nenhum curso, atividade ou modelo as usa.</p></div>'+''.join(f'<div class="sec" style="padding:12px 20px 8px"><h3>{g_}</h3><ul class="list">{"".join(vf(n) for n in ns)}</ul></div>' for g_,ns in (('Envolvimento profissional · 8',('Envolvimento profissional','Usa canais oficiais com estudantes e famílias','Adapta a mensagem ao público','Prática reflexiva')),('Recursos digitais · 4',('Recursos digitais','Produz materiais próprios','Remixa recursos abertos'))))+'<div style="padding:4px 20px"><button type="button" class="lk">Mostrar as outras 22</button></div>'
b7=page(bar(chkon=True), tree(rows(cur='1',warn=('1','2','3','4','5')))+SPL+mapmain(cur='1',tool=False,sub={k:f'{ic("warn","s")}Sem uso' for k in '12345'},extra=tools(16,423-400) if False else '')+SPL+panel(chk))
b7=b7.replace('<span class="col" style="left:16px">Nível 1 · Domínio</span>','').replace('<div class="cap zoom"','<div class="tools" role="toolbar" aria-label="Ações" style="left:16px;top:23px">'+btn('Editar','pen','sm')+ib('plus','Adicionar filha')+f'<button type="button" class="btn p">{ic("link")}Vincular</button>'+ib('rule','Definir regra')+'<span class="vsep"></span>'+ib('dots','Mais ações')+'</div><div class="cap zoom"')
board('Verificador.dc.html','7 · Verificador: a lista leva ao nó, o nó resolve',1440,H,b7)
# 8
circ=lambda i: f'<span style="display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:var(--inset);color:var(--muted)">{ic(i)}</span>'
emp=lambda i,t,d,act,st='': f'<div style="flex:1;display:grid;place-content:center;justify-items:center;gap:8px;padding:32px;text-align:center;{st}">{circ(i)}<h2 style="font-size:16px;font-weight:600">{t}</h2><p class="cap1" style="max-width:360px">{d}</p>{act}</div>'
empty=emp('tree','Esta estrutura ainda não tem competências','Comece pelo primeiro nível, que aqui se chama Domínio.',f'{btn("Adicionar domínio","plus","p","margin-top:8px")}<button type="button" class="lk" style="margin-top:4px">ou importe um arquivo CSV</button>')
sk=lambda w,h=12,st='': f'<span class="sk" style="width:{w}px;height:{h}px;{st}"></span>'
skrows=''.join(f'<div class="row" style="padding-left:{44+16*l}px">{sk(4,20)}{sk(w)}</div>' for l,w in ((0,170),(0,120),(1,130),(1,150),(1,190),(0,150),(0,80),(0,190)))
skmap='<div class="map"><span class="vh" role="status">Carregando a estrutura…</span>'+''.join(f'<div class="card" style="left:{x}px;top:{y}px;box-shadow:none"><span class="bd sk"></span><span class="tx">{sk(130)}{sk(70,10,"margin-top:8px")}</span></div>' for x,y in ((16,24),(16,124),(16,224),(16,324),(316,56),(316,156),(316,256)))+'</div>'
skpan=f'<div class="ph">{sk(120,10)}{sk(210,20,"margin-top:12px")}{sk(100,10,"margin-top:12px")}</div><div class="uses">{"".join(f"<span class=sk style=height:62px></span>" for _ in range(3))}</div><div class="sec">{sk(90,10)}{sk(200,14,"margin-top:10px")}</div><div class="sec">{sk(90,10)}{sk(280,12,"margin-top:10px")}{sk(240,12,"margin-top:8px")}</div>'
fr2=lambda t,inner: f'<section style="display:grid;gap:12px"><h2 class="lab">{t}</h2><div style="display:flex;height:260px;border:1px solid var(--line);border-radius:12px">{inner}</div></section>'
board('Estados.dc.html','8 · Vazio, carregando, sem resultado e falha',1440,1330, f'<div style="padding-bottom:24px"><h2 class="lab" style="padding:24px 32px 0">Estrutura vazia</h2>{ws(bar("Árvore",n="0",found=""),empty,380)}<h2 class="lab" style="padding:28px 32px 0">Carregando: o esqueleto já tem a forma da página</h2>{ws(bar(n="",found=""),tree(skrows,h="<div class=thead></div>")+SPL+skmap+SPL+panel(skpan),480)}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:28px 32px 0">{fr2("Busca sem resultado",emp("search","Nenhuma competência com “avalição”","Confira a escrita ou busque pelo identificador.",btn("Limpar a busca",st="margin-top:8px")))}{fr2("Falha ao carregar um ramo",emp("warn","Não deu para abrir Recursos digitais","O resto da estrutura continua aqui.",btn("Tentar de novo","redo",st="margin-top:8px")))}</div></div>')
# 9
rp=phead('Competência · HUBUX-2.1')+RULE+DESC+RELS+'<div class="sec"><h3>Onde é usada</h3><p class="sub">Você não tem acesso ao uso desta competência.</p></div>'+fold('Escala','Padrão, 2 níveis')
board('Leitor.dc.html','9 · Leitor, sem permissão de gerir',1440,H, page(bar(ctx='Formação docente',reader=True,found=''), tree(rows(reader=True))+SPL+mapmain(tool=False,reader=True)+SPL+panel(rp),who='LH').replace('HUBUX-','HUBUXCAT-'))
# 10
big=''.join([rootrow('S0LOAD: 2,000 competencies'),row('Domain 1','1',1,True,'10',id='S0-1'),row('Competency 1.1','1',2,True,'24',id='S0-1.1',marks=M_RULE)]+[row(f'Indicator 1.1.{i}','1',3,None,'',id=f'S0-1.1.{i}',cls='cur' if i==3 else '') for i in range(1,8)]+[row('Mostrar mais 17','x',3,None,'').replace('class="n"','class="n" style="color:var(--accent);font-weight:500"').replace('var(--cline)"','transparent"')]+[row(f'Competency 1.{i}','1',2,False,'24',id=f'S0-1.{i}',marks=M_RULE if i==5 else '') for i in (2,3,4,5,6)])
Yb=[52,152,252,352,452]
bm='<div class="map">'+f'<svg class="e" aria-hidden="true">{edges(248,84,[y+32 for y in Yb],316)}</svg><span class="col" style="left:16px">Nível 2 · Competência</span><span class="col" style="left:316px">Nível 3 · Indicador</span>'+card(16,52,'Competency 1.1','1',f'S0-1.1 {R} {L}','24',op=True)+''.join(card(16,y,f'Competency 1.{i+2}','1',f'S0-1.{i+2}','24') for i,y in enumerate(Yb[1:]))+''.join(card(316,y,f'Indicator 1.1.{i+1}','1',f'S0-1.1.{i+1}',cls='cur' if i==2 else '') for i,y in enumerate(Yb))+tools(328,223)+f'{zoom()}</div>'
bp=phead('Indicador · S0-1.1.3','Indicator 1.1.3','Domain 1 › Competency 1.1')+uses(None,('0','0','0'))+'<div class="sec"><h3>Como se conclui</h3><p class="big">Sem regra</p><p class="sub">A avaliação é manual</p></div>'+fold('Escala','Padrão, 2 níveis')+fold('Aparência','Não definida')+fold('Política de validade','Técnica')
board('Grande.dc.html','10 · Estrutura grande: 2.008 competências',1440,H, page(bar(fw='S0LOAD: 2,000 competencies',n='2.008',found='4.016'), tree(big,h=thead('2.008 competências'))+SPL+bm+SPL+panel(bp)))
# 11
T4='width:44px;height:44px'
def mbar(v): return f'<div style="display:grid;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line)"><button type="button" class="ctl" style="height:44px"><b>Competências digitais docentes</b><span class="grow"></span>{ic("down","s")}</button><div style="display:flex;gap:8px"><div class="seg" role="group" aria-label="Visão" style="flex:1">'+''.join(f'<button type="button" class="grow {"on" if x==v else ""}" style="height:36px">{x}</button>' for x in ('Árvore','Mapa'))+f'</div>{ib("search","Buscar",st=T4+";background:var(--inset)")}{ib("dots","Mais opções da visão",st=T4+";background:var(--inset)")}</div></div>'
def mrow(n,d,l=1,op=None,c='',cls='',t='',marks=''): return row(n,d,l,op,c,cls=cls,tools=t,st='height:48px;padding-left:12px',gut=False,marks=marks)
T44=f'<span style="display:inline-flex;margin-right:-8px">{ib("pen","Editar",st=T4)}{ib("dots","Mais ações",st=T4)}</span>'
mrows=rootrow(st='height:48px;padding-left:12px',gut=False,tools=f'<span style="display:inline-flex;margin-right:-8px">{ib("plus","Adicionar domínio",st=T4)}{ib("dots","Ações da estrutura",st=T4)}</span>')+mrow('Envolvimento profissional','1',1,False,'4')+mrow('Recursos digitais','2',1,True,'3',marks=M_RULE)+mrow(SN,'2',2,False,'',cls='cur',t=T44)+mrow('Criação e modificação','2',2,False,'2')+mrow('Gestão, proteção e compartilhamento','2',2,False,'1')+mrow('Ensino e aprendizagem','3',1,False,'4')+mrow('Avaliação','4',1,False,'3')+mrow('Empoderamento dos estudantes','5',1,False,'2')
handle='<div style="display:grid;place-items:center;height:20px"><span style="width:36px;height:4px;border-radius:4px;background:var(--cline)"></span></div>'
peek=f'<div class="sheet" style="height:112px">{handle}<div style="display:flex;align-items:center;gap:8px;padding:0 8px 0 20px"><div class="grow"><p class="eye">Competência · HUBUX-2.1</p><h2 style="font-size:16px;font-weight:600">{SN}</h2><p class="cap1">38 cursos · 12 atividades · 3 modelos</p></div>{ib("up","Ver detalhes",st=T4)}</div></div>'
sheet=f'<div style="position:absolute;inset:0;background:rgba(0,0,0,.4)"></div><div class="sheet" style="height:690px;overflow:hidden">{handle}<div style="display:flex;align-items:start;padding:0 8px 12px 20px"><div class="grow"><p class="eye">Competência · HUBUX-2.1</p><h2 style="font-size:20px;font-weight:600">{SN}</h2><p class="path">Recursos digitais</p></div>{ib("x","Fechar",st=T4)}</div>{uses(2)}{usel(TP)}{RULE}{DESC}{RELS}{FOLDS}</div>'
mm=f'<div class="map" style="position:absolute;inset:173px 0 0"><svg class="e" aria-hidden="true">{edges(-20,232,[132,232,332],64)}</svg><span class="col" style="left:64px">Nível 2 · Competência</span>'+card(64,100,SN,'2',f'HUBUX-2.1 {R} {L}','3',cls='cur',w=270)+card(64,200,'Criação e modificação','2','HUBUX-2.2','2',w=270)+card(64,300,'Gestão, proteção e compartilhamento','2',f'HUBUX-2.3 {L}','1',w=270)+f'<div class="tools touch" style="left:64px;top:44px">{btn("Editar","pen","p")}{ib("plus","Adicionar filha")}{ib("dots","Mais ações")}</div><div class="cap" style="position:absolute;left:12px;bottom:128px">{ib("aim","Enquadrar",st=T4)}</div></div>'
nar=menu([('off','Marcar várias',''),None,('lens','Lente',ic('right','s')),('check','Verificar','29'),('opts','Opções de exibição',ic('right','s')),None,('globe','Contexto: Sistema',ic('right','s'))],280,'position:absolute;right:16px;top:164px').replace('class="mi "','class="mi " ').replace('min-height','min-height')
ph=lambda t,inner: f'<section style="display:grid;gap:12px"><h2 class="lab">{t}</h2><div class="phone"><nav class="nav" aria-label="Site"><b>Campus</b><span class="grow"></span><span class="av">AU</span></nav>{inner}</div></section>'
tr=f'<div style="padding:8px">{mrows}</div>'
board('Estreito.dc.html','11 · Largura estreita (390 px)',1760,960,f'<div style="padding:32px;display:flex;gap:40px;justify-content:center">{ph("Árvore: o toque seleciona",mbar("Árvore")+tr+peek)}{ph("Mapa: uma coluna por vez",mbar("Mapa")+mm+peek)}{ph("Detalhes em folha, que rola",mbar("Árvore")+tr+sheet)}{ph("O ⋮ da visão",mbar("Árvore")+tr+nar)}</div>')
# 12
board('Escuro.dc.html','12 · Modo escuro',1440,H, page(bar(), tree(rows())+SPL+mapmain()+SPL+panel(phead()+uses(None)+RULE+DESC+RELS+FOLDS)),dark=True)
# 13
fr=lambda n,i,c,h=False,on=False: f'<button type="button" class="mi" role="menuitemradio" aria-checked="{str(on).lower()}" style="min-height:36px;{"font-weight:600" if on else ""}"><span>{n}</span>{"<span class=st>"+ic("eyeoff","s")+"Oculta</span>" if h else ""}<span class="h num" style="font-weight:400">{i} · {c}</span>{ic("tick") if on else "<span style=width:16px></span>"}</button>'
fm=f'<div class="menu" style="position:relative;width:440px"><label class="find" style="margin:4px;height:36px">{ic("search")}Buscar estrutura</label>{fr("Competências digitais docentes","HUBUX","43",on=True)}{fr("S0LOAD: 2,000 competencies","S0LOAD","2.008")}{fr("Chip check framework","chipcheck","3",h=True)}<div class="ms"></div><button type="button" class="mi">{ic("plus")}Nova estrutura…</button><button type="button" class="mi">{ic("upload")}Importar CSV…</button><button type="button" class="mi" role="menuitemcheckbox" aria-checked="true">{box(True)}Mostrar estruturas ocultas</button></div>'
rm=menu([('pen','Editar estrutura…',K('⌥','Enter')),('scale','Configurar a escala…',''),('name','Nomear os níveis…',''),('plus','Adicionar domínio',''),None,('eyeoff','Ocultar',''),('copy','Duplicar',''),('download','Exportar CSV',''),None,('trash','Excluir…',K('Del'),'d')],320)
pal=f'<div class="dlg" style="position:relative;width:520px"><div style="display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--line)">{ic("search")}<span class="grow" style="font-size:16px">sele|</span><kbd>Esc</kbd></div><div style="padding:4px"><p class="mh">Competências</p><button type="button" class="mi hov"><span style="font-weight:600">{SN}</span><span class="h" style="margin-left:4px">HUBUX-2.1 · Recursos digitais</span><span class="k"><kbd>Enter</kbd></span></button><p class="mh">Em {SN}</p><button type="button" class="mi">{ic("pen")}Editar…<span class="k">{K("⌥","Enter")}</span></button><button type="button" class="mi">{ic("move")}Mover para…</button><p class="mh">Visão</p><button type="button" class="mi">{ic("map")}Mostrar o mapa</button></div></div>'
om=menu([('on','Identificadores',''),('off','Nome do nível',''),('on','Regra',''),None,('expand','Expandir tudo',''),('collapse','Recolher tudo','')],280)
lm2=menu(LM,280)
sec=lambda t,d,inner: f'<section style="display:grid;gap:6px;align-content:start"><h2 class="lab">{t}</h2><p class="cap1" style="margin-bottom:6px">{d}</p>{inner}</section>'
board('Menus.dc.html','13 · Menus e paleta',1440,960,f'<div style="padding:32px;display:grid;grid-template-columns:440px 320px 520px;gap:40px 40px">{sec("Trocar de estrutura","Mostra o que a aba Estruturas mostrava.",fm)}{sec("Ações da estrutura","No ⋮ da primeira linha da árvore.",rm)}{sec("Paleta","Abre curta; o resto aparece ao digitar.",pal)}{sec("Lente","A medida do uso fica no mesmo menu.",lm2)}{sec("Opções de exibição","“Regra” volta, como na visão clássica.",om)}</div>')
# 14 · More than five: a window
NM=['Acessibilidade em materiais didáticos','Acessibilidade em materiais didáticos, turma 2','Acessibilidade em materiais didáticos, turma 3','Acessibilidade em materiais didáticos, turma 4','Autoria de materiais abertos','Autoria de materiais abertos, turma 2','Autoria de materiais abertos, turma 3','Autoria de materiais abertos, turma 4','Avaliação formativa na prática','Avaliação formativa na prática, turma 2','Avaliação formativa na prática, turma 3']
NC=['FORM-105','FORM-115','FORM-125','FORM-135','FORM-102','FORM-112','FORM-122','FORM-132','FORM-104','FORM-114','FORM-124']; NI=[92,82,72,62,41,31,111,101,75,65,55]
win=f'''<div style="position:absolute;inset:0;z-index:29;background:rgba(0,0,0,.45)"></div><div class="dlg" role="dialog" aria-label="Onde é usada" style="left:310px;top:130px;width:820px;height:640px;display:flex;flex-direction:column"><header style="font-size:18px">Onde “Seleção de recursos” é usada{ib("x","Fechar")}</header>
<div class="utabs"><button type="button" class="on">Cursos <small class="num">38</small></button><button type="button">Atividades <small class="num">12</small></button><button type="button">Modelos <small class="num">3</small></button></div>
<div style="padding:12px 20px"><label class="find">{ic("search")}Buscar em 38 cursos</label></div><div style="position:relative;flex:1;overflow:hidden;padding:0 28px 0 20px"><span style="position:absolute;right:8px;top:4px;width:8px;height:120px;border-radius:4px;background:var(--cline)"></span><table style="width:100%;border-collapse:collapse;text-align:left"><thead><tr style="color:var(--muted);font-size:12px"><th style="padding:8px 0">Curso {ic("up","s")}</th><th>Nome curto</th><th style="text-align:right">Inscritos</th></tr></thead><tbody>{"".join(f'<tr style="border-top:1px solid var(--line);height:40px"><td><a class="lk" href="#">{a}</a></td><td>{b}</td><td class="num" style="text-align:right">{c}</td></tr>' for a,b,c in zip(NM,NC,NI))}</tbody></table></div><footer style="justify-content:flex-start;color:var(--muted);font-size:13px">38 cursos. Cada um abre em outra aba.</footer></div>'''
board('Janela.dc.html','14 · Mais de 5: a lista abre em janela',1440,H, page(bar(), tree(rows())+SPL+mapmain()+SPL+panel(MAIN))+win)
# 15 · Linking
def pt(x,y): return f'<span class="pt" style="left:{x}px;top:{y}px"></span>'
lb=f'<div class="linkbar"><div class="seg" role="group" aria-label="O que ligar"><button type="button" class="on">{ic("rel")}Relacionar</button><button type="button">{ic("map")}Mudar de pai</button></div><span>Arraste de um cartão a outro, ou clique nos dois</span>{btn("Pronto")}</div>'
LX,RX=60,400
PTR='<svg aria-hidden="true" viewBox="0 0 20 24" style="position:absolute;z-index:6;left:{x}px;top:{y}px;width:20px;height:24px"><path d="M3 2v16.5l4.3-4 2.9 6.6 2.9-1.3-2.9-6.4H16z" fill="#1d2125" stroke="#fff" stroke-width="1.5"/></svg>'
ptr=lambda x,y: PTR.replace('{x}',str(x)).replace('{y}',str(y))
L1=[('Envolvimento profissional','1','HUBUX-1','4',86,''),('Recursos digitais','2',f'HUBUX-2 {R}','3',196,''),('Ensino e aprendizagem','3','HUBUX-3','4',306,'yes'),('Avaliação','4','HUBUX-4','3',398,''),('Empoderamento dos estudantes','5','HUBUX-5','2',490,'')]
L2=[('Seleção de recursos','2',f'HUBUX-2.1 {R} {L}','3',100,''),('Criação e modificação','2','HUBUX-2.2','2',196,'from'),('Gestão, proteção e compartilhamento','2',f'HUBUX-2.3 {L}','1',292,''),('Acessibilidade e inclusão','5',f'HUBUX-5.1 {L}','1',442,''),('Diferenciação e personalização','5','HUBUX-5.2','',538,'')]
arc=lambda y1,y2,c,o,x=RX+232: f'<path class="{c}" d="M{x} {y1}C{x+o} {y1} {x+o} {y2} {x} {y2}"/>'
over=lambda inner: f'<svg class="e" aria-hidden="true" style="z-index:4;pointer-events:none">{inner}</svg>'
dot=lambda x,y,c='#03a51a': f'<circle cx="{x}" cy="{y}" r="6" fill="{c}" stroke="none"/>'
lm=f'<div class="map"><svg class="e" aria-hidden="true">{edges(LX+232,228,[132,228,324],RX)}{edges(LX+232,522,[474,570],RX)}{arc(144,462,"re",170)}{arc(336,478,"re",80)}</svg>'+''.join(card(LX,y,n,d_,t,c,op=(n in ("Recursos digitais","Empoderamento dos estudantes")),cls=k) for n,d_,t,c,y,k in L1)+''.join(card(RX,y,n,d_,t,c,cls=k) for n,d_,t,c,y,k in L2)+''.join(pt(RX+232,y+32)+pt(RX,y+32) for *_,y,k in L2)+''.join(pt(LX+232,y+32)+pt(LX,y+32) for *_,y,k in L1)+over(f'<path class="dr" d="M{RX} 246L{LX+232} 318"/>{dot(LX+232,318)}')+ptr(LX+226,322)+f'<span class="tip" style="left:{LX+252}px;top:372px">Solte para relacionar</span>{lb}{zoom(link=True)}</div>'
def step(t,d,inner): return f'<section style="display:grid;gap:8px;align-content:start"><h3 class="lab">{t}</h3><p class="cap1" style="min-height:41px">{d}</p><div class="map" style="height:250px;border:1px solid var(--line);border-radius:12px">{inner}</div></section>'
find=f'<div class="menu" style="left:150px;top:112px;width:270px"><label class="find" style="margin:4px;height:36px">{ic("search")}prát|</label><button type="button" class="mi hov"><span class="sw" style="background:{COL["1"]}"></span>Prática reflexiva</button><button type="button" class="mi"><span class="sw" style="background:{COL["1"]}"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Participa de comunidades de prática</span></button></div>'
s1=card(16,20,'Criação e modificação','2','HUBUX-2.2','2',cls='from')+over(f'<path class="dr" style="stroke:var(--ring);stroke-dasharray:7 5" d="M132 84L196 112"/>')+find
s2=f'<svg class="e" aria-hidden="true">{arc(52,198,"re on",120,248)}</svg>'+card(16,20,'Gestão, proteção e compartilhamento','2',f'HUBUX-2.3 {L}','1')+card(16,166,'Acessibilidade e inclusão','5',f'HUBUX-5.1 {L}','1')+f'<div class="tools" style="left:30px;top:105px;height:40px;gap:6px;padding:3px 3px 3px 10px;white-space:nowrap;font-size:13px;font-weight:600">Gestão… {ic("rel","s")} Acessibilidade…<span class="vsep"></span><button type="button" class="btn" style="height:32px">{ic("unlink")}Desfazer relação</button></div>'+ptr(334,140)
s3=card(16,20,'Avaliação','4','HUBUX-4','3',cls='yes')+card(170,150,'Orientação','3','HUBUX-3.2','1',cls='from')+'<span class="pt" style="left:170px;top:182px;background:#8f959e"></span><span class="pt" style="left:248px;top:52px"></span>'+over(f'<path class="dr" d="M170 182C120 182 120 130 132 86"/>{dot(132,86)}')+ptr(130,88)+'<span class="tip" style="left:158px;top:98px">Vira filha de Avaliação, no fim</span>'
steps=f'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;padding:28px 32px 0">{step("Soltar no vazio","Abre a busca, para achar quem está num ramo fechado ou fora da vista.",s1)}{step("Clicar numa linha","Mostra os dois nomes e desfaz a relação.",s2)}{step("Mudar de pai, a outra opção da barra","Do ponto cinza da filha até o novo pai. Se apagar uma regra, pergunta antes.",s3)}</div><p class="cap1" style="padding:20px 32px 0">Pelo teclado: setas até a primeira, {K("Enter")}, setas até a segunda, {K("Enter")}. Se as duas já são relacionadas, abre a linha, com “Desfazer relação” em foco. {K("Esc")} sai.</p>'
board('Ligar.dc.html','15 · Ligar: relações por conector',1440,1330, page(bar('Mapa'), lm+SPL+panel(phead('Competência · HUBUX-2.2','Criação e modificação')+uses(None,('5','2','1'))+'<div class="sec"><h3>Como se conclui</h3><p class="big">Sem regra</p><p class="sub">A avaliação é manual</p></div>'+desc('Criação e modificação')+FOLDS))+steps)
# 16 · Arrangements
TR={'1':[('Comunicação institucional',['Usa canais oficiais com estudantes','Adapta a mensagem ao público']),('Colaboração profissional',['Compartilha materiais com a equipe','Participa de comunidades']),('Prática reflexiva',[]),('Desenvolvimento profissional contínuo',['Planeja a própria formação'])],
 '2':[('Seleção de recursos',['Avalia a confiabilidade da fonte','Verifica a licença de uso','Considera a acessibilidade']),('Criação e modificação',['Produz materiais próprios','Remixa recursos abertos']),('Gestão, proteção e compartilhamento',['Protege dados pessoais'])],
 '3':[('Ensino',['Planeja a mediação','Orquestra atividades']),('Orientação',['Acompanha o progresso individual']),('Aprendizagem colaborativa',['Propõe trabalho em grupo','Avalia a contribuição de cada um']),('Aprendizagem autorregulada',[])],
 '4':[('Estratégias de avaliação',['Combina formativa e somativa','Define critérios antes']),('Análise de evidências',['Lê relatórios de participação']),('Feedback e planejamento',['Dá devolutiva em uma semana','Ajusta o plano pelos dados'])],
 '5':[('Acessibilidade e inclusão',['Oferece alternativas textuais']),('Diferenciação e personalização',[])]}
DN={'1':'Envolvimento profissional','2':'Recursos digitais','3':'Ensino e aprendizagem','4':'Avaliação','5':'Empoderamento dos estudantes'}
def scaled(inner,z,w,h,dx=0): return f'<div class="map" style="height:{h}px;border:1px solid var(--line);border-radius:12px"><div style="position:absolute;left:{16+dx}px;top:16px;width:{int((w-32)/z)}px;height:{int((h-32)/z)}px;transform:scale({z});transform-origin:0 0">{inner}</div></div>'
def arr(t,d,inner): return f'<section style="display:grid;gap:8px;align-content:start"><h2 class="lab">{t}</h2><p class="cap1">{d}</p>{inner}</section>'
y=0; col=''; svg=''; mids=[]
for k,v in TR.items():
    ys=[]
    for i,(n,g_) in enumerate(v): col+=card(560,y,n,k,f'HUBUX-{k}.{i+1}',str(len(g_)) if g_ else ''); ys.append(y+32); y+=84
    m=(ys[0]+ys[-1])/2; mids.append(m); col+=card(270,m-32,DN[k],k,f'HUBUX-{k}',str(len(v)),op=True); svg+=edges(502,m,ys,560); y+=26
m=(mids[0]+mids[-1])/2; svg+=edges(212,m,mids,270); col+=card(-20,m-32,'Competências digitais docentes','','43 competências')
A1=scaled(f'<svg class="e" style="width:900px;height:1700px" aria-hidden="true">{svg}</svg>{col}',.56,500,870)
b=''; x=0; drawn=0
for k,v in TR.items():
    yy=94; inn=card(x+14,14,DN[k],k,f'HUBUX-{k}',''); drawn+=1
    for n,g_ in v:
        inn+=card(x+14,yy,n,k,cls='cp'); yy+=46; drawn+=1
        for q in g_: inn+=card(x+34,yy,q,k,cls='cp',w=212); yy+=46; drawn+=1
    b+=f'<div class="frame" style="left:{x}px;top:0;width:260px;height:{yy+8}px;border-color:{COL[k]}"></div>'+inn
    x+=280
assert drawn==43, drawn
A2=scaled(b,.585,844,344)
RN=[('Análise de evidências','4','4.2',0,20),('Orientação','3','3.2',40,220),('Feedback e planejamento','4','4.3',310,20),('Aprendizagem colaborativa','3','3.3',400,220),('Colaboração profissional','1','1.2',620,60),('Seleção de recursos','2','2.1',960,10),('Acessibilidade e inclusão','5','5.1',840,200),('Gestão, proteção e compartilhamento','2','2.3',1050,330)]
ct={n:(x+116,yy+32) for n,_,_c,x,yy in RN}
def rl(a,b_,o=40):
    (x1,y1),(x2,y2)=ct[a],ct[b_]; return f'<path class="re" d="M{x1} {y1}Q{(x1+x2)/2+o} {(y1+y2)/2-o} {x2} {y2}"/>'
A3=scaled(f'<svg class="e" style="width:1400px;height:600px" aria-hidden="true">{rl("Análise de evidências","Orientação",40)}{rl("Feedback e planejamento","Aprendizagem colaborativa",30)}{rl("Aprendizagem colaborativa","Colaboração profissional",20)}{rl("Acessibilidade e inclusão","Seleção de recursos",-30)}{rl("Acessibilidade e inclusão","Gestão, proteção e compartilhamento",40)}</svg>'+''.join(card(x,yy,n,k,f'HUBUX-{c}') for n,k,c,x,yy in RN),.63,844,290)
dcol='';dsvg='';x=0;mx=[]
for k,v in TR.items():
    xs=[]
    for i,(n,g_) in enumerate(v): dcol+=card(x,264,n,k,f'HUBUX-{k}.{i+1}',str(len(g_)) if g_ else ''); xs.append(x+116); x+=248
    m=(xs[0]+xs[-1])/2; mx.append(m); dcol+=card(m-116,132,DN[k],k,f'HUBUX-{k}',''); dsvg+=''.join(f'<path d="M{m} 196V230H{q}V264"/>' for q in xs); x+=24
m=(mx[0]+mx[-1])/2; dcol+=card(m-116,0,'Competências digitais docentes','','43 competências'); dsvg+=''.join(f'<path d="M{m} 64V98H{q}V132"/>' for q in mx)
A4=scaled(f'<svg class="e" style="width:4200px;height:400px" aria-hidden="true">{dsvg}</svg>{dcol}',.5,844,204,int(406-m*.5))
board('Arranjos.dc.html','16 · Arranjos do mapa',1440,1200,f'<div style="padding:32px;display:grid;grid-template-columns:500px minmax(0,1fr);gap:32px"><div style="display:grid;gap:24px;align-content:start">{arr("Colunas, o padrão","Lê-se da esquerda para a direita. É onde se edita.",A1)}<p class="cap1">Os quatro são calculados: nenhuma posição é gravada e nenhuma tabela é criada. A troca desliza cada cartão até o novo lugar. De longe, os cartões viram só o nome, e depois só a cor.</p></div><div style="display:grid;gap:24px;align-content:start">{arr("Quadro por domínio","A estrutura inteira de uma vez: as 43 competências sem rolar.",A2)}{arr("Rede de relações","Só quem se relaciona, perto de quem se relaciona.",A3)}{arr("De cima para baixo","Para mostrar a outras pessoas. Fica largo depressa: aqui nem metade do nível 2 cabe.",A4)}</div></div>')
# 17 · The rules' simulation
CK=lambda on: f'<button type="button" class="sim {"on" if on else ""}" aria-label="Proficiente">{ic("tick") if on else ""}</button>'
def rc(x,y,n,sub_,on=None,cls='',bar_=None,cnt=''):
    o=CK(on) if on is not None else ''
    pg=f'<span class="pg"><i style="width:{bar_}%"></i></span>' if bar_ is not None else ''
    return f'<div class="card {cls}" style="left:{x}px;top:{y}px;width:232px"><span class="bd" style="background:{COL["2"]}"></span><span class="tx"><b>{n}</b><span>{sub_}</span>{pg}</span>{o}{f"<button type=button class=op>{cnt}{ic(chr(108)+chr(101)+chr(102)+chr(116),chr(115))}</button>" if cnt else ""}</div>'
rm=f'<div class="map"><svg class="e" aria-hidden="true">{edges(272,384,[214,434,554],350)}<path class="dn" d="M272 384H305Q311 384 311 378V220Q311 214 317 214H350"/>{edges(582,214,[104,214,324],660)}<path class="dn" d="M582 214H615Q621 214 621 208V110Q621 104 627 104H660M621 214H660"/></svg><span class="col" style="left:350px;top:52px">Nível 2 · Competência</span><span class="col" style="left:660px;top:52px">Nível 3 · Indicador</span>'+rc(40,352,'Recursos digitais','1 de 3 filhas',bar_=33,cnt='3')+rc(350,178,'Seleção de recursos','5 de 5 pontos: conclui',cls='met cur',bar_=100,cnt='3')+rc(350,402,'Criação e modificação','Conta para a regra',False)+rc(350,522,'Gestão, proteção e compartilhamento','Conta para a regra',False)+rc(660,72,'Avalia a confiabilidade da fonte','3 pontos, obrigatória',True,'met')+rc(660,182,'Verifica a licença de uso','2 pontos',True,'met')+rc(660,292,'Considera a acessibilidade','2 pontos',False)+f'<div class="only">{ic("focus")}Só Recursos digitais{ib("x","Ver a estrutura inteira")}</div><div class="cap" style="position:absolute;right:12px;top:12px;gap:12px;height:40px;padding:3px 6px 3px 12px;font-size:12px"><b style="font-weight:600">Simulação</b>Marque as filhas e veja a regra somar. Nada é gravado.<button type="button" class="btn" style="height:28px;padding:0 8px;font-size:12px">Limpar</button></div>{zoom()}</div>'
board('Regras.dc.html','17 · Lente Regras: simular o que se conclui',1440,H, page(bar('Mapa',lens='regras'), rm+SPL+panel(MAIN)))
# The index: rows of three.
order=[b[0] for b in boards]
idx={'v':3,'createdOnFiles':{'v':1,'at':'2026-12-23T16:20:00Z'},'title':'Hub de Competências: auditoria de UX e mockups','launch':{'view':'canvas'},'pages':[],'boards':{},'order':order,'notes':{'p1':{'kind':'link','x':-3200,'y':0,'w':2880,'h':1888,'href':'https://claude.ai/artifact/MGkbYKq2UYF2oozGVEZGGv','call':{'server':'Artifacts','tool':'render_artifact','input':{'slug':'https://claude.ai/artifact/MGkbYKq2UYF2oozGVEZGGv'}}},'t0':{'x':-3200,'y':-300,'text':'Protótipo: use aqui ou abra em outra aba','kind':'title1','maxW':2880},'t1':{'x':0,'y':-300,'text':'Hub de competências: como a área de trabalho deve ficar','kind':'title1','maxW':4500}},'designSystems':[]}
x=y=rh=0
for n,(f,t,w,h) in enumerate(boards):
    if n and n%3==0: x=0; y+=rh+160; rh=0
    idx['boards'][f]={'x':x,'y':y,'w':w,'h':h,'title':t}
    x+=w+80; rh=max(rh,h)
(OUT/'canvas.json').write_text(json.dumps(idx,ensure_ascii=False,indent=1))
print(len(boards),'boards')
