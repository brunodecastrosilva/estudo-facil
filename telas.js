/* Estudo Fácil · as telas: Painel, Edital, Foco, Erros, Desempenho, Radar e Mais, com as janelas de cada uma. */
"use strict";
const svgI = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  painel: svgI('<path d="M4 11.500 12 5l8 6.500V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1z"/>'),
  edital: svgI('<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4 6.500l1 1 1.800-2M4 12l1 1 1.800-2M4 17.500l1 1 1.800-2"/>'),
  foco: svgI('<circle cx="12" cy="13.500" r="7"/><path d="M12 10v3.500l2.300 1.500M9.500 3.500h5"/>'),
  erros: svgI('<path d="M7 3.500h11a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="m10 9.500 4.500 4.500M14.500 9.500 10 14"/>'),
  graf: svgI('<path d="M5 20v-7M12 20V5M19 20v-10"/>'),
  radar: svgI('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 12 18 6"/>'),
  play: svgI('<path d="M8.500 5.500v13l10-6.500z"/>'), pausa: svgI('<path d="M9 6v12M15 6v12"/>'),
  seta: svgI('<path d="m9.500 6 6 6-6 6"/>'), check: svgI('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), mais: svgI('<path d="M12 5v14M5 12h14"/>'),
  busca: svgI('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>'), agenda: svgI('<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M8 3.500v4M16 3.500v4M4 10.500h16"/>'),
  volta: svgI('<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4.500V8h3.500"/>'), pessoa: svgI('<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c.8-3.700 3.700-5.500 7.500-5.500s6.700 1.800 7.500 5.500"/>'),
};
/* ---------- peças ---------- */
const barra = (v, rotulo) => `<span class="barra" role="img" aria-label="${esc(rotulo)}"><i style="width:${clamp(v, 0, 100)}%"></i></span>`;
function anel(partes, centro, rotulo, tam = 120) { // partes: [[porcentagem, classe]]
  const r = 50, C = 2 * Math.PI * r; let ini = 0;
  const arcos = partes.filter(p => p[0] > 0).map(([v, cl]) => { const a = `<circle class="${cl}" cx="60" cy="60" r="${r}" stroke-dasharray="${(v / 100 * C).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-ini / 100 * C).toFixed(2)}"/>`; ini += v; return a; }).join('');
  return `<span class="anel" style="--tam:${tam}px" role="img" aria-label="${esc(rotulo)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="fundo" cx="60" cy="60" r="${r}"/>${arcos}</svg><span class="anel-c" aria-hidden="true">${centro}</span></span>`;
}
const avatar = p => `<span class="avatar" data-cor="${esc(p.cor)}" aria-hidden="true">${esc([...p.nome][0] || '?').toUpperCase()}</span>`;
const op = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
const cab = (titulo, sub, acoes = '') => KitFacil.ui.cabecalho({ titulo, sub, acoes });
const seg = (itens, atual, dado, rotulo) => `<div class="kf-seg" role="group" aria-label="${esc(rotulo)}">${itens.map(([v, t]) => `<button type="button" data-act="${dado}" data-v="${esc(v)}" aria-pressed="${String(v) === String(atual)}">${esc(t)}</button>`).join('')}</div>`;
const seletorConc = () => { const L = concursosComEdital(), c = concurso(); return L.length > 1 ? `<div class="kf-campo sel-conc"><label class="kf-rotulo" for="sel-conc">Concurso</label><select id="sel-conc">${L.map(x => op(x.id, nomeConc(x), c.id)).join('')}</select></div>` : ''; };
const ligarSeletor = v => $('#sel-conc', v)?.addEventListener('change', e => { perfil().conc = e.target.value; salvar(); });
const semConcurso = () => KitFacil.ui.vazio({ titulo: 'Cadastre o seu concurso', texto: 'Anote as datas e cole o conteúdo do edital: ele vira uma lista de assuntos para você marcar.', icone: I.edital, acao: `<button type="button" class="kf-btn kf-comecar" data-act="novo-conc">Adicionar concurso</button>` });
const linhaNum = (n, r, sub = '') => `<div class="num-c"><dt>${r}</dt><dd>${n}</dd>${sub ? `<dd class="num-s">${sub}</dd>` : ''}</div>`;

/* ---------- Painel ---------- */
const viewPainel = {
  html() {
    const p = perfil(); if (!p) return semPerfil();
    const c = concurso(), h = new Date().getHours(), d = deISO(hojeISO());
    const topo = `<header class="ola"><div><h1 class="ola-t">${h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, <span>${esc(p.nome)}</span></h1><p class="apoio">${SEMANA_L[d.getDay()].replace(/^./, x => x.toUpperCase())}, ${d.getDate()} de ${MESES[d.getMonth()]}</p></div>
      <button type="button" class="trocar" data-act="perfis" aria-label="Perfil de ${esc(p.nome)}. Trocar de perfil">${avatar(p)}</button></header>`;
    if (!c) return topo + semConcurso();
    const min = minutosHoje(), px = proximoAssunto(c), f = foco(), feito = pct(min, p.meta);
    const meta = `<section class="bl meta"><div class="meta-tx"><h2 class="mini">Meta de hoje</h2><p class="meta-n">${fmtMin(min)} <small>de ${fmtMin(p.meta)}</small></p>
        ${f ? `<p>Você tem um foco ${f.ini ? 'em andamento' : 'pausado'}.</p>` : px ? `<p class="meta-px"><b>${esc(nomeCurto(px.d))}</b><span>${esc(nomeAssunto(px.a))}</span></p>` : '<p>Você estudou todos os assuntos do edital. Agora é revisar.</p>'}
        <button type="button" class="kf-btn kf-comecar" data-act="${f ? 'ir-foco' : 'foco-px'}">${I.play}${f ? 'Voltar ao foco' : 'Iniciar foco'}</button></div>
      ${anel([[Math.min(100, feito), 'a1']], `<b>${feito}%</b>`, `${feito}% da meta de hoje`, 116)}</section>`;
    const prova = dataProva(c), n = prova ? entreDias(hojeISO(), prova) : null, prox = proximasDatas([c]).filter(x => x.tipo !== 'prova' && !x.feita)[0];
    const cx = `<section class="bl prova"><h2 class="mini">${esc(nomeConc(c))}</h2>${n == null ? `<p class="meta-n">Sem data</p><button type="button" class="kf-btn kf-sec" data-act="editar-conc" data-id="${c.id}">Definir data da prova</button>` : `<p class="grande">${n > 1 ? `${n} <small>dias até a prova</small>` : n === 1 ? 'Amanhã' : n === 0 ? 'É hoje' : 'Prova realizada'}</p><p class="apoio">${fmtData(prova)}</p>`}
      ${prox ? `<button type="button" class="linha-data" data-kf-ir="radar">${I.agenda}<span><b>${esc(prox.titulo)}</b><small>${fmtPeriodo(prox)} · ${quandoData(prox)}</small></span>${I.seta}</button>` : ''}</section>`;
    const R = revisoesDe(c), E = errosDeHoje(c);
    const rev = `<section class="bl revisar"><h2 class="bl-t">Para revisar hoje</h2>${R.length || E.length ? `<ul class="lista">${E.length ? `<li><button type="button" class="lin" data-act="ir-erros"><span class="lin-ic">${I.erros}</span><span class="lin-tx"><b>Caderno de erros</b><small>${plural(E.length, 'erro para rever', 'erros para rever')}</small></span>${I.seta}</button></li>` : ''}${R.slice(0, 4).map(({ r, a }) => `<li class="lin-dupla"><button type="button" class="lin" data-act="ficha" data-a="${esc(a.id)}"><span class="lin-tx"><b>${esc(nomeAssunto(a))}</b><small>${r.rev + 1}ª revisão · ${esc(nomeCurto(disciplina(c, a.d)))}</small></span></button><button type="button" class="kf-btn kf-sec kf-p" data-act="revisei" data-a="${esc(a.id)}" aria-label="Revisei: ${esc(nomeAssunto(a))}">Revisei</button></li>`).join('')}</ul>${R.length > 4 ? `<button type="button" class="kf-btn kf-link" data-act="ver-rev">Ver os ${R.length} assuntos</button>` : ''}` : `<p class="apoio">Nada para hoje. O assunto marcado como estudado volta em 1, 7 e 30 dias.</p>`}</section>`;
    const S = meus('sessoes'), hj = hojeISO(), sem = totais(entre(S, maisDias(hj, -6), hj)), ant = totais(entre(S, maisDias(hj, -13), maisDias(hj, -7))), cob = cobertura(c), qs = totais(sessoesDe(c));
    const nums = `<dl class="nums">${linhaNum(fmtMin(sem.min), 'Últimos 7 dias', ant.min ? `antes, ${fmtMin(ant.min)}` : `média de ${fmtMin(sem.min / 7)} por dia`)}${linhaNum(plural(sem.dias, 'dia', 'dias'), 'Dias com estudo', 'nos últimos 7')}${linhaNum(qs.q.toLocaleString('pt-BR'), 'Questões', 'neste concurso')}${linhaNum(qs.q ? qs.pct + '%' : '0%', 'Acertos', qs.q ? `${qs.ac} de ${qs.q}` : 'anote depois do foco')}</dl>`;
    const disc = `<section class="bl disc"><div class="bl-cab"><h2 class="bl-t">Progresso por disciplina</h2><button type="button" class="kf-btn kf-sec kf-p" data-kf-ir="edital">Abrir edital</button></div><ul class="prog">${conteudo(c).map(x => { const k = contagem(c, x.itens); return `<li><button type="button" data-act="abrir-disc" data-d="${esc(x.id)}"><span class="prog-l"><b>${esc(x.nome)}</b><span>${k.feitos} de ${k.n}</span></span>${barra(k.pct, `${k.pct}% estudado`)}</button></li>`; }).join('')}</ul></section>`;
    const sit = `<section class="bl sit"><h2 class="bl-t">Situação do edital</h2><div class="sit-in">${anel([[cob.feitos / cob.n * 100, 'a1'], [cob.meio / cob.n * 100, 'a2']], `<b>${cob.pct}%</b><small>estudado</small>`, `${cob.pct}% do edital estudado`, 132)}
      <ul class="leg"><li><i class="k1"></i>Estudados<b>${cob.feitos}</b></li><li><i class="k2"></i>Em andamento<b>${cob.meio}</b></li><li><i class="k0"></i>Não iniciados<b>${cob.n - cob.feitos - cob.meio}</b></li><li><i class="kr">${I.volta}</i>Já revisados<b>${cob.rev}</b></li></ul></div></section>`;
    return `${topo}${seletorConc()}<div class="grade">${meta}${cx}${nums}${disc}<div class="lado">${rev}${sit}</div></div>`;
  },
  ligar: ligarSeletor,
};
const semPerfil = () => `<header class="ola"><h1 class="ola-t">Quem vai estudar?</h1></header>${DB.perfis.length ? `<section class="bl"><h2 class="bl-t">Perfis deste aparelho</h2>${listaPerfis()}</section>` : KitFacil.ui.vazio({ titulo: 'Entre para começar', texto: 'Com a conta Google, os seus concursos e estudos ficam iguais no celular, no tablet e no computador.', icone: I.pessoa, acao: `${CONTA.botao()}<button type="button" class="kf-btn kf-link" data-act="novo-perfil">Usar sem conta</button>` })}`;
const listaPerfis = () => { const at = perfil(); return `<ul class="lista">${DB.perfis.map(p => `<li><button type="button" class="lin" data-act="usar-perfil" data-id="${esc(p.id)}"${at && at.id === p.id ? ' aria-current="true"' : ''}>${avatar(p)}<span class="lin-tx"><b>${esc(p.nome)}</b><small>${plural(DB.concursos.filter(c => c.p === p.id && !c.radar).length, 'concurso', 'concursos')}${CONTA.est.perfil === p.id ? ' · conta Google' : ''}</small></span>${at && at.id === p.id ? `<span class="marcado">${I.check}Em uso</span>` : I.seta}</button></li>`).join('')}</ul><button type="button" class="kf-adicionar" data-act="novo-perfil">${I.mais}Novo perfil</button>`; };
function janelaPerfis() { abrirJanela({ titulo: 'Perfis', sub: 'Cada pessoa com os seus concursos.', corpo: listaPerfis() }); }
function janelaPerfil(p) {
  let cor = p ? p.cor : (CORES.find(c => !DB.perfis.some(x => x.cor === c[0])) || CORES[0])[0], meta = p ? p.meta : 120;
  abrirJanela({ titulo: p ? 'Editar perfil' : 'Novo perfil', corpo: `<form id="f-perfil" class="form" autocomplete="off"><div class="kf-campo"><label class="kf-rotulo" for="pf-nome">Nome</label><input id="pf-nome" class="kf-entrada" maxlength="40" autocapitalize="words" placeholder="Nome ou apelido" value="${esc(p ? p.nome : '')}"></div>
    ${escolhas('Cor', 'pf-cor', CORES, cor)}${escolhas('Meta por dia', 'pf-meta', METAS.map(m => [m, fmtMin(m)]), meta)}</form>`,
    pe: `<button type="submit" form="f-perfil" class="kf-btn kf-pri">${p ? 'Salvar perfil' : 'Criar perfil'}</button>`,
    aoMontar: el => { ligarEscolhas(el, 'pf-cor', v => cor = v); ligarEscolhas(el, 'pf-meta', v => meta = +v);
      $('#f-perfil', el).addEventListener('submit', e => { e.preventDefault(); const n = $('#pf-nome', el); if (!n.value.trim()) { KitFacil.apontar(n); return; }
        if (p) Object.assign(p, { nome: n.value.trim(), cor, meta }); else LS.set('perfil', criarPerfil(n.value, cor, meta).id);
        fecharJanela(); salvar(); avisar(p ? 'Perfil salvo.' : 'Perfil criado.'); }); } });
}
const escolhas = (rotulo, nome, L, atual) => `<fieldset class="kf-campo escolhas"><legend class="kf-rotulo">${rotulo}</legend><div class="esc-l" data-esc="${nome}">${L.map(([v, t]) => KitFacil.ui.escolha({ rotulo: t, on: String(v) === String(atual), attrs: `data-v="${esc(v)}"${nome === 'pf-cor' ? ` data-cor="${esc(v)}"` : ''}` })).join('')}</div></fieldset>`;
const ligarEscolhas = (el, nome, fn) => $(`[data-esc="${nome}"]`, el)?.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; e.preventDefault(); $$('[data-v]', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); });

/* ---------- Edital ---------- */
let edFiltro = 'todos', edBusca = '', edAbrir = '';
const passaFiltro = (c, a) => edFiltro === 'todos' || (edFiltro === 'feitos') === (estado(c, a.id) === 2);
const linhaAssunto = (c, a, completo) => { const s = estado(c, a.id), r = prog(c, a.id); return `<li class="as s${s}"><button type="button" class="as-m" data-act="marcar" data-a="${esc(a.id)}" aria-pressed="${s === 2}" aria-label="Estudado: ${esc(a.t)}"><span>${s === 2 ? I.check : ''}</span></button><button type="button" class="as-t" data-act="ficha" data-a="${esc(a.id)}"><span><span class="as-n">${esc(a.n)}</span> ${esc(completo ? nomeAssunto(a) : a.t)}</span>${s === 1 ? '<small>Em andamento</small>' : s === 2 && r.due ? `<small>Revisar ${r.due <= hojeISO() ? 'hoje' : emDias(entreDias(hojeISO(), r.due))}</small>` : s === 2 ? '<small>Revisões concluídas</small>' : ''}</button></li>`; };
const viewEdital = {
  html() {
    const c = concurso(); if (!c) return cab('Edital', 'Os assuntos do seu concurso.') + semConcurso();
    const acoesCab = `<button type="button" class="kf-btn kf-sec" data-act="concursos">Meus concursos</button>`, porMais = `<button type="button" class="kf-btn kf-pri" data-act="colar">Colar o conteúdo do edital</button><button type="button" class="kf-btn kf-sec" data-act="nova-disc">Adicionar disciplina</button>`;
    if (!conteudo(c).length) return `${cab('Edital', esc(nomeConc(c)), acoesCab)}${seletorConc()}${KitFacil.ui.vazio({ titulo: 'Agora, o conteúdo do edital', texto: 'Cole o conteúdo programático e o app separa as disciplinas e os assuntos. Ou digite uma disciplina por vez.', icone: I.edital, acao: porMais })}`;
    const k = cobertura(c), n = dataProva(c) ? entreDias(hojeISO(), dataProva(c)) : 0, resto = k.n - k.feitos;
    const ritmo = n > 7 && resto ? `Para ver tudo até a prova: ${plural(Math.ceil(resto / (n / 7)), 'assunto', 'assuntos')} por semana.` : '';
    return `${cab('Edital', `${esc(nomeConc(c))}${c.banca ? ' · ' + esc(c.banca) : ''}`, acoesCab)}${seletorConc()}
      <section class="bl"><div class="prog-l"><b>${k.feitos} de ${k.n} assuntos estudados</b><span>${k.pct}%</span></div>${barra(k.pct, `${k.pct}% estudado`)}${ritmo ? `<p class="apoio">${ritmo}</p>` : ''}</section>
      <div class="ed-ctl"><div class="busca">${I.busca}<input type="search" id="ed-busca" class="kf-entrada" placeholder="Buscar assunto no edital" aria-label="Buscar assunto no edital" value="${esc(edBusca)}"></div>${seg([['todos', 'Todos'], ['falta', 'A estudar'], ['feitos', 'Estudados']], edFiltro, 'ed-filtro', 'Mostrar')}</div>
      <div id="ed-lista">${edLista(c)}</div><div class="acoes ed-mais"><button type="button" class="kf-btn kf-sec" data-act="nova-disc">Adicionar disciplina</button><button type="button" class="kf-btn kf-sec" data-act="colar">Colar mais conteúdo</button></div>`;
  },
  ligar(v) { ligarSeletor(v); const b = $('#ed-busca', v); b?.addEventListener('input', () => { edBusca = b.value; $('#ed-lista', v).innerHTML = edLista(concurso()); });
    if (edAbrir) { const d = $(`details[data-chave="${CSS.escape(edAbrir)}"]`, v); edAbrir = ''; if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ block: 'start' }), 0); } } },
};
function edLista(c) {
  const q = norm(edBusca);
  if (q.length > 1) {
    const L = conteudo(c).flatMap(d => d.itens.filter(a => passaFiltro(c, a) && norm(`${d.nome} ${a.bloco} ${a.t}`).includes(q)).map(a => ({ d, a })));
    return `<p class="apoio" role="status">${L.length ? plural(L.length, 'assunto encontrado', 'assuntos encontrados') : 'Nenhum assunto com essas palavras. Tente uma palavra só.'}</p>${L.length ? `<ul class="bl as-l">${L.slice(0, 80).map(({ a }) => linhaAssunto(c, a, true)).join('')}</ul>` : ''}`;
  }
  let g = null; const out = [];
  for (const d of conteudo(c)) {
    const vis = d.blocos.map(b => ({ b, L: b.itens.filter(a => passaFiltro(c, a)) })).filter(x => x.L.length); if (!vis.length) continue;
    if (d.grupo && d.grupo !== g) { g = d.grupo; out.push(`<h2 class="grupo">${esc(g)}</h2>`); }
    const k = contagem(c, d.itens);
    out.push(`<details class="kf-det bl dis" data-kf-secao="grupo" data-chave="${esc(d.id)}"><summary><span class="dis-t"><b>${esc(d.nome)}</b><small>${k.feitos} de ${k.n}</small>${barra(k.pct, `${k.pct}% estudado`)}</span></summary><div class="dis-c">${vis.map(({ b, L }) => `${b.sub && b.t ? `<h3 class="bloco-t">${esc(b.n)} ${esc(b.t)}</h3>` : ''}<ul class="as-l">${L.map(a => linhaAssunto(c, a)).join('')}</ul>`).join('')}<button type="button" class="kf-btn kf-sec kf-p ed-disc" data-act="editar-disc" data-d="${esc(d.id)}" aria-label="Editar disciplina: ${esc(d.nome)}">Editar disciplina</button></div></details>`);
  }
  return out.join('') || KitFacil.ui.vazio(edFiltro === 'feitos' ? { titulo: 'Nenhum assunto estudado ainda', texto: 'Toque no círculo ao lado do assunto quando terminar de estudar.' } : { titulo: 'Edital inteiro estudado', texto: 'Agora siga as revisões do Painel.' });
}
function janelaAssunto(id) {
  const c = concurso(), a = assunto(c, id); if (!a) return; const d = disciplina(c, a.d), r = prog(c, id), t = totais(sessoesDe(c).filter(s => s.a === id)), er = errosDe(c).filter(e => e.a === id).length;
  let s = estado(c, id);
  abrirJanela({ contexto: nomeCurto(d), titulo: a.t.length > 90 ? a.t.slice(0, 88).replace(/\s\S*$/, '') + '…' : a.t, sub: esc(a.bloco), alto: true,
    corpo: `<div class="form">${a.t.length > 90 ? `<p>${esc(a.t)}</p>` : ''}${escolhas('Situação', 'as-s', [[0, 'Não iniciado'], [1, 'Em andamento'], [2, 'Estudado']], s)}
      <dl class="dados"><div><dt>Tempo de foco</dt><dd>${fmtMin(t.min)}</dd></div><div><dt>Questões</dt><dd>${t.q ? `${t.ac} certas de ${t.q}` : 'Nenhuma'}</dd></div><div><dt>Erros no caderno</dt><dd>${er || 'Nenhum'}</dd></div>${r && r.s === 2 ? `<div><dt>Próxima revisão</dt><dd>${r.due ? fmtData(r.due) : 'Concluídas'}</dd></div>` : ''}</dl>
      <div class="kf-campo"><label class="kf-rotulo" for="as-nota">Anotações</label><textarea id="as-nota" class="kf-entrada" rows="4" maxlength="4000" placeholder="Resumo, macete, artigo da lei">${esc(r ? r.nota : '')}</textarea></div>
      <div class="acoes"><button type="button" class="kf-btn kf-sec" data-act="questoes" data-a="${esc(id)}">Anotar questões</button><button type="button" class="kf-btn kf-sec" data-act="novo-erro" data-a="${esc(id)}">Anotar erro</button></div></div>`,
    pe: `<button type="button" class="kf-btn kf-comecar" data-act="foco-em" data-a="${esc(id)}">${I.play}Estudar agora</button>`,
    aoMontar: el => { ligarEscolhas(el, 'as-s', v => { if (+v === s) return; s = +v; marcarAssunto(c, id, s); salvar(); });
      $('#as-nota', el).addEventListener('input', e => { progDe(c, id).nota = e.target.value; salvar({ quieto: true, syncMs: 4000 }); }); } });
}

/* ---------- concursos ---------- */
function janelaConcursos() {
  const L = concursosComEdital(), at = concurso();
  abrirJanela({ titulo: 'Meus concursos', corpo: `<ul class="lista">${L.map(c => { const k = cobertura(c); return `<li class="lin-dupla"><button type="button" class="lin" data-act="usar-conc" data-id="${esc(c.id)}"${at === c ? ' aria-current="true"' : ''}><span class="lin-tx"><b>${esc(nomeConc(c))}</b><small>${k.feitos} de ${k.n} assuntos${dataProva(c) ? ' · prova ' + fmtData(dataProva(c)) : ''}</small></span>${at === c ? `<span class="marcado">${I.check}Aberto</span>` : ''}</button><button type="button" class="kf-btn kf-sec kf-p" data-act="editar-conc" data-id="${esc(c.id)}" aria-label="Editar ${esc(nomeConc(c))}">Editar</button></li>`; }).join('')}</ul><button type="button" class="kf-adicionar" data-act="novo-conc">${I.mais}Adicionar concurso</button>` });
}
/* cadastrar ou editar um concurso: o mesmo formulário serve para estudar e para só acompanhar as datas (radar) */
const campo = (id, r, v, ph = '', x = '') => `<div class="kf-campo"><label class="kf-rotulo" for="${id}">${r}</label><input id="${id}" class="kf-entrada" value="${esc(v || '')}" placeholder="${esc(ph)}" ${x || 'maxlength="120"'}></div>`;
const campoData = (id, r, v) => `<div class="kf-campo"><label class="kf-rotulo" for="${id}">${r}</label><input type="date" id="${id}" value="${esc(v || '')}"></div>`;
function janelaConcurso(c = null, radar = false) {
  if (!perfil()) { janelaPerfil(); return; }
  if (c) radar = !!c.radar; const D = t => (c && c.datas.find(d => d.tipo === t)) || {}, i = D('inscricao'), t = D('taxa'), pr = D('prova');
  const fixas = new Set([i.id, t.id, pr.id].filter(Boolean)); let outras = c ? c.datas.filter(d => !fixas.has(d.id)).map(d => ({ ...d })) : [], k = 0;
  const linha = d => { const n = ++k; return `<div class="outra bl" data-od="${esc(d.id)}">${campo('od-t' + n, 'Nome da data', d.titulo, 'Ex.: Resultado', 'maxlength="120"')}<div class="par">${campoData('od-i' + n, 'Dia', d.ini)}${campoData('od-f' + n, 'Até', d.fim)}</div><button type="button" class="kf-btn kf-link" data-od-tirar>Tirar esta data</button></div>`; };
  abrirJanela({ titulo: c ? 'Editar concurso' : radar ? 'Acompanhar concurso' : 'Novo concurso', sub: radar ? 'Só as datas, sem o edital.' : '', alto: true, largo: true, corpo: `<form id="f-conc" class="form" autocomplete="off">
      ${c || radar ? '' : '<div class="importar"><button type="button" class="kf-btn kf-sec" data-act="importar">Trazer de um arquivo</button><p class="apoio">Serve o arquivo que outra pessoa baixou no Estudo Fácil.</p></div>'}
      <div class="par">${campo('nc-sigla', 'Concurso', c && c.sigla, 'Ex.: INSS', 'maxlength="40"')}${campo('nc-cargo', 'Cargo', c && c.cargo, 'Ex.: Psicólogo')}</div>
      <div class="par">${campo('nc-banca', 'Banca', c && c.banca, 'Ex.: FGV', 'maxlength="60"')}${campo('nc-site', 'Página do concurso', c && c.site, 'https://', 'type="url" inputmode="url" maxlength="300"')}</div>
      <h3 class="bl-t">Datas</h3><div class="par">${campoData('nc-i', 'Inscrições: começo', i.ini)}${campoData('nc-f', 'Inscrições: fim', i.fim)}</div>
      <div class="par">${campoData('nc-t', 'Pagamento da taxa', t.ini)}${campo('nc-tv', 'Valor da taxa', t.nota, 'Ex.: R$ 90,00', 'maxlength="60"')}</div><div class="par">${campoData('nc-p', 'Prova', pr.ini)}${campo('nc-pn', 'Horário e duração da prova', pr.nota, 'Ex.: à tarde, 4 horas', 'maxlength="120"')}</div>
      <div id="nc-outras" class="form">${outras.map(linha).join('')}</div><button type="button" class="kf-adicionar" id="nc-mais">${I.mais}Outra data</button>
      ${radar ? '' : `<h3 class="bl-t">Prova objetiva</h3><div class="par">${campo('nc-total', 'Questões', c && c.total, 'Ex.: 120', 'inputmode="numeric" maxlength="4"')}${campo('nc-min', 'Mínimo de pontos', c && c.minimo, 'Ex.: 60', 'inputmode="numeric" maxlength="4"')}</div>
      <label class="kf-check"><input type="checkbox" id="nc-ce"${c && c.certoErrado ? ' checked' : ''}><span>Certo ou errado, com erro que desconta ponto</span></label>
      <div class="kf-campo"><label class="kf-rotulo" for="nc-notas">Anotações do edital</label><textarea id="nc-notas" class="kf-entrada" rows="3" maxlength="4000" placeholder="Pesos, mínimos por matéria, etapas, documentos">${esc(c ? c.notas : '')}</textarea></div>`}</form>
      ${c ? `<div class="acoes conc-ac">${radar ? `<button type="button" class="kf-btn kf-sec" data-act="estudar-conc" data-id="${esc(c.id)}">Estudar para este concurso</button>` : `<button type="button" class="kf-btn kf-sec" data-act="baixar-conc" data-id="${esc(c.id)}">Baixar para outra pessoa</button>`}${c.site ? `<a class="kf-btn kf-sec" href="${esc(c.site)}" target="_blank" rel="noopener noreferrer">Abrir a página</a>` : ''}</div>` : ''}`,
    pe: `${c ? `<button type="button" class="kf-btn kf-perigo-sec" data-act="excluir-conc" data-id="${esc(c.id)}">Excluir concurso</button>` : ''}<button type="submit" form="f-conc" class="kf-btn kf-pri">Salvar concurso</button>`,
    aoMontar: el => { const v = id => ($('#' + id, el) || { value: '' }).value.trim(), cx = $('#nc-outras', el);
      $('#nc-mais', el).addEventListener('click', () => { cx.insertAdjacentHTML('beforeend', linha({ id: novoId(), titulo: '' })); $('input', cx.lastElementChild).focus(); });
      cx.addEventListener('click', e => { const b = e.target.closest('[data-od-tirar]'); if (b) { b.closest('[data-od]').remove(); $('#nc-mais', el).focus(); } });
      $('#f-conc', el).addEventListener('submit', e => { e.preventDefault(); if (!v('nc-sigla')) { KitFacil.apontar($('#nc-sigla', el)); return; }
        if (v('nc-i') && v('nc-f') && v('nc-f') < v('nc-i')) { avisar('O fim das inscrições vem antes do começo.'); return; }
        if (v('nc-site') && !ehLink(v('nc-site'))) { KitFacil.apontar($('#nc-site', el)); avisar('O endereço da página começa com https://.'); return; }
        const datas = []; if (v('nc-i') || v('nc-f')) datas.push({ id: i.id || 'insc', tipo: 'inscricao', titulo: i.titulo || 'Inscrições', ini: v('nc-i') || v('nc-f'), fim: v('nc-f'), nota: i.nota });
        if (v('nc-t')) datas.push({ id: t.id || 'taxa', tipo: 'taxa', titulo: t.titulo || 'Último dia para pagar a taxa', ini: v('nc-t'), nota: v('nc-tv') }); if (v('nc-p')) datas.push({ id: pr.id || 'prova', tipo: 'prova', titulo: pr.titulo || 'Prova', ini: v('nc-p'), nota: v('nc-pn') });
        for (const l of $$('[data-od]', cx)) { const [a, b, f] = $$('input[id^="od-"]', l).map(x => x.value.trim()); if (!a && !b) continue; if (!b) { avisar(`Falta o dia de "${a}".`); return; } if (f && f < b) { avisar(`Em "${a || 'Data'}", o fim vem antes do começo.`); return; } const ant = outras.find(o => o.id === l.dataset.od); datas.push({ id: l.dataset.od, tipo: ant ? ant.tipo : 'aviso', titulo: a, ini: b, fim: f, nota: ant && ant.nota }); }
        const o = { ...(c || {}), sigla: v('nc-sigla'), cargo: v('nc-cargo'), banca: v('nc-banca'), site: v('nc-site'), datas, dataProva: '', ...(radar ? {} : { total: v('nc-total'), minimo: v('nc-min'), certoErrado: $('#nc-ce', el).checked, notas: v('nc-notas') }) };
        if (c) Object.assign(c, limparConcurso(o)); else criarConcurso(o, radar);
        fecharJanela(); salvar(); if (!c) irPara(radar ? 'radar' : 'edital'); avisar(c ? 'Concurso salvo.' : radar ? 'Concurso no radar.' : 'Concurso cadastrado. Agora, o conteúdo do edital.'); }); } });
}
function importarConcurso() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.addEventListener('change', async () => { const f = i.files[0]; if (!f) return; if (f.size > 3e6) { avisar('Este arquivo é grande demais para ser um concurso.'); return; } trazerConcurso(await f.text()); }); i.click();
}
function trazerConcurso(texto) {
  const o = lerArquivoConcurso(texto); if (!o) { avisar('Este arquivo não é de um concurso do Estudo Fácil.'); return; } if (!perfil()) { janelaPerfil(); return; }
  const ja = o.base && concursosComEdital().find(c => c.base === o.base && !c.conteudo.length); // veio pronto na 2.1.0: recebe o conteúdo e guarda o progresso
  if (ja) { const feitas = ja.feitas; Object.assign(ja, limparConcurso(o), { feitas }); delete ja.formacao; perfil().conc = ja.id; } else criarConcurso(o);
  fecharJanela(); salvar(); irPara('edital'); avisar(`${o.sigla}: concurso adicionado.`);
}
function baixarConcurso(c) { const u = URL.createObjectURL(new Blob([JSON.stringify(arquivoConcurso(c))], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `concurso-${norm(nomeConc(c)).replace(/[^a-z0-9]+/g, '-').slice(0, 60)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); avisar('Arquivo baixado. Vai só o concurso, sem o seu progresso.'); }
let colado = [];
function janelaColar() {
  const c = concurso(); if (!c) { janelaConcurso(); return; } colado = [];
  abrirJanela({ titulo: 'Colar o conteúdo', contexto: nomeConc(c), alto: true, largo: true, corpo: `<form id="f-colar" class="form" autocomplete="off"><div class="kf-campo"><label class="kf-rotulo" for="nc-texto">Conteúdo programático</label><textarea id="nc-texto" class="kf-entrada" rows="10" placeholder="LÍNGUA PORTUGUESA: 1 Compreensão de textos. 2 Ortografia oficial…"></textarea></div><div id="nc-previa" aria-live="polite"></div></form>`,
    pe: `<button type="submit" form="f-colar" class="kf-btn kf-pri">Adicionar ao edital</button>`,
    aoMontar: el => { let t; const tx = $('#nc-texto', el), pr = $('#nc-previa', el), quantos = d => soma(d.blocos, b => b.itens.length || 1);
      const ver = () => { colado = LeitorEdital.ler(tx.value.slice(0, 400000)); pr.innerHTML = colado.length ? `<div class="bl previa"><h3 class="bl-t">${plural(colado.length, 'disciplina', 'disciplinas')} e ${plural(soma(colado, quantos), 'assunto', 'assuntos')}</h3><ul>${colado.map(d => `<li><span>${esc(d.nome)}</span><b>${quantos(d)}</b></li>`).join('')}</ul><p class="apoio">Faltou alguma? No texto, deixe o nome da disciplina em maiúsculas e com dois-pontos. Depois de adicionar, dá para editar cada uma.</p></div>` : ''; };
      tx.addEventListener('input', () => { clearTimeout(t); t = setTimeout(ver, 250); });
      $('#f-colar', el).addEventListener('submit', e => { e.preventDefault(); clearTimeout(t); ver(); if (!colado.length) { KitFacil.apontar(tx); avisar('Cole o conteúdo programático do edital.'); return; }
        juntarEdital(c, colado); fecharJanela(); salvar(); irPara('edital'); avisar(`${plural(colado.length, 'disciplina adicionada', 'disciplinas adicionadas')}.`); }); } });
}
function janelaDisciplina(id = '') {
  const c = concurso(); if (!c) return; const d = id ? disciplina(c, id) : null, grupos = [...new Set(conteudo(c).map(x => x.grupo).filter(Boolean))];
  abrirJanela({ titulo: d ? 'Editar disciplina' : 'Nova disciplina', contexto: nomeConc(c), alto: true, largo: true, corpo: `<form id="f-disc" class="form" autocomplete="off"><div class="par">${campo('di-nome', 'Disciplina', d && d.nome, 'Ex.: Psicologia social', 'maxlength="400"')}${campo('di-grupo', 'Parte da prova', d ? d.grupo : grupos.at(-1), 'Ex.: Específicos', 'maxlength="60"')}</div>
      <div class="kf-campo"><label class="kf-rotulo" for="di-tx">Assuntos, um por linha</label><textarea id="di-tx" class="kf-entrada" rows="12" maxlength="200000" aria-describedby="di-aj" placeholder="1 Teorias da personalidade&#10;2 Avaliação psicológica&#10;2.1 Testes&#10;2.2 Entrevista">${esc(d ? textoDaDisciplina(d) : '')}</textarea><p class="kf-ajuda" id="di-aj">Com números como 2, 2.1 e 2.2, a linha 2 vira o título e as outras, os assuntos dele.${d ? ' O que você já marcou continua marcado.' : ''}</p></div></form>`,
    pe: `${d ? `<button type="button" class="kf-btn kf-perigo-sec" data-act="excluir-disc" data-d="${esc(id)}">Excluir disciplina</button>` : ''}<button type="submit" form="f-disc" class="kf-btn kf-pri">Salvar disciplina</button>`,
    aoMontar: el => $('#f-disc', el).addEventListener('submit', e => { e.preventDefault(); const n = $('#di-nome', el), t = $('#di-tx', el); for (const f of [n, t]) if (!f.value.trim()) { KitFacil.apontar(f); return; }
      const antes = { conteudo: c.conteudo, prog: DB.prog }; edAbrir = gravarDisciplina(c, { nome: n.value, grupo: $('#di-grupo', el).value, texto: t.value, antiga: d }); fecharJanela(); salvar(); irPara('edital');
      avisar('Disciplina salva.', d ? { label: 'Desfazer', run: () => { c.conteudo = antes.conteudo; DB.prog = antes.prog; salvar(); } } : undefined); }) });
}

/* ---------- Foco ---------- */
let focoSel = { d: '', a: '', alvo: LS.get('focoAlvo', 25) };
const opDisc = (c, sel) => `<option value="" hidden>Escolha a disciplina</option>${conteudo(c).map(d => op(d.id, d.nome, sel)).join('')}`;
const opAss = (c, d, sel) => { const x = disciplina(c, d); return `<option value="">Disciplina inteira</option>${x ? x.itens.map(a => op(a.id, `${a.n} ${nomeAssunto(a)}`, sel)).join('') : ''}`; };
const relogio = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600); return `${h ? h + ':' : ''}${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const focoMostra = f => f.alvo ? relogio(f.alvo * 6e4 - focoPassou(f)) : relogio(Math.floor(focoPassou(f) / 1000) * 1000);
const focoAnel = f => f.alvo ? focoPassou(f) / (f.alvo * 6e4) * 100 : focoPassou(f) % 36e5 / 36e3;
const viewFoco = {
  html() {
    const c = concurso(); if (!c) return cab('Foco', 'Um assunto de cada vez.') + semConcurso();
    const f = foco();
    if (!f) {
      if (!disciplina(c, focoSel.d)) { const px = proximoAssunto(c); Object.assign(focoSel, px ? { d: px.d.id, a: px.a.id } : { d: '', a: '' }); }
      return `${cab('Foco', 'Um assunto de cada vez.')}${seletorConc()}<section class="bl foco-op"><div class="kf-campo"><label class="kf-rotulo" for="fo-d">Disciplina</label><select id="fo-d">${opDisc(c, focoSel.d)}</select></div><div class="kf-campo"><label class="kf-rotulo" for="fo-a">Assunto</label><select id="fo-a">${opAss(c, focoSel.d, focoSel.a)}</select></div>
        <div class="kf-campo"><span class="kf-rotulo">Tempo</span>${seg([[25, '25 min'], [50, '50 min'], [0, 'Livre']], focoSel.alvo, 'foco-alvo', 'Tempo de foco')}</div>
        <button type="button" class="kf-btn kf-comecar grande-b" data-act="foco-iniciar">${I.play}Iniciar foco</button></section>
        <button type="button" class="kf-btn kf-sec" data-act="questoes">Anotar tempo ou questões sem o relógio</button>`;
    }
    const cc = DB.concursos.find(x => x.id === f.c), d = disciplina(cc, f.d), a = f.a && assunto(cc, f.a), fim = focoAcabou(f);
    return `<header class="kf-cab"><div class="kf-cab-tx"><h1 class="kf-titulo">${fim ? 'Foco concluído' : f.ini ? 'Em foco' : 'Pausado'}</h1></div></header><section class="bl palco"><p class="palco-d">${esc(d ? d.nome : '')}</p>${a ? `<p class="palco-a">${esc(nomeAssunto(a))}</p>` : ''}
      <span class="anel" id="fo-anel" style="--tam:min(68vw,280px)"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="fundo" cx="60" cy="60" r="50"/><circle class="a1" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${focoAnel(f).toFixed(2)} 100"/></svg><span class="anel-c"><b id="fo-t" role="timer">${focoMostra(f)}</b></span></span>
      <div class="acoes centro">${fim ? '' : `<button type="button" class="kf-btn kf-sec" data-act="foco-pausa">${f.ini ? I.pausa + 'Pausar' : I.play + 'Continuar'}</button>`}<button type="button" class="kf-btn kf-comecar" data-act="foco-fim">${I.check}Concluir</button></div>${fim ? '' : '<button type="button" class="kf-btn kf-link" data-act="foco-descartar">Descartar</button>'}</section>`;
  },
  ligar(v) { ligarSeletor(v); $('#fo-d', v)?.addEventListener('change', e => { focoSel.d = e.target.value; focoSel.a = ''; $('#fo-a', v).innerHTML = opAss(concurso(), focoSel.d, ''); $('#fo-a', v).dispatchEvent(new Event('change')); }); $('#fo-a', v)?.addEventListener('change', e => { focoSel.a = e.target.value; }); },
};
let telaAcesa = null;
async function manterAcesa(on) { try { if (on && navigator.wakeLock && !telaAcesa) { telaAcesa = await navigator.wakeLock.request('screen'); telaAcesa.addEventListener('release', () => { telaAcesa = null; }); } else if (!on && telaAcesa) await telaAcesa.release(); } catch {} }
function focoIniciar(d, a) { const c = concurso(); if (!c || !d) { avisar('Escolha a disciplina.'); return; } som(true); LS.set('foco', { p: c.p, c: c.id, d, a: a || '', alvo: +focoSel.alvo, ini: Date.now(), acum: 0 }); if (a && !estado(c, a)) { marcarAssunto(c, a, 1); salvar({ quieto: true }); } manterAcesa(true); irPara('foco'); render(); }
let audio = null;
// o som precisa ser liberado por um toque: prepara ao iniciar e toca no fim
function som(so) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); if (so) return; [0, .28, .56].forEach((t, i) => { const o = audio.createOscillator(), g = audio.createGain(), q = audio.currentTime + t; o.frequency.value = [660, 784, 988][i]; g.gain.setValueAtTime(.0001, q); g.gain.exponentialRampToValueAtTime(.18, q + .02); g.gain.exponentialRampToValueAtTime(.0001, q + .26); o.connect(g).connect(audio.destination); o.start(q); o.stop(q + .3); }); } catch {} }
setInterval(() => {
  const f = foco(); if (!f || !f.ini) return;
  if (focoAcabou(f)) { LS.set('foco', { ...f, ini: 0, acum: f.alvo * 6e4 }); som(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {} manterAcesa(false); if (tab !== 'foco') avisar('Foco concluído.', { label: 'Anotar', run: () => irPara('foco') }); render(); return; }
  const t = $('#fo-t'); if (t) { t.textContent = focoMostra(f); $('#fo-anel .a1').setAttribute('stroke-dasharray', `${focoAnel(f).toFixed(2)} 100`); }
}, 1000);
document.addEventListener('visibilitychange', () => { const f = foco(); if (document.visibilityState === 'visible' && f && f.ini) manterAcesa(true); });

/* registrar: no fim do foco (vem com o tempo) ou à mão */
const inteiro = (el, max) => clamp(parseInt(el.value, 10) || 0, 0, max);
function janelaRegistro({ min = 0, d = '', a = '', doFoco = false } = {}) {
  const f = doFoco && foco(), c = f ? DB.concursos.find(x => x.id === f.c) : concurso(); if (!c) return;
  if (!d) d = a ? a.split(':')[0] : (proximoAssunto(c) || { d: conteudo(c)[0] }).d.id;
  abrirJanela({ titulo: doFoco ? 'Como foi?' : 'Anotar estudo', corpo: `<form id="f-reg" class="form" autocomplete="off">${doFoco ? '' : `<div class="kf-campo"><label class="kf-rotulo" for="rg-d">Disciplina</label><select id="rg-d">${opDisc(c, d)}</select></div><div class="kf-campo"><label class="kf-rotulo" for="rg-a">Assunto</label><select id="rg-a">${opAss(c, d, a)}</select></div>`}
      <div class="tres"><div class="kf-campo"><label class="kf-rotulo" for="rg-min">Minutos</label><input id="rg-min" class="kf-entrada" inputmode="numeric" maxlength="4" placeholder="0" value="${min || ''}"></div><div class="kf-campo"><label class="kf-rotulo" for="rg-q">Questões</label><input id="rg-q" class="kf-entrada" inputmode="numeric" maxlength="4" placeholder="0"></div><div class="kf-campo"><label class="kf-rotulo" for="rg-ac">Acertos</label><input id="rg-ac" class="kf-entrada" inputmode="numeric" maxlength="4" placeholder="0"></div></div>
      ${a && doFoco && estado(c, a) !== 2 ? `<label class="kf-check"><input type="checkbox" id="rg-ok"><span>Terminei este assunto. Marcar como estudado.</span></label>` : ''}</form>`,
    pe: `<button type="submit" form="f-reg" class="kf-btn kf-pri">Salvar estudo</button>`,
    aoMontar: el => { $('#rg-d', el)?.addEventListener('change', e => { d = e.target.value; a = ''; $('#rg-a', el).innerHTML = opAss(c, d, ''); $('#rg-a', el).dispatchEvent(new Event('change')); }); $('#rg-a', el)?.addEventListener('change', e => { a = e.target.value; });
      $('#f-reg', el).addEventListener('submit', e => { e.preventDefault(); const m = inteiro($('#rg-min', el), 900), q = inteiro($('#rg-q', el), 2000), ac = inteiro($('#rg-ac', el), 2000);
        if (!m && !q) { KitFacil.apontar($('#rg-min', el)); avisar('Anote os minutos ou as questões.'); return; } if (ac > q) { KitFacil.apontar($('#rg-ac', el)); avisar('Os acertos passam do número de questões.'); return; }
        registrarSessao({ c, d, a, min: m, q, ac }); if ($('#rg-ok', el)?.checked) marcarAssunto(c, a, 2);
        if (doFoco) { LS.del('foco'); manterAcesa(false); focoSel.d = focoSel.a = ''; } fecharJanela(); salvar(); if (doFoco) irPara('painel');
        avisar(q > ac ? `Estudo salvo. ${plural(q - ac, 'erro', 'erros')} para o caderno?` : 'Estudo salvo.', q > ac ? { label: 'Anotar erro', run: () => janelaErro({ d, a }) } : undefined); }); } });
}

/* ---------- Erros ---------- */
let erAba = 'hoje', erFiltro = '', erAberto = '';
const motivo = id => (MOTIVOS.find(m => m[0] === id) || ['', ''])[1];
const viewErros = {
  html() {
    const c = concurso(); if (!c) return cab('Erros', 'O caderno que diz o que rever hoje.') + semConcurso();
    const T = errosDe(c), H = errosDeHoje(c), topo = `${cab('Erros', 'O caderno que diz o que rever hoje.', `<button type="button" class="kf-btn kf-pri" data-act="novo-erro">${I.mais}Anotar erro</button>`)}${seletorConc()}`;
    if (!T.length) return topo + KitFacil.ui.vazio({ titulo: 'Nenhum erro anotado', texto: 'Errou uma questão? Anote o que ela dizia e o que é certo. Ela volta em 1, 3, 7, 15 e 30 dias.', icone: I.erros });
    const ab = KitFacil.ui.abas({ itens: [['hoje', 'Para hoje', H.length], ['todos', 'Todos', T.length], ['diag', 'Diagnóstico']], atual: erAba, rotulo: 'Caderno de erros', dado: 'eraba' });
    if (erAba === 'hoje') return `${topo}${ab}<div class="er-l">${H.map(e => cartaoErro(c, e, true)).join('') || KitFacil.ui.vazio({ titulo: 'Nada para rever hoje', texto: 'Os erros voltam nas datas marcadas.', icone: I.check })}</div>`;
    if (erAba === 'todos') { const ds = conteudo(c).filter(d => T.some(e => e.d === d.id)), L = T.filter(e => !erFiltro || e.d === erFiltro); return `${topo}${ab}<div class="kf-campo"><label class="kf-rotulo" for="er-f">Disciplina</label><select id="er-f"><option value="">Todas</option>${ds.map(d => op(d.id, d.nome, erFiltro)).join('')}</select></div><div class="er-l">${L.map(e => cartaoErro(c, e)).join('')}</div>`; }
    const dom = T.filter(dominado).length, porD = conteudo(c).map(d => [d.nome, T.filter(e => e.d === d.id).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), porM = MOTIVOS.map(([k, n]) => [n, T.filter(e => e.motivo === k).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    return `${topo}${ab}<dl class="nums tres-n">${linhaNum(T.length, 'Anotados')}${linhaNum(T.length - dom, 'Em revisão')}${linhaNum(dom, 'Dominados')}</dl><div class="grade2"><section class="bl"><h2 class="bl-t">Por disciplina</h2>${barrasH(porD, x => x)}</section><section class="bl"><h2 class="bl-t">Por motivo</h2>${barrasH(porM, x => x)}</section></div>`;
  },
  ligar(v) { ligarSeletor(v); $$('[data-eraba]', v).forEach(b => b.addEventListener('click', () => { erAba = b.dataset.eraba; render(); $(`[data-eraba="${erAba}"]`)?.focus({ preventScroll: true }); })); $('#er-f', v)?.addEventListener('change', e => { erFiltro = e.target.value; render(); }); },
};
function cartaoErro(c, e, rever) {
  const d = disciplina(c, e.d), a = e.a && assunto(c, e.a), ab = !rever || erAberto === e.id;
  return `<article class="bl erro"><p class="mini">${esc(d ? nomeCurto(d) : '')}${e.motivo ? ' · ' + motivo(e.motivo) : ''}</p>${a ? `<p class="apoio">${esc(nomeAssunto(a))}</p>` : ''}<p class="er-q">${esc(e.texto)}</p>${ab ? `<div class="er-c"><span class="mini">O certo</span><p>${esc(e.certo)}</p></div>` : ''}
    ${rever ? (ab ? `<div class="acoes"><button type="button" class="kf-btn kf-sec" data-act="er-nao" data-id="${esc(e.id)}">Ainda não</button><button type="button" class="kf-btn kf-pri" data-act="er-sim" data-id="${esc(e.id)}">Acertei agora</button></div>` : `<button type="button" class="kf-btn kf-sec" data-act="er-ver" data-id="${esc(e.id)}">Ver o certo</button>`) : `<div class="bl-cab"><span class="apoio">${dominado(e) ? 'Dominado' : `Volta ${e.due <= hojeISO() ? 'hoje' : emDias(entreDias(hojeISO(), e.due))}`}</span><button type="button" class="kf-btn kf-sec kf-p" data-act="er-editar" data-id="${esc(e.id)}">Editar</button></div>`}</article>`;
}
function janelaErro({ d = '', a = '', e = null } = {}) {
  const c = e ? DB.concursos.find(x => x.id === e.c) : concurso(); if (!c) return; if (e) { d = e.d; a = e.a; } if (a && !d) d = a.split(':')[0]; let mot = e ? e.motivo : '';
  abrirJanela({ titulo: e ? 'Editar erro' : 'Anotar erro', alto: true, corpo: `<form id="f-erro" class="form" autocomplete="off"><div class="kf-campo"><label class="kf-rotulo" for="er-d">Disciplina</label><select id="er-d">${opDisc(c, d)}</select></div><div class="kf-campo"><label class="kf-rotulo" for="er-a">Assunto</label><select id="er-a">${opAss(c, d, a)}</select></div>
      <div class="kf-campo"><label class="kf-rotulo" for="er-t">O que a questão dizia</label><textarea id="er-t" class="kf-entrada" rows="3" maxlength="3000" placeholder="A afirmação ou a pergunta que você errou">${esc(e ? e.texto : '')}</textarea></div><div class="kf-campo"><label class="kf-rotulo" for="er-c">O certo</label><textarea id="er-c" class="kf-entrada" rows="3" maxlength="3000" placeholder="A resposta certa e o porquê, com as suas palavras">${esc(e ? e.certo : '')}</textarea></div>${escolhas('Por que errei', 'er-m', MOTIVOS, mot)}</form>`,
    pe: `${e ? `<button type="button" class="kf-btn kf-perigo-sec" data-act="er-excluir" data-id="${esc(e.id)}">Excluir erro</button>` : ''}<button type="submit" form="f-erro" class="kf-btn kf-pri">Salvar erro</button>`,
    aoMontar: el => { ligarEscolhas(el, 'er-m', v => mot = v); $('#er-d', el).addEventListener('change', x => { d = x.target.value; a = ''; $('#er-a', el).innerHTML = opAss(c, d, ''); $('#er-a', el).dispatchEvent(new Event('change')); }); $('#er-a', el).addEventListener('change', x => { a = x.target.value; });
      $('#f-erro', el).addEventListener('submit', x => { x.preventDefault(); const t = $('#er-t', el), k = $('#er-c', el); if (!d) { avisar('Escolha a disciplina.'); return; } for (const f of [t, k]) if (!f.value.trim()) { KitFacil.apontar(f); return; }
        const n = { d, a, texto: t.value.trim(), certo: k.value.trim(), motivo: mot }; if (e) Object.assign(e, n); else DB.erros.push({ id: novoId(), p: c.p, c: c.id, ...n, em: Date.now(), cx: 0, due: maisDias(hojeISO(), REV_ERRO[0]), vezes: 0 });
        fecharJanela(); salvar(); avisar(e ? 'Erro salvo.' : 'Anotado. Volta amanhã para você rever.'); }); } });
}

/* ---------- Desempenho ---------- */
let dsPer = 7;
const barrasH = (L, fmt) => { const m = Math.max(1, ...L.map(x => x[1])); return `<ul class="bh">${L.map(([n, v]) => `<li><span class="prog-l"><span>${esc(n)}</span><b>${fmt(v)}</b></span><span class="barra lisa" aria-hidden="true"><i style="width:${v / m * 100}%"></i></span></li>`).join('')}</ul>`; };
function colunas(S) {
  const h = hojeISO(), L = [];
  if (dsPer === 7) for (let i = 6; i >= 0; i--) { const d = maisDias(h, -i); L.push([i ? SEMANA[deISO(d).getDay()] : 'hoje', soma(entre(S, d, d), s => s.min)]); }
  else for (let i = dsPer === 28 ? 3 : 11; i >= 0; i--) { const b = maisDias(h, -7 * i), a = maisDias(b, -6), x = deISO(a); L.push([`${x.getDate()}/${x.getMonth() + 1}`, soma(entre(S, a, b), s => s.min)]); }
  const m = Math.max(1, ...L.map(x => x[1]));
  return `<ol class="cols n${L.length}">${L.map(([n, v]) => `<li title="${esc(n)}: ${fmtMin(v)}"><span class="col-v">${v ? (L.length > 8 ? (v / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : fmtMin(v)) : ''}</span><span class="col-b" aria-hidden="true"><i style="height:${v / m * 100}%"></i></span><span class="col-n">${n}</span>${v ? '' : '<span class="kf-so-leitor">sem estudo</span>'}</li>`).join('')}</ol>`;
}
const viewDesempenho = {
  html() {
    const c = concurso(); if (!c) return cab('Desempenho', 'O que você já fez, em números.') + semConcurso();
    const dias = dsPer, S = entre(sessoesDe(c), maisDias(hojeISO(), 1 - dias), hojeISO()), t = totais(S), D = conteudo(c);
    const topo = `${cab('Desempenho', 'O que você já fez, em números.')}${seletorConc()}${seg([[7, '7 dias'], [28, '4 semanas'], [84, '12 semanas']], dsPer, 'ds-per', 'Período')}`;
    if (!S.length) return topo + KitFacil.ui.vazio({ titulo: 'Nenhum estudo neste período', texto: 'Cada foco concluído aparece aqui.', icone: I.graf, acao: '<button type="button" class="kf-btn kf-comecar" data-kf-ir="foco">Iniciar foco</button>' });
    const tempo = D.map(d => [d.nome, soma(S.filter(s => s.d === d.id), s => s.min)]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
    const ac = D.map(d => ({ n: d.nome, t: totais(S.filter(s => s.d === d.id)) })).filter(x => x.t.q).sort((x, y) => x.t.pct - y.t.pct);
    const liq = t.ac - (t.q - t.ac);
    return `${topo}<dl class="nums">${linhaNum(fmtMin(t.min), 'Tempo de estudo')}${linhaNum(plural(t.dias, 'dia', 'dias'), 'Dias com estudo')}${linhaNum(t.q.toLocaleString('pt-BR'), 'Questões')}${linhaNum(t.pct + '%', 'Acertos', `${t.ac} de ${t.q}`)}</dl>
      <section class="bl"><h2 class="bl-t">${dsPer === 7 ? 'Tempo por dia' : 'Tempo por semana'}</h2>${dsPer === 84 ? '<p class="apoio">Em horas. A data é o começo de cada semana.</p>' : dsPer === 28 ? '<p class="apoio">A data é o começo de cada semana.</p>' : ''}${colunas(S)}</section>
      ${c.certoErrado && t.q ? `<section class="bl"><h2 class="bl-t">Na conta da banca</h2><p>Cada erro desconta um acerto: <b>${liq} de ${t.q} pontos</b>, ou ${pct(liq, t.q)}%.${c.minimo && c.total ? ` O mínimo do edital é ${c.minimo} de ${c.total} pontos, ou ${pct(c.minimo, c.total)}%.` : ''}</p></section>` : ''}
      <div class="grade2">${tempo.length ? `<section class="bl"><h2 class="bl-t">Tempo por disciplina</h2>${barrasH(tempo, fmtMin)}</section>` : ''}${ac.length ? `<section class="bl"><h2 class="bl-t">Acertos por disciplina</h2><ul class="bh">${ac.map(x => `<li><span class="prog-l"><span>${esc(x.n)}</span><b>${x.t.pct}% <small>${x.t.ac} de ${x.t.q}</small></b></span><span class="barra lisa" aria-hidden="true"><i style="width:${x.t.pct}%"></i></span></li>`).join('')}</ul></section>` : ''}</div>`;
  }, ligar: ligarSeletor,
};

/* ---------- Radar ---------- */
function desenhoRadar(L) { // o centro é hoje; quanto mais longe a próxima data, mais longe do centro
  const R = n => n <= 30 ? 12 + n / 30 * 28 : n <= 90 ? 40 + (n - 30) / 60 * 28 : 68 + Math.min(1, (n - 90) / 150) * 24;
  const pts = L.map((c, i) => { const p = proximasDatas([c]).filter(d => !d.feita)[0], n = p ? Math.max(0, entreDias(hojeISO(), p.ini < hojeISO() ? p.ate : p.ini)) : 240, a = -Math.PI / 3 + i * 2.399; return { c, a, x: 100 + R(n) * Math.cos(a), y: 100 + R(n) * Math.sin(a), s: situacao(c)[0] }; });
  // os nomes dos círculos (30 e 90 dias) ficam na direção mais longe dos concursos, para não cobrir ninguém
  const longe = g => Math.min(9, ...pts.map(p => Math.acos(clamp(Math.cos(p.a - g), -1, 1)))), livre = Array.from({ length: 16 }, (_, i) => Math.PI / 2 + i * Math.PI / 8).reduce((m, g) => longe(g) > longe(m) + .01 ? g : m);
  return `<svg class="radar" viewBox="0 0 200 200" role="img" aria-label="Radar: ${esc(L.map(c => { const p = proximasDatas([c])[0]; return `${c.sigla}, ${p ? `${p.titulo} ${quandoData(p)}` : 'sem data'}`; }).join('; '))}"><circle class="rd-f" cx="100" cy="100" r="97"/>${[40, 68, 92].map(r => `<circle class="rd-a" cx="100" cy="100" r="${r}"/>`).join('')}<g class="rd-v"><path d="M100 100 100 8A92 92 0 0 1 146 20.300z"/></g>${[[40, '30 dias'], [68, '90 dias']].map(([r, t]) => `<text class="rd-t" x="${(100 + r * Math.cos(livre)).toFixed(1)}" y="${(102.5 + r * Math.sin(livre)).toFixed(1)}">${t}</text>`).join('')}<circle class="rd-c" cx="100" cy="100" r="3"/>${pts.map(p => `<g><circle class="rd-p ${p.s}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5"/><text class="rd-n" x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}">${esc(p.c.sigla.slice(0, 14))}</text></g>`).join('')}</svg>`;
}
const viewRadar = {
  html() {
    if (!perfil()) return cab('Radar', 'As datas dos concursos.') + semPerfil();
    const L = meus('concursos'), topo = cab('Radar', 'As datas dos concursos que você acompanha.', `<button type="button" class="kf-btn kf-pri" data-act="novo-radar">${I.mais}Acompanhar concurso</button>`);
    if (!L.length) return topo + KitFacil.ui.vazio({ titulo: 'Nenhum concurso no radar', texto: 'Adicione o seu concurso ou só as datas de um que você quer acompanhar.', icone: I.radar, acao: '<button type="button" class="kf-btn kf-comecar" data-act="novo-conc">Adicionar concurso</button>' });
    const D = proximasDatas(L);
    return `${topo}<div class="grade2 rd-g"><div class="lado"><section class="bl rd-bl">${desenhoRadar(L)}<p class="apoio">No centro, hoje. Perto do centro, o que vem antes.</p></section><section class="bl"><h2 class="bl-t">Concursos no radar</h2><ul class="lista">${L.map(c => { const s = situacao(c); return `<li><button type="button" class="lin" data-act="editar-conc" data-id="${esc(c.id)}"><i class="pt ${s[0]}"></i><span class="lin-tx"><b>${esc(nomeConc(c))}</b><small>${s[1]}${c.radar ? ' · só as datas' : ''}</small></span>${I.seta}</button></li>`; }).join('')}</ul></section></div>
      <section class="bl"><h2 class="bl-t">Próximas datas</h2>${D.length ? `<ul class="datas">${D.map(d => `<li class="${d.feita ? 'feita' : ''}"><span class="dt-q"><b>${deISO(d.ini).getDate()}</b>${MESES[deISO(d.ini).getMonth()]}</span><span class="lin-tx"><b>${esc(d.c.sigla)}: ${esc(d.titulo)}</b><small>${fmtPeriodo(d)} · ${quandoData(d)}${d.nota ? '<br>' + esc(d.nota) : ''}</small></span>${PEDE_ACAO.has(d.tipo) ? `<button type="button" class="kf-btn kf-sec kf-p" data-act="data-feita" data-c="${esc(d.c.id)}" data-id="${esc(d.id)}" aria-pressed="${d.feita}" aria-label="${d.tipo === 'taxa' ? 'Paguei a taxa' : 'Fiz a inscrição'}: ${esc(d.c.sigla)}">${d.feita ? I.check + 'Feito' : d.tipo === 'taxa' ? 'Paguei' : 'Fiz'}</button>` : ''}</li>`).join('')}</ul>` : '<p class="apoio">Nenhuma data pela frente.</p>'}</section></div>
      <p class="apoio">O app não procura editais sozinho. As datas são as que você anotou: confira sempre no site da banca.</p>`;
  },
};
const viewMais = { html: () => `${cab('Mais', 'Desempenho, radar e ajustes.')}${KitFacil.nav.mais({ linhas: [
  { id: 'desempenho', titulo: 'Desempenho', texto: 'Tempo, questões e acertos', icone: I.graf }, { id: 'radar', titulo: 'Radar', texto: 'Inscrições, taxas e provas', icone: I.radar }] })}` };
