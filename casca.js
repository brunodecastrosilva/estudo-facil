/* Estudo Fácil · moldura (navegação e troca de tela), ações das telas, Ajustes, abertura e arranque do app. */
"use strict";
let tab = 'painel';
const TELAS = { painel: viewPainel, edital: viewEdital, foco: viewFoco, erros: viewErros, desempenho: viewDesempenho, radar: viewRadar, mais: viewMais };
const TITULOS = { painel: 'Painel', edital: 'Edital', foco: 'Foco', erros: 'Erros', desempenho: 'Desempenho', radar: 'Radar', mais: 'Mais', ajustes: 'Ajustes' };
function irPara(t) {
  if (t === 'ajustes') { abrirAjustes(); return; }
  sairDosAjustes(); fecharJanela(true); if (tab !== t) edBusca = '';
  tab = t; render(); scrollTo({ top: 0 });
}
function pintarNav() {
  const it = (id, rotulo, icone, selo = '') => ({ id, rotulo, icone, atual: tab === id, selo });
  const c = concurso(), n = c ? errosDeHoje(c).length : 0, selo = n ? `<span class="nav-selo"><span aria-hidden="true">${n > 99 ? '99+' : n}</span><span class="kf-so-leitor">, ${plural(n, 'erro para hoje', 'erros para hoje')}</span></span>` : '';
  const centro = { id: 'foco', rotulo: 'Foco', nome: 'Foco', icone: I.play, atual: tab === 'foco' }, p = it('painel', 'Painel', I.painel), e = it('edital', 'Edital', I.edital), r = it('erros', 'Erros', I.erros, selo);
  const por = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
  por($('#tabs'), KitFacil.nav.barra({ itens: [p, e, r], centro, mais: { atual: ['mais', 'desempenho', 'radar'].includes(tab) } }));
  por($('#trilho'), KitFacil.nav.trilho({ destaque: { ...centro, icone: I.foco }, itens: [p, e, r, it('desempenho', 'Desempenho', I.graf), it('radar', 'Radar', I.radar)], mais: { atual: tab === 'mais' } }));
}

/* ---------- ações ---------- */
const doConc = b => DB.concursos.find(c => c.id === b.dataset.id), doErro = b => DB.erros.find(e => e.id === b.dataset.id);
const trocarFoco = fn => { if (foco()) { irPara('foco'); avisar('Conclua ou descarte o foco em andamento.'); } else fn(); };
const ACOES = {
  perfis: janelaPerfis, 'novo-perfil': () => janelaPerfil(), 'editar-perfil': b => janelaPerfil(DB.perfis.find(p => p.id === b.dataset.id)),
  'usar-perfil': b => { LS.set('perfil', b.dataset.id); erFiltro = erAberto = ''; focoSel.d = focoSel.a = ''; VER++; fecharJanela(); if (tab === 'ajustes') render(); else irPara('painel'); },
  'excluir-perfil': b => { if (CONTA.est.perfil === b.dataset.id) { CONTA.excluir(); return; } const p = DB.perfis.find(x => x.id === b.dataset.id); confirmar(`Excluir o perfil ${p.nome}?`, 'Saem os concursos, o progresso, as sessões e os erros desse perfil.', 'Excluir perfil', () => { excluirPerfil(p.id); salvar(); avisar('Perfil excluído.'); }); },
  'novo-conc': () => janelaConcurso(), concursos: janelaConcursos, colar: () => janelaColar(), 'editar-conc': b => janelaConcurso(doConc(b)), importar: importarConcurso, 'baixar-conc': b => baixarConcurso(doConc(b)),
  'estudar-conc': b => { const c = doConc(b); delete c.radar; perfil().conc = c.id; fecharJanela(); salvar(); irPara('edital'); },
  'nova-disc': () => janelaDisciplina(), 'editar-disc': b => janelaDisciplina(b.dataset.d),
  'excluir-disc': b => { const c = concurso(), d = disciplina(c, b.dataset.d); confirmar(`Excluir ${nomeCurto(d)}?`, 'Saem do edital os assuntos dela e o que você marcou neles.', 'Excluir disciplina', () => { tirarDisciplina(c, d.id); salvar(); avisar('Disciplina excluída.'); }); },
  conta: () => CONTA.janela(), 'conta-entrar': async b => { b.disabled = true; const ok = await CONTA.entrar(); b.disabled = false; if (ok) { if (KitFacil.dialogo.aberto() && $('.kf-dlg [data-conta-corpo]')) fecharJanela(); render(); } }, 'conta-agora': async () => { if (await CONTA.agora({ manual: true })) avisar('Tudo sincronizado.'); }, 'conta-sair': () => CONTA.sair(), 'conta-excluir': () => CONTA.excluir(),
  'usar-conc': b => { perfil().conc = b.dataset.id; fecharJanela(); salvar(); },
  'excluir-conc': b => { const c = doConc(b); confirmar(`Excluir ${nomeConc(c)}?`, 'Saem também o progresso, as sessões e os erros desse concurso.', 'Excluir concurso', () => { excluirConcurso(c.id); salvar(); avisar('Concurso excluído.'); }); },
  'abrir-disc': b => { edAbrir = b.dataset.d; edFiltro = 'todos'; irPara('edital'); }, 'ed-filtro': b => { edFiltro = b.dataset.v; render(); },
  ficha: b => janelaAssunto(b.dataset.a),
  marcar: b => { const c = concurso(), a = b.dataset.a, r = prog(c, a), antes = r ? { ...r } : null, feito = estado(c, a) === 2; marcarAssunto(c, a, feito ? 0 : 2); salvar();
    avisar(feito ? 'Assunto desmarcado.' : 'Estudado. Volta amanhã para revisar.', { label: 'Desfazer', run: () => { DB.prog = DB.prog.filter(x => x.id !== c.id + '|' + a); if (antes) DB.prog.push(antes); salvar(); } }); },
  revisei: b => { const c = concurso(), a = b.dataset.a, antes = { ...prog(c, a) }; revisarAssunto(c, a); salvar(); const d = prog(c, a).due; avisar(d ? `Revisado. Volta em ${fmtData(d)}.` : 'Revisões deste assunto concluídas.', { label: 'Desfazer', run: () => { Object.assign(progDe(c, a), antes); salvar(); } }); },
  'ver-rev': () => { const c = concurso(); abrirJanela({ titulo: 'Para revisar hoje', alto: true, corpo: `<ul class="lista">${revisoesDe(c).map(({ r, a }) => `<li><button type="button" class="lin" data-act="ficha" data-a="${esc(a.id)}"><span class="lin-tx"><b>${esc(nomeAssunto(a))}</b><small>${r.rev + 1}ª revisão</small></span>${I.seta}</button></li>`).join('')}</ul>` }); },
  'ir-erros': () => { erAba = 'hoje'; irPara('erros'); }, 'ir-foco': () => irPara('foco'),
  'foco-px': () => trocarFoco(() => { const p = proximoAssunto(concurso()); if (p) focoIniciar(p.d.id, p.a.id); else { focoSel.d = ''; irPara('foco'); } }),
  'foco-em': b => trocarFoco(() => { fecharJanela(true); focoIniciar(b.dataset.a.split(':')[0], b.dataset.a); }),
  'foco-alvo': b => { focoSel.alvo = +b.dataset.v; LS.set('focoAlvo', focoSel.alvo); render(); }, 'foco-iniciar': () => focoIniciar(focoSel.d, focoSel.a),
  'foco-pausa': () => { const f = foco(); LS.set('foco', f.ini ? { ...f, acum: focoPassou(f), ini: 0 } : { ...f, ini: Date.now() }); manterAcesa(!f.ini); render(); },
  'foco-fim': () => { const f = foco(); LS.set('foco', { ...f, acum: focoPassou(f), ini: 0 }); render(); janelaRegistro({ min: Math.max(1, Math.round(focoPassou(f) / 6e4)), d: f.d, a: f.a, doFoco: true }); },
  'foco-descartar': () => confirmar('Descartar este foco?', 'O tempo contado não entra nos seus números.', 'Descartar foco', () => { LS.del('foco'); manterAcesa(false); render(); }),
  questoes: b => janelaRegistro({ a: b.dataset.a || '' }), 'novo-erro': b => janelaErro({ a: b.dataset.a || '' }),
  'er-ver': b => { erAberto = b.dataset.id; render(); }, 'er-editar': b => janelaErro({ e: doErro(b) }),
  'er-sim': b => responder(b, true), 'er-nao': b => responder(b, false),
  'er-excluir': b => { const e = doErro(b); confirmar('Excluir este erro?', 'Ele sai do caderno.', 'Excluir erro', () => { DB.erros = DB.erros.filter(x => x !== e); salvar(); avisar('Erro excluído.'); }); },
  'ds-per': b => { dsPer = +b.dataset.v; render(); },
  'novo-radar': () => janelaConcurso(null, true),
  'data-feita': b => { const c = DB.concursos.find(x => x.id === b.dataset.c), id = b.dataset.id; c.feitas = c.feitas.includes(id) ? c.feitas.filter(x => x !== id) : [...c.feitas, id]; salvar(); },
  abertura: () => aberturaAbrir(true),
};
function responder(b, ok) { const e = doErro(b), antes = { ...e }; responderErro(e, ok); erAberto = ''; salvar(); avisar(dominado(e) ? 'Dominado. Não volta mais.' : `Volta em ${fmtData(e.due)}.`, { label: 'Desfazer', run: () => { Object.assign(e, antes); salvar(); } }); }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-kf-ir], [data-act]'); if (!b) return;
  if (b.dataset.kfIr) { e.preventDefault(); irPara(b.dataset.kfIr); return; }
  const fn = ACOES[b.dataset.act]; if (fn) { e.preventDefault(); fn(b); }
});

// "Restaurar padrões de fábrica" é do Kit, que não conhece a conta Google: antes de apagar, o app sai dela
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kf="restaurar-fabrica"]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  confirmar('Restaurar os padrões de fábrica?', `O Estudo Fácil volta como novo neste aparelho: saem os perfis, os concursos, o tema e os ajustes.${CONTA.ligada() ? ' O que já está na sua conta continua nela.' : ' Para guardar os dados, baixe antes uma cópia de segurança.'}`, 'Apagar e recomeçar', async () => { await CONTA.fabrica(); for (const k of Object.keys(localStorage)) if (k.startsWith(KEY) || k.startsWith('kitfacil.estudo-facil.')) localStorage.removeItem(k); location.replace(location.pathname + location.search); }); }, true);

/* ---------- desenhar ---------- */
function pintarCor() { const p = perfil(); document.documentElement.dataset.cor = p ? p.cor : 'violeta'; }
function render() {
  pintarCor(); pintarNav();
  const v = $('#view'), tela = tab === 'ajustes' ? viewAjustes : TELAS[tab], trocou = v.dataset.tela !== tab; v.dataset.tela = tab;
  const abertas = trocou ? [] : $$('details[data-chave]', v).filter(d => d.open).map(d => d.dataset.chave), at = document.activeElement;
  const volta = !trocou && at && v.contains(at) ? at.id ? '#' + CSS.escape(at.id) : at.dataset.act ? `[data-act="${at.dataset.act}"]${['a', 'id', 'v', 'c'].filter(k => at.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(at.dataset[k])}"]`).join('')}` : '' : '';
  const desenhar = () => { v.innerHTML = `<section class="view v-${tab}">${tela.html()}</section>`; for (const d of $$('details[data-chave]', v)) if (abertas.includes(d.dataset.chave)) d.open = true; tela.ligar?.(v); if (volta) $(volta, v)?.focus({ preventScroll: true }); };
  if (trocou) { desenhar(); KitFacil.movimento.entrar(v, { de: 'tela' }); document.title = tab === 'painel' ? 'Estudo Fácil' : `${TITULOS[tab]} · Estudo Fácil`; } else KitFacil.movimento.redesenhar(v, desenhar);
  KitFacil.topo.atualizar();
}
let diaVisto = hojeISO();
const virouDia = () => { if (hojeISO() !== diaVisto && !KitFacil.dialogo.aberto()) { diaVisto = hojeISO(); VER++; render(); } };
setInterval(virouDia, 30000); document.addEventListener('visibilitychange', virouDia);
addEventListener('scroll', () => $('#barra').classList.toggle('kf-rolou', scrollY > 4), { passive: true });

/* ---------- Ajustes ---------- */
let tabAntes = 'painel';
function abrirAjustes() { if (tab === 'ajustes') return; tabAntes = tab; tab = 'ajustes'; try { history.pushState({ ajustes: true }, ''); } catch {} fecharJanela(true); render(); scrollTo({ top: 0 }); }
function fecharAjustes() { if (tab !== 'ajustes') return; if (history.state && history.state.ajustes) { history.go(history.state.kfAjPush ? -2 : -1); return; } tab = tabAntes; render(); }
function sairDosAjustes() { if (tab === 'ajustes' && history.state && history.state.ajustes) { tab = tabAntes; history.go(history.state.kfAjPush ? -2 : -1); } }
addEventListener('popstate', () => { if (tab === 'ajustes' && !(history.state && history.state.ajustes)) { tab = tabAntes; fecharJanela(true); render(); scrollTo({ top: 0 }); } });
const viewAjustes = {
  html() {
    const p = perfil();
    return KitFacil.ajustes.html({
      extras: { conta: `<div class="kf-bloco"><h3>Perfis deste aparelho</h3>${listaPerfis()}${p ? `<div class="acoes"><button type="button" class="kf-btn kf-sec" data-act="editar-perfil" data-id="${esc(p.id)}">Editar perfil</button><button type="button" class="kf-btn kf-perigo-sec" data-act="excluir-perfil" data-id="${esc(p.id)}">Excluir perfil</button></div>` : ''}</div>` },
      resumos: { conta: CONTA.resumoConta(), sincronizacao: CONTA.resumoNuvem() },
      produto: [
        { id: 'estudo', titulo: 'Concursos e meta', icone: '<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4 6.500l1 1 1.800-2M4 12l1 1 1.800-2M4 17.500l1 1 1.800-2"/>', resumo: p ? `Meta de ${fmtMin(p.meta)} por dia` : 'Crie um perfil', html: p ? `<div class="kf-bloco"><h3>Meta por dia</h3>${escolhas('Tempo de foco', 'aj-meta', METAS.map(m => [m, fmtMin(m)]), p.meta)}</div><div class="kf-bloco"><h3>Concursos</h3><button type="button" class="kf-btn kf-sec" data-act="concursos">Meus concursos</button></div>` : '<div class="kf-bloco"><button type="button" class="kf-btn kf-pri" data-act="novo-perfil">Criar perfil</button></div>' },
        { id: 'apresentacao', titulo: 'Apresentação', icone: '<path d="M8.500 5.500v13l10-6.500z"/>', resumo: 'As telas da primeira vez', html: '<div class="kf-bloco"><h3>Apresentação</h3><button type="button" class="kf-btn kf-sec" data-act="abertura">Rever a apresentação</button></div>' },
      ],
    });
  },
  ligar(v) { KitFacil.ajustes.ligar(v); CONTA.ligarAjustes(v); CONTA.preparar(); ligarEscolhas(v, 'aj-meta', m => { const p = perfil(); p.meta = +m; salvar({ quieto: true }); KitFacil.ajustes.resumo('estudo', `Meta de ${fmtMin(p.meta)} por dia`); }); },
};

/* ---------- abertura ---------- */
function aberturaAbrir(rever = false) {
  const primeira = !perfil() && !rever; let feitos = [true, false, false], cor = 'violeta';
  const demo = () => `<div class="bl ab-ed"><div class="prog-l"><b>Língua Portuguesa</b><span>${feitos.filter(Boolean).length} de 3</span></div>${barra(feitos.filter(Boolean).length / 3 * 100, 'Progresso do exemplo')}<ul class="as-l">${['Classes de palavras', 'Pontuação', 'Crase'].map((t, i) => `<li class="as s${feitos[i] ? 2 : 0}"><button type="button" class="as-m" data-ab="${i}" aria-pressed="${feitos[i]}" aria-label="Estudado: ${t}"><span>${feitos[i] ? I.check : ''}</span></button><span class="as-t"><span>${t}</span></span></li>`).join('')}</ul></div>`;
  const telas = [
    { arte: `<div class="ab-arte">${anel([[62, 'a1'], [14, 'a2']], '<b>62%</b><small>do edital</small>', '62% do edital', 190)}</div>`, titulo: 'O edital que se organiza', texto: 'O conteúdo do seu concurso vira uma lista de assuntos, com o que você já estudou e o próximo passo.' },
    { arte: demo, falada: true, titulo: 'Marque o que estudou', texto: 'Toque em um círculo. Cada assunto marcado volta para revisão em 1, 7 e 30 dias.' },
  ];
  if (primeira) telas.push({ arte: `<div class="ab-form"><div class="kf-campo"><label class="kf-rotulo" for="ab-nome">Nome</label><input id="ab-nome" class="kf-entrada" maxlength="40" autocomplete="off" autocapitalize="words" placeholder="Nome ou apelido"></div>${escolhas('Cor', 'pf-cor', CORES, cor)}</div>`, falada: true, titulo: 'Quem vai estudar?', texto: 'Escolha um nome e uma cor. No próximo passo, você cadastra o concurso.' });
  KitFacil.abertura.abrir({ telas, rever, rotulo: 'Apresentação do Estudo Fácil', fim: primeira ? 'Cadastrar o concurso' : 'Concluir', extra: primeira ? { rotulo: 'Entrar com o Google' } : null,
    aoMontar: (el, { redesenharArte }) => el.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (b) { const i = +b.dataset.ab; feitos[i] = !feitos[i]; redesenharArte(); $(`[data-ab="${i}"]`, el)?.focus({ preventScroll: true }); }
      const k = e.target.closest('[data-esc="pf-cor"] [data-v]'); if (k) { cor = k.dataset.v; $$('[data-esc="pf-cor"] [data-v]', el).forEach(x => x.setAttribute('aria-pressed', x === k)); document.documentElement.dataset.cor = cor; } }),
    aoFechar: ({ como, el }) => { const n = $('#ab-nome', el), nome = n ? n.value.trim() : '';
      if (como === 'extra') return () => CONTA.janela();
      if (!primeira) return; if (nome) { LS.set('perfil', criarPerfil(nome, cor).id); salvar(); } else pintarCor();
      if (como === 'fim') return () => setTimeout(() => nome ? janelaConcurso() : janelaPerfil(), KitFacil.movimento.reduzido() ? 0 : 350); } });
}

/* ---------- arranque ---------- */
KitFacil.campo.ligar();
$('#topo').outerHTML = KitFacil.topo.html({ principal: true });
CONTA.ligarTopo();
if (!KitFacil.abertura.vista()) try { localStorage.setItem('kitfacil.estudo-facil.visto', JSON.stringify(VERSAO)); } catch {}
render();
CONTA.iniciar(); trazerEditalAntigo();
if (!perfil() && !DB.perfis.length && !(navigator.webdriver && !window.EF_TESTE_ABERTURA)) aberturaAbrir();
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)); } catch (e) { console.warn('sw', e); }
