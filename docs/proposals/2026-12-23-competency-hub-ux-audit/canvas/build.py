import re
"""Writes the boards of the UX audit's canvas (project/*.dc.html and canvas.json) from shared parts.

Run: python3 build.py. The boards share hub.css, whose colours are the ones m503b resolved on 2026-12-23.
"""
import html, json, pathlib
OUT = pathlib.Path(__file__).parent / 'project'
P = {
 'win':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>','layout':'<rect x="3" y="4" width="7" height="6" rx="1"/><rect x="3" y="14" width="7" height="6" rx="1"/><rect x="14" y="9" width="7" height="6" rx="1"/>','ligar':'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 12h9" stroke-dasharray="2 3"/>','focus':'<path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/><circle cx="12" cy="12" r="2.500"/>','play':'<path d="M8 5v14l11-7z"/>','unlink':'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M10 9l4 6M14 9l-4 6"/>','area':'<path d="M4 8V5a1 1 0 0 1 1-1h3M12 4h3M19 4h1v1M20 9v3M4 12v3M4 19v1h1M9 20h2"/><path d="m14 13 7 3-3 1-1 3z"/>',
 'root':'<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>','mini':'<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="6" height="4" rx="1"/>','redo':'<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
 'down':'<path d="m6 9 6 6 6-6"/>','right':'<path d="m9 6 6 6-6 6"/>','left':'<path d="m15 6-6 6 6 6"/>','up':'<path d="m6 15 6-6 6 6"/>',
 'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>','search':'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
 'tree':'<path d="M4 4v14h6M4 9h6"/><rect x="12" y="6" width="8" height="5" rx="1"/><rect x="12" y="15" width="8" height="5" rx="1"/>',
 'map':'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
 'both':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>','check':'<path d="m4 7 1.5 1.5L8 6M4 16l1.5 1.5L8 15M12 7h8M12 16h8"/>',
 'cmd':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 10 3 2-3 2M12 15h5"/>','full':'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>','exit':'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
 'help':'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 17h.01"/>','lens':'<rect x="3" y="4" width="8" height="7" rx="1.500" fill="currentColor"/><rect x="13" y="4" width="8" height="7" rx="1.500"/><rect x="3" y="13" width="8" height="7" rx="1.500"/><rect x="13" y="13" width="8" height="7" rx="1.500" fill="currentColor" fill-opacity=".45"/>','gl':'<circle cx="6" cy="14.500" r="3.500"/><circle cx="18" cy="14.500" r="3.500"/><path d="M9.500 14c1.500-1.200 3.500-1.200 5 0M2.500 13.500 4.500 6h2.500M21.500 13.500 19.500 6H17"/>','mark':'<path d="m9 14 8.500-9.500 3 3L12 17zM9 14l-2 4 1 .5L12 17M4 21h9"/>',
 'pen':'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>','plus':'<path d="M12 5v14M5 12h14"/>','minus':'<path d="M5 12h14"/>','dots':'<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.4"/>',
 'link':'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>','rule':'<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.500 5.500C12 6.500 12 12 15.500 12M8.500 18.500C12 17.500 12 12 15.500 12"/>',
 'rel':'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>','trash':'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 'move':'<path d="M4 5h6l2 2h8v5M4 5v14h8M15 17h6M18 14l3 3-3 3"/>','grip':'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>','x':'<path d="M6 6l12 12M18 6 6 18"/>',
 'hide':'<path d="m6 6 6 6-6 6M13 6l6 6-6 6"/>','show':'<path d="m18 6-6 6 6 6M11 6l-6 6 6 6"/>','aim':'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>','pal':'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.6-2.2-.4-1.300.4-2.300 1.900-2.300H18a3 3 0 0 0 3-3C21 7.500 17 3 12 3z"/><path d="M7.500 12h.01M9.500 8h.01M14.500 8h.01" stroke-width="3"/>',
 'warn':'<path d="M12 4 3 20h18zM12 10v4M12 17h.01"/>','eye':'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>','eyeoff':'<path d="M3 3l18 18M10 5.300A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.600M6 7a17 17 0 0 0-4 5s4 7 10 7a9 9 0 0 0 4-1"/>',
 'tick':'<path d="m5 12 5 5 9-10"/>','upload':'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>','download':'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>','copy':'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>','scale':'<path d="M12 4v16M6 20h12M5 7h14M5 7l-2.500 6h5zM19 7l-2.500 6h5z"/>',
 'expand':'<path d="m7 6 5 5 5-5M7 13l5 5 5-5"/>','collapse':'<path d="m7 11 5-5 5 5M7 18l5-5 5 5"/>','opts':'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>','ext':'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>','under':'<path d="M6 4v9h12M14 9l4 4-4 4"/>','name':'<path d="M9 4h6M12 4v16M9 20h6"/>'}
e = html.escape
def ic(n, c=''): return f'<svg class="i {c}" viewBox="0 0 24 24" aria-hidden="true">{P[n]}</svg>'
def ib(n, label, extra='', cls='', st=''): return f'<button type="button" class="ib {cls}" aria-label="{e(label)}" style="{st}">{ic(n)}{extra}</button>'
def btn(t, n='', cls='', st=''): return f'<button type="button" class="btn {cls}" style="{st}">{ic(n) if n else ""}{e(t)}</button>'
COL = {'1':'#0b5cad','2':'#1d7a46','3':'#8a4b00','4':'#7a1f8a','5':'#a3203a'}
def nav(who='AU'): return f'<nav class="nav" aria-label="Site"><b>Campus</b><span>Painel</span><span>{"Administração do site" if who=="AU" else "Meus cursos"}</span><span class="grow"></span><span class="av">{who}</span></nav>'
ADM='<nav class="adm" aria-label="Administração">'+''.join(f'<span class="{"on" if t=="Competências" else ""}">{t}</span>' for t in ('Geral','Usuários','Cursos','Notas','Competências','Plugins','Aparência','Servidor','Relatórios'))+'</nav>'
def head(title='Central de competências', adm=True):
    return (ADM if adm else '')+f'<header class="head"><h1>{title}</h1><nav class="tabs" aria-label="Seções"><a class="on" href="#" aria-current="page">Competências</a><a href="#">Planos de aprendizagem</a></nav></header>'
FWM=ib('dots','Ações da estrutura',st='flex:none;width:36px;min-width:36px;height:40px;border:1px solid var(--cline);border-radius:8px')
def bar(view='Ambas', ctx='Sistema', fw='Competências digitais docentes', n='43', found='29', reader=False, lens='', chkon=False):
    cells = ''.join(f'<button type="button" class="{"on" if v==view else ""}" aria-pressed="{str(v==view).lower()}">{ic(i)}{v}</button>' for v,i in (('Árvore','tree'),('Mapa','map'),('Ambas','both')))
    lensb = f'<button type="button" class="ib {"on" if lens else ""}" aria-label="Lente">{ic({"uso":"link","regras":"rule"}.get(lens,"lens"))}{e("Lente: "+lens) if lens else "Lente"}{ic("down","s")}</button>'
    chk = f'<button type="button" class="ib {"on" if chkon else ""}">{ic("check")}Verificar{f"<span class=\'cnt num\'>{found}</span>" if found else ""}</button>'
    return f'''<div class="bar">
{f'<span class="ctl" style="border-color:transparent;padding:0 8px">{ic("globe")}{ctx}</span>' if reader else f'<button type="button" class="ctl" aria-label="Contexto: {ctx}">{ic("globe")}{ctx}{ic("down","s")}</button>'}
<span style="display:flex;gap:4px;flex:0 1 {300 if reader else 336}px;min-width:0"><button type="button" class="ctl" style="flex:1 1 auto;min-width:0" aria-label="Estrutura"><b>{e(fw)}</b><span class="m num">{n}</span><span class="grow"></span>{ic('down','s')}</button>{'' if reader else FWM}</span>
<label class="find" style="flex:1 1 180px;min-width:0">{ic('search')}<span>Buscar competência</span></label>
<div class="seg" role="group" aria-label="Visão">{cells}</div>
<div class="cap">{lensb}{chk}<span class="vsep"></span>{ib('cmd','Comandos')}{ib('help','Atalhos de teclado')}{ib('full','Expandir a área de trabalho')}</div></div>'''
def box(on): return f'<span class="box {"on" if on else ""}">{ic("tick","s") if on else ""}</span>'
def row(name, d, lvl=1, op=None, c='', id='', marks='', cls='', pick=None, tools='', st='', gut=True):
    """One tree row. `pick`: None draws an empty gutter, False an empty box, True a filled one."""
    ch = f'<button type="button" class="ch" tabindex="-1" aria-label="{"Recolher" if op else "Abrir"} {e(name)}">{ic("down" if op else "right","s")}</button>' if op is not None else '<span class="ch"></span>'
    g = (box(pick) if pick is not None else '<span class="gut"></span>') if gut else ''
    return f'<div class="row l{lvl} {cls}" style="{st}">{g}<span style="flex:none;width:{(lvl-1)*16}px;margin-right:-6px"></span>{ch}<span class="sw" style="background:{COL.get(d,"var(--cline)")}"></span><span class="n">{e(name)}</span>{f"<span class=id>{id}</span>" if id else ""}<span class="grow"></span>{tools}{marks}{f"<span class=\'c num\'>{c}</span>" if c else ""}</div>'
M_RULE = f'<span class="mk" title="Tem regra">{ic("rule")}</span>'
M_REL = f'<span class="mk" title="Tem relacionadas">{ic("rel")}</span>'
def thead(n='43 competências', narrow=False): return f'<div class="thead"><span class="grow num">{n}</span>{ib("expand","Expandir tudo")}{ib("collapse","Recolher tudo")}{ib("opts","Opções de exibição",ic("down","s"))}</div>'
TB='min-width:28px;height:28px;padding:0 6px'
def rowtools(full=False):
    if full: return f'<span style="display:inline-flex;gap:2px;align-items:center;margin-right:-4px">{btn("Editar","pen","p","height:28px;padding:0 8px")}{ib("plus","Adicionar filha",st=TB)}{ib("link","Vincular cursos e atividades",st=TB)}{ib("rule","Definir regra",st=TB)}<span class="vsep"></span>{ib("dots","Mais ações",st=TB)}</span>'
    return f'<span style="display:inline-flex;gap:2px;margin-right:-4px">{ib("pen","Editar",st=TB)}{ib("plus","Adicionar filha",st=TB)}{ib("dots","Mais ações",st=TB)}</span>'
def rootrow(name='Competências digitais docentes', cls='', reader=False, term='domínio', tools=None, st='', gut=True):
    t = '' if reader else (tools or f'<span style="display:inline-flex;gap:2px;margin-right:-4px">{ib("plus","Adicionar "+term,st=TB)}{ib("dots","Ações da estrutura",st=TB)}</span>')
    return f'<div class="row l1 {cls}" style="{st}">{"" if reader or not gut else "<span class=gut></span>"}<span style="flex:none;width:0;margin-right:-6px"></span><span style="display:inline-flex;width:16px;justify-content:center;color:var(--muted)">{ic("root")}</span><span class="n" style="margin-left:2px">{e(name)}</span><span class="grow"></span>{t}</div>'
def rows(cur='2.1', picks=None, lens=None, reader=False, warn=()):
    p = (lambda k: None) if picks is None else (lambda k: k in picks)
    row = lambda *a, **k: globals()['row'](*a, gut=not reader, **k)
    def cl(k): return 'cur' if k==cur else ('pick' if picks and k in picks else '')
    q = lambda k,c: (lens or {}).get(k,c)
    W = lambda k: f'<span class="mk" style="color:var(--wa-i)" title="Sem uso">{ic("warn")}</span>' if k in warn else ''
    return ''.join([rootrow(reader=reader),
     row('Envolvimento profissional','1',1,False,q('1','4'),marks=W('1'),pick=p('1'),cls=cl('1')),
     row('Recursos digitais','2',1,True,q('2','3'),marks=W('2')+M_RULE,pick=p('2'),cls=cl('2')),
     row('Seleção de recursos','2',2,False,q('2.1','3'),marks=M_RULE,pick=p('2.1'),cls=cl('2.1')),
     row('Criação e modificação','2',2,False,q('2.2','2'),marks=W('2.2'),pick=p('2.2'),cls=cl('2.2')),
     row('Gestão, proteção e compartilhamento','2',2,False,q('2.3','1'),marks=W('2.3'),pick=p('2.3'),cls=cl('2.3')),
     row('Ensino e aprendizagem','3',1,False,q('3','4'),marks=W('3'),pick=p('3'),cls=cl('3')),
     row('Avaliação','4',1,False,q('4','3'),marks=W('4'),pick=p('4'),cls=cl('4')),
     row('Empoderamento dos estudantes','5',1,False,q('5','2'),marks=W('5'),pick=p('5'),cls=cl('5'))])
def tree(body, w=360, h=thead(), st=''): return f'<div class="tree" style="width:{w}px;{st}">{h}{body}</div>'
def card(x,y,name,d,sub='',n='',op=False,cls='',pick=None,w=232,st=''):
    b = '' if pick is None else f'<span class="box {"on" if pick else ""}">{ic("tick","s") if pick else ""}</span>'
    o = f'<button type="button" class="op num" aria-label="{n} filhas">{n}{ic("left" if op else "right","s")}</button>' if n else ''
    return f'<div class="card {cls}" style="left:{x}px;top:{y}px;width:{w}px;{st}">{b}<span class="bd" style="background:{COL.get(d,"var(--fill)")}"></span><span class="tx"><b>{e(name)}</b><span>{sub}</span></span>{o}</div>'
R = ic('rule','s'); L = ic('rel','s')
def edges(px,py,kids,cx):
    m=(px+cx)/2
    return ''.join(f'<path d="M{px} {py}H{m-6}Q{m} {py} {m} {py+(6 if k>py else -6 if k<py else 0)}V{k-(6 if k>py else -6 if k<py else 0)}Q{m} {k} {m+6} {k}H{cx}"/>' if k!=py else f'<path d="M{px} {py}H{cx}"/>' for k in kids)
def tools(x,y,full=True): 
    inner = (btn('Editar','pen','p sm')+ib('plus','Adicionar filha')+ib('link','Vincular cursos e atividades')+ib('rule','Definir regra')+'<span class="vsep"></span>'+ib('dots','Mais ações')) if full else (ib('pen','Editar')+ib('plus','Adicionar filha')+ib('dots','Mais ações'))
    return f'<div class="tools" role="toolbar" aria-label="Ações" style="left:{x}px;top:{y}px">{inner}</div>'
def zoom(st='', kind='Colunas', link=False, area=False, pct='100%', short=False, reader=False):
    if short: kind = ''
    if reader: return re.sub(r'<button type="button" class="ib " aria-pressed="false">.*?</button></div>', '</div>', zoom(st, kind, pct=pct, short=short).replace(ib("area","Marcar por área",cls=""), ''))
    return f'<div class="cap zoom" role="toolbar" aria-label="Mapa" style="{st}">{ib("minus","Reduzir")}<span class="num" style="min-width:44px;text-align:center;color:var(--muted)">{pct}</span>{ib("plus","Ampliar")}<span class="vsep"></span>{ib("aim","Enquadrar tudo")}{ib("mini","Minimapa")}{ib("area","Marcar por área",cls="on" if area else "")}<span class="vsep"></span><button type="button" class="ib" aria-haspopup="menu">{ic("layout")}{kind}{ic("down","s")}</button><button type="button" class="ib {"on" if link else ""}" aria-pressed="{str(link).lower()}">{ic("ligar")}{"" if short else "Relacionar"}</button></div>'
Y1=[52,152,252,352,452]
def mapmain(cur='2.1', tool=True, picks=None, sub=None, extra='', x1=16, x2=316, w=232, cls=None, stl=None, short=False, reader=False):
    nm=[('Envolvimento profissional','1','HUBUX-1','4'),('Recursos digitais','2',f'HUBUX-2 {R}','3'),('Ensino e aprendizagem','3','HUBUX-3','4'),('Avaliação','4','HUBUX-4','3'),('Empoderamento dos estudantes','5','HUBUX-5','2')]
    kd=[('Seleção de recursos','2',f'HUBUX-2.1 {R} {L}','3'),('Criação e modificação','2','HUBUX-2.2','2'),('Gestão, proteção e compartilhamento','2',f'HUBUX-2.3 {L}','1')]
    Y2=[84,184,284]
    p = (lambda k: None) if picks is None else (lambda k: k in picks)
    def cl(k): return ('cur ' if k==cur else '')+('pick ' if picks and k in picks else '')+((cls or {}).get(k,''))
    s=lambda k,d: (sub or {}).get(k,d)
    out=f'<svg class="e" aria-hidden="true">{edges(x1+w,Y1[1]+32,[y+32 for y in Y2],x2)}</svg>'
    out+=f'<span class="col" style="left:{x1}px">Nível 1 · Domínio</span><span class="col" style="left:{x2}px">Nível 2 · Competência</span>'
    out+=''.join(card(x1,Y1[i],n,d,s(str(i+1),t),c,op=(i==1),cls=cl(str(i+1)),pick=p(str(i+1)),w=w,st=(stl or {}).get(str(i+1),'')) for i,(n,d,t,c) in enumerate(nm))
    out+=''.join(card(x2,Y2[i],n,d,s(f'2.{i+1}',t),c,cls=cl(f'2.{i+1}'),pick=p(f'2.{i+1}'),w=w,st=(stl or {}).get(f'2.{i+1}','')) for i,(n,d,t,c) in enumerate(kd))
    if tool: out+=tools(x2+12,Y2[0]-29)
    return f'<div class="map">{out}{extra}{zoom(short=short, reader=reader)}</div>'
def uses(on=None, v=('38','12','3')):
    out = ''
    for i,t in enumerate(('Cursos','Atividades','Modelos')):
        zero = v[i]=='0'
        big = not zero and int(v[i].replace('.','')) > 5
        chev = '' if zero else (ic('win') if big else ic('up' if on==i else 'down','s'))
        out += f'<button type="button" class="{"on" if on==i else ""}{" zero" if zero else ""}" {"disabled" if zero else ""} aria-expanded="{str(on==i).lower()}"><span><b class="num">{v[i]}</b>{chev}</span><span>{t}</span></button>'
    return f'<div class="uses">{out}</div>'
def fold(t,v,op=False): return f'<button type="button" class="fold" aria-expanded="{str(op).lower()}">{ic("down" if op else "right","s")}{t}<span class="v">{v}</span></button>'
SW='<span style="width:14px;height:14px;border-radius:4px;background:#1d7a46"></span>'
RULE='<div class="sec"><h3>Como se conclui</h3><p class="big">Somar 5 pontos nas filhas</p><p class="sub">3 filhas valem até 7 pontos; 1 é obrigatória</p><p class="sub">Ao cumprir, conclui a competência</p></div>'
desc=lambda n: f'<div class="sec"><h3>Descrição</h3><p>O que se espera da pessoa em “{n}”, e como isso se observa.</p></div>'
DESC=desc('Seleção de recursos')
RELS='<div class="sec"><h3>Relacionadas</h3><a class="lk" href="#">Acessibilidade e inclusão</a> <span class="sub">em Empoderamento dos estudantes</span></div>'
FOLDS=fold('Escala','Padrão, 2 níveis')+fold('Aparência',f'{SW}Aprovado, 5,35:1')+fold('Política de validade','Técnica')
def ptop(eye, close='hide'): return f'<div class="top"><span class="eye grow">{eye}</span>{ib("aim","Mostrar na árvore e no mapa")}{ib(close,"Ocultar o painel")}</div>'
def panel(body, w=360, st=''): return f'<aside class="panel" aria-label="Detalhes" style="width:{w}px;{st}">{body}</aside>'
def phead(eye='Competência · HUBUX-2.1', name='Seleção de recursos', path='Recursos digitais'): return f'<div class="ph">{ptop(eye)}<h2>{name}</h2><p class="path">{path}</p></div>'
MAIN = phead()+uses()+RULE+DESC+RELS+FOLDS
SPL='<div class="split" role="separator" aria-orientation="vertical" aria-label="Redimensionar"></div>'
def ws(b, panes, h): return f'<main class="ws" style="height:{h}px">{b}<div class="panes">{panes}</div></main>'
boards = []
def board(f, title, w, h, body, dark=False, page=None):
    src = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="./hub.css">
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&amp;display=swap">
<style>
body{{margin:0}}
a{{color:#704400}}a:hover{{color:#4a2d00}}
</style>
</helmet>
<div class="hb{' dark' if dark else ''}" style="min-height:{h}px">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    (OUT/f).write_text(src); boards.append((f,title,w,h))
def page(view_bar, panes, who='AU', title='Central de competências', h=None): return nav(who)+head(title, who=='AU')+ws(view_bar, panes, h or (716 if who=='AU' else 756))
exec((pathlib.Path(__file__).parent/'boards.py').read_text())
