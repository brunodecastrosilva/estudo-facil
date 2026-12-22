/* Estudo Fácil · motor do app: perfis, concursos, edital, revisões, sessões, erros, datas e sincronização.
   As telas ficam em telas.js; a moldura, os Ajustes e a abertura, em casca.js; a biblioteca de editais, em editais.js;
   o leitor de edital colado, em leitor.js. */
"use strict";
const VERSAO = '2.1.0';
const KEY = 'estudofacil.';

/* ---------- utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => { const b = crypto.getRandomValues(new Uint8Array(8)); return [...b].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 14); };
const plural = (n, s, p) => `${n.toLocaleString('pt-BR')} ${n === 1 ? s : p}`;
const norm = s => String(s || '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const soma = (L, f) => L.reduce((a, x) => a + (f(x) || 0), 0);
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const DIA = 864e5;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deISO = s => { const [a, m, d] = String(s).split('-').map(Number); return new Date(a, (m || 1) - 1, d || 1); };
const ehISO = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
// nos testes, ?hoje=AAAA-MM-DD fixa o dia (só em endereço local)
const HOJE_FIXO = (() => { const m = /[?&]hoje=(\d{4}-\d{2}-\d{2})/.exec(location.search); return m && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? m[1] : null; })();
const hojeISO = () => HOJE_FIXO || iso(new Date());
const maisDias = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d); };
const entreDias = (a, b) => Math.round((deISO(b) - deISO(a)) / DIA);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEMANA_L = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const fmtData = s => { const d = deISO(s); return `${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== deISO(hojeISO()).getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
const fmtPeriodo = d => d.fim && d.fim !== d.ini ? `${fmtData(d.ini)} a ${fmtData(d.fim)}` : fmtData(d.ini);
const fmtMin = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h}h${String(r).padStart(2, '0')}` : `${h}h`) : `${r} min`; };
const emDias = n => n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`;

/* ---------- armazenamento ---------- */
const LS = {
  get(k, def) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch {} },
};
// o app antigo (até a 1.20.5) foi excluído em 22/12/2026: os dados dele saem do aparelho
for (const k of ['db', 'db_v3', 'db_antigo', 'lendo']) LS.del(k);

/* ---------- modelo ----------
   Um objeto só (estudofacil.dados, formato 5). Cada lista tem registros com id, e a sincronização junta registro a
   registro. Tudo, menos o perfil, traz `p`: de quem é.
   perfis     { id, nome, cor, meta (minutos por dia), conc (concurso aberto) }
   concursos  { id, p, base (id na biblioteca) ou conteudo (edital colado), sigla, orgao, cargo, banca, dataProva,
                certoErrado, datas: [{ id, tipo, titulo, ini, fim, nota }], feitas: [ids de data resolvida], radar (só datas) }
   prog       { id: "<concurso>|<assunto>", p, c, s: 1 estudando · 2 estudado, em, rev (revisões feitas), due, nota }
   sessoes    { id, p, c, d (disciplina), a (assunto), dia, em, min, q (questões), ac (acertos) }
   erros      { id, p, c, d, a, texto, certo, motivo, em, cx (acertos seguidos na revisão), due, vezes } */
const COLLS = ['perfis', 'concursos', 'prog', 'sessoes', 'erros'];
const CORES = [['violeta', 'Violeta'], ['rosa', 'Rosa'], ['azul', 'Azul'], ['verde', 'Verde']];
const METAS = [30, 60, 120, 180, 240, 360];
const REV_ASSUNTO = [1, 7, 30];         // dias até a 1ª, a 2ª e a 3ª revisão do assunto
const REV_ERRO = [1, 3, 7, 15, 30];     // dias até a próxima vez que o erro volta; depois da última, dominado
const MOTIVOS = [['conteudo', 'Não sabia'], ['esqueci', 'Esqueci'], ['leitura', 'Li errado'], ['confundi', 'Confundi'], ['chute', 'Chutei']];

function arrumar(o) {
  if (!o || o.v !== 5) return null;
  const b = { v: 5 };
  for (const c of COLLS) b[c] = Array.isArray(o[c]) ? o[c].filter(r => r && typeof r === 'object' && r.id != null) : [];
  for (const p of b.perfis) { p.nome = String(p.nome || 'Perfil').slice(0, 40); if (!CORES.some(c => c[0] === p.cor)) p.cor = 'violeta'; p.meta = clamp(+p.meta || 120, 10, 900); }
  for (const c of b.concursos) { c.datas = (Array.isArray(c.datas) ? c.datas : []).filter(d => d && ehISO(d.ini)); c.feitas = Array.isArray(c.feitas) ? c.feitas : []; if (!ehISO(c.dataProva)) c.dataProva = ''; }
  b.sessoes = b.sessoes.filter(s => ehISO(s.dia)); for (const s of b.sessoes) { s.min = Math.max(0, +s.min || 0); s.q = Math.max(0, +s.q || 0); s.ac = clamp(+s.ac || 0, 0, s.q); }
  return b;
}
const vazio = () => arrumar({ v: 5 });
let DB = arrumar(LS.get('dados', null)) || vazio();
let VER = 0; // muda a cada alteração: os índices derivados são refeitos

/* ---------- perfil e concurso abertos ----------
   Quem está usando fica só no aparelho: cada um abre no seu celular o próprio perfil. */
const perfil = () => { const id = LS.get('perfil', ''); return DB.perfis.find(p => p.id === id) || (DB.perfis.length === 1 ? DB.perfis[0] : null); };
const meus = coll => { const p = perfil(); return p ? DB[coll].filter(r => r.p === p.id) : []; };
const concursosComEdital = () => meus('concursos').filter(c => !c.radar);
const concurso = () => { const p = perfil(); if (!p) return null; const L = concursosComEdital(); return L.find(c => c.id === p.conc) || L[0] || null; };
const base = c => c && c.base ? BIBLIOTECA.find(b => b.id === c.base) || null : null;
const nomeConc = c => c.formacao ? `${c.sigla} · ${c.formacao}` : c.cargo ? `${c.sigla} · ${c.cargo}` : c.sigla;

function criarPerfil(nome, cor, meta = 120) { const p = { id: novoId(), nome: nome.trim().slice(0, 40), cor, meta, conc: '' }; DB.perfis.push(p); return p; }
function excluirPerfil(id) { for (const c of COLLS) DB[c] = DB[c].filter(r => c === 'perfis' ? r.id !== id : r.p !== id); if (LS.get('perfil', '') === id) LS.del('perfil'); const f = LS.get('foco', null); if (f && f.p === id) LS.del('foco'); }
function adicionarDaBiblioteca(baseId) {
  const b = BIBLIOTECA.find(x => x.id === baseId), p = perfil(); if (!b || !p) return null;
  const ja = concursosComEdital().find(c => c.base === baseId); if (ja) { p.conc = ja.id; return ja; }
  const c = { id: novoId(), p: p.id, base: b.id, sigla: b.sigla, orgao: b.orgao, cargo: b.cargo, formacao: b.formacao, banca: b.banca, dataProva: b.dataProva, certoErrado: b.certoErrado, datas: [], feitas: [] };
  DB.concursos.push(c); p.conc = c.id; return c;
}
function excluirConcurso(id) { DB.concursos = DB.concursos.filter(c => c.id !== id); for (const k of ['prog', 'sessoes', 'erros']) DB[k] = DB[k].filter(r => r.c !== id); const f = LS.get('foco', null); if (f && f.c === id) LS.del('foco'); }

/* ---------- edital ---------- */
const CONT = new Map();
function conteudo(c) {
  if (!c || c.radar) return [];
  const chave = c.base || c.id, fonte = base(c) ? base(c).conteudo : c.conteudo || [];
  const g = CONT.get(chave); if (g && g.fonte === fonte) return g.L;
  const L = fonte.map(([id, nome, grupo, blocos]) => {
    const vistos = new Map(), num = n => { const k = vistos.get(n) || 0; vistos.set(n, k + 1); return `${id}:${n}${k ? '_' + k : ''}`; };
    const bl = blocos.map(([n, t, itens]) => ({ n, t, sub: itens.length > 0, itens: (itens.length ? itens : [[n, t]]).map(([nn, tt]) => ({ id: num(nn), n: nn, t: tt, bloco: itens.length && nn !== n ? t : '', d: id })) }));
    return { id, nome, grupo, blocos: bl, itens: bl.flatMap(b => b.itens) };
  });
  CONT.set(chave, { fonte, L }); return L;
}
const disciplina = (c, d) => conteudo(c).find(x => x.id === d) || null;
const assunto = (c, a) => { const d = disciplina(c, String(a).split(':')[0]); return d ? d.itens.find(x => x.id === a) || null : null; };
// "Conceito" sozinho não diz nada: fora da tela Edital, o assunto leva o nome do bloco
const nomeAssunto = a => a.bloco ? `${a.bloco.replace(/\s*\([^)]*\)$/, '')}: ${a.t}` : a.t;
const nomeCurto = d => d.nome.length > 44 ? d.nome.slice(0, 42).replace(/[\s,]+\S*$/, '') + '…' : d.nome;

let IDX = { ver: -1 };
function idx() { if (IDX.ver !== VER) IDX = { ver: VER, prog: new Map(DB.prog.map(r => [r.id, r])) }; return IDX; }
const prog = (c, a) => idx().prog.get(c.id + '|' + a) || null;
const estado = (c, a) => { const r = prog(c, a); return r ? r.s || 0 : 0; };
function progDe(c, a) { let r = prog(c, a); if (!r) { r = { id: c.id + '|' + a, p: c.p, c: c.id, s: 0, em: '', rev: 0, due: '', nota: '' }; DB.prog.push(r); VER++; } return r; }
function marcarAssunto(c, a, s) {
  const r = progDe(c, a); r.s = s;
  if (s === 2) { r.em = hojeISO(); r.rev = 0; r.due = maisDias(hojeISO(), REV_ASSUNTO[0]); } else { r.em = ''; r.rev = 0; r.due = ''; }
  if (!s && !r.nota) DB.prog = DB.prog.filter(x => x !== r);
  VER++;
}
function revisarAssunto(c, a) { const r = progDe(c, a); r.rev = (r.rev || 0) + 1; r.due = r.rev < REV_ASSUNTO.length ? maisDias(hojeISO(), REV_ASSUNTO[r.rev]) : ''; VER++; }
function contagem(c, itens) { let feitos = 0, meio = 0, rev = 0; for (const a of itens) { const r = prog(c, a.id); if (!r) continue; if (r.s === 2) { feitos++; if (r.rev) rev++; } else if (r.s === 1) meio++; } return { n: itens.length, feitos, meio, rev, pct: pct(feitos, itens.length) }; }
const cobertura = c => contagem(c, conteudo(c).flatMap(d => d.itens));
/* o próximo assunto: a disciplina que está há mais tempo sem estudo (nunca estudada vem primeiro, na ordem do edital);
   dentro dela, o que está em andamento ou o primeiro ainda não estudado */
function proximoAssunto(c) {
  if (!c) return null;
  const ult = new Map(); for (const s of DB.sessoes) if (s.c === c.id && s.d && (ult.get(s.d) || 0) < s.em) ult.set(s.d, s.em);
  for (const d of conteudo(c).map((d, i) => ({ d, i, u: ult.get(d.id) || 0 })).sort((a, b) => a.u - b.u || a.i - b.i)) {
    const a = d.d.itens.find(x => estado(c, x.id) === 1) || d.d.itens.find(x => !estado(c, x.id)); if (a) return { d: d.d, a };
  }
  return null;
}

/* ---------- revisões e erros ---------- */
const revisoesDe = c => c ? DB.prog.filter(r => r.c === c.id && r.s === 2 && r.due && r.due <= hojeISO()).map(r => ({ r, a: assunto(c, r.id.split('|')[1]) })).filter(x => x.a).sort((x, y) => x.r.due < y.r.due ? -1 : 1) : [];
const errosDe = c => c ? DB.erros.filter(e => e.c === c.id).sort((a, b) => b.em - a.em) : [];
const dominado = e => e.cx >= REV_ERRO.length;
const errosDeHoje = c => errosDe(c).filter(e => !dominado(e) && e.due <= hojeISO()).sort((a, b) => a.due < b.due ? -1 : 1);
function responderErro(e, acertou) { e.vezes = (e.vezes || 0) + 1; e.cx = acertou ? (e.cx || 0) + 1 : 0; e.due = dominado(e) ? '' : maisDias(hojeISO(), REV_ERRO[acertou ? e.cx : 0]); VER++; }

/* ---------- sessões e números ---------- */
const sessoesDe = c => c ? DB.sessoes.filter(s => s.c === c.id) : [];
const totais = L => { const min = soma(L, s => s.min), q = soma(L, s => s.q), ac = soma(L, s => s.ac); return { min, q, ac, pct: pct(ac, q), dias: new Set(L.map(s => s.dia)).size }; };
const minutosHoje = () => soma(meus('sessoes').filter(s => s.dia === hojeISO()), s => s.min);
const entre = (L, a, b) => L.filter(s => s.dia >= a && s.dia <= b);
function registrarSessao({ c, d = '', a = '', min = 0, q = 0, ac = 0 }) { const s = { id: novoId(), p: c.p, c: c.id, d, a, dia: hojeISO(), em: Date.now(), min: Math.round(min), q, ac: Math.min(ac, q) }; DB.sessoes.push(s); VER++; return s; }

/* ---------- datas: as da biblioteca acompanham o app; as da pessoa ficam no registro ---------- */
const TIPOS_DATA = { inscricao: 'Inscrições', taxa: 'Pagamento da taxa', prova: 'Prova', aviso: 'Outra data' };
const PEDE_ACAO = new Set(['inscricao', 'taxa']);
function datasDe(c) {
  const L = [...((base(c) || {}).datas || []), ...c.datas];
  if (c.dataProva && !L.some(d => d.tipo === 'prova')) L.push({ id: 'prova', tipo: 'prova', titulo: 'Prova', ini: c.dataProva });
  return L.map(d => ({ ...d, c, ate: d.fim || d.ini, feita: c.feitas.includes(d.id) })).sort((a, b) => a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : 0);
}
const dataProva = c => (datasDe(c).find(d => d.tipo === 'prova') || {}).ini || '';
const proximasDatas = L => L.flatMap(datasDe).filter(d => d.ate >= hojeISO()).sort((a, b) => { const x = a.ini < hojeISO() ? a.ate : a.ini, y = b.ini < hojeISO() ? b.ate : b.ini; return x < y ? -1 : x > y ? 1 : 0; });
function situacao(c) {
  const h = hojeISO(), D = datasDe(c), i = D.find(d => d.tipo === 'inscricao'), p = D.find(d => d.tipo === 'prova');
  if (i && i.ini <= h && i.ate >= h) return ['abertas', 'Inscrições abertas'];
  if (i && i.ini > h) return ['breve', 'Inscrições em breve'];
  if (p && p.ini >= h) return ['prova', 'Prova marcada'];
  if (p) return ['feita', 'Prova realizada'];
  return ['previsto', 'Sem data'];
}
function quandoData(d) { const h = hojeISO(); if (d.ini > h) return `${d.fim ? 'começa ' : ''}${emDias(entreDias(h, d.ini))}`; const n = entreDias(h, d.ate); return d.fim ? (n === 0 ? 'termina hoje' : n === 1 ? 'termina amanhã' : `termina em ${n} dias`) : 'hoje'; }

/* ---------- foco: o relógio continua certo com a tela apagada, porque guarda a hora em que começou ---------- */
const foco = () => { const f = LS.get('foco', null), p = perfil(); return f && p && f.p === p.id && DB.concursos.some(c => c.id === f.c) ? f : null; };
const focoPassou = f => { const t = f.acum + (f.ini ? Math.max(0, Date.now() - f.ini) : 0); return f.alvo ? Math.min(t, f.alvo * 6e4) : t; };
const focoAcabou = f => !!f.alvo && focoPassou(f) >= f.alvo * 6e4;

/* ---------- gravar ---------- */
let SY = null, pintarPendente = false;
function salvar({ quieto = false, syncMs } = {}) {
  VER++;
  const mudou = carimbarTudo();
  if (!LS.set('dados', DB)) KitFacil.avisar('O armazenamento do aparelho está cheio. Baixe uma cópia de segurança nos Ajustes.');
  if (mudou && SY && SY.ligada()) SY.agendar(syncMs);
  if (!quieto) agendarPintura();
}
function agendarPintura() { if (pintarPendente) return; pintarPendente = true; requestAnimationFrame(() => { pintarPendente = false; if (typeof render === 'function') render(); }); }
// outra aba mudou os dados
addEventListener('storage', e => { if (e.key === KEY + 'dados') { const b = arrumar(LS.get('dados', null)); if (b) { DB = b; fotografar(); VER++; agendarPintura(); } } });

/* ---------- sincronização: a mudança mais recente vence, registro a registro (Código, Art. 16) ---------- */
let FOTO = null;
function fotografar() { FOTO = {}; for (const c of COLLS) FOTO[c] = new Map(DB[c].map(r => [r.id, JSON.stringify(r)])); }
function carimbarTudo() {
  if (!SY) return false; if (!FOTO) { fotografar(); return false; }
  const E = SY.estado, t = Date.now(); let mudou = false;
  for (const c of COLLS) {
    const m = FOTO[c], vistos = new Set();
    for (const r of DB[c]) { vistos.add(r.id); const j = JSON.stringify(r); if (m.get(r.id) !== j) { m.set(r.id, j); E.st[c + ':' + r.id] = t; delete E.del[c + ':' + r.id]; mudou = true; } }
    for (const id of [...m.keys()]) if (!vistos.has(id)) { m.delete(id); delete E.st[c + ':' + id]; E.del[c + ':' + id] = t; mudou = true; }
  }
  if (mudou) SY.salvar();
  return mudou;
}
const dadosSync = () => { const o = {}; for (const c of COLLS) o[c] = DB[c]; return o; };
function juntarListas(L, R, lt, rt, del, veio) {
  const rm = new Map(R.map(x => [x.id, x])), usados = new Set(), out = [];
  for (const x of L) {
    usados.add(x.id); const r = rm.get(x.id), d = del(x.id) || 0;
    if (r) { if (d && d >= Math.max(lt(x.id), rt(r.id))) continue; if (rt(r.id) > lt(x.id)) { out.push(r); veio(r); } else out.push(x); }
    else if (!(d && d >= lt(x.id))) out.push(x);
  }
  for (const r of R) if (!usados.has(r.id) && !(del(r.id) && del(r.id) >= rt(r.id))) { out.push(r); veio(r); }
  return out;
}
const limparCarimbos = o => { for (const k of Object.keys(o)) if (!COLLS.includes(k.split(':')[0])) delete o[k]; };
function aplicarNuvem(R) {
  // nuvem gravada pelo app antigo não é trazida: o que está neste aparelho passa a valer
  R = R && R.v === 5 ? { ...arrumar(R), st: R.st, del: R.del } : { v: 5 };
  const E = SY.estado, rs = R.st || {}, st = { ...E.st }, del = { ...E.del };
  for (const k in (R.del || {})) del[k] = Math.max(del[k] || 0, R.del[k]);
  const corte = Date.now() - 400 * DIA; for (const k in del) if (del[k] < corte) delete del[k];
  limparCarimbos(st); limparCarimbos(del);
  const antes = KitFacil.canon(dadosSync()), novo = { v: 5 };
  for (const c of COLLS) novo[c] = juntarListas(DB[c], R[c] || [], id => st[c + ':' + id] || 0, id => rs[c + ':' + id] || 0, id => del[c + ':' + id] || 0, r => { const t = rs[c + ':' + r.id]; if (t) st[c + ':' + r.id] = t; });
  DB = arrumar(novo);
  for (const c of COLLS) { const vivos = new Set(DB[c].map(r => String(r.id))); for (const k of Object.keys(st)) if (k.startsWith(c + ':') && !vivos.has(k.slice(c.length + 1))) delete st[k]; }
  E.st = st; E.del = del;
  LS.set('dados', DB); fotografar(); SY.salvar(); VER++;
  return antes !== KitFacil.canon(dadosSync());
}

/* ---------- Kit Fácil ---------- */
const avisar = (m, acao) => KitFacil.avisar(m, acao);
const abrirJanela = ({ alto = false, largo = false, ...o }) => KitFacil.dialogo.abrir({ ...o, classe: [alto && 'kf-alto', largo && 'kf-largo'].filter(Boolean).join(' ') });
const fecharJanela = quieto => KitFacil.dialogo.fechar(quieto);
const confirmar = (titulo, texto, ok, aoConfirmar, desfaz = 'Não dá para desfazer.') => KitFacil.dialogo.confirmar({ titulo, texto, desfaz, ok, perigo: /^(Excluir|Remover|Apagar)/.test(ok), aoConfirmar });
KitFacil.iniciar({
  app: 'estudo-facil', nome: 'Estudo Fácil', versao: VERSAO, icone: 'icons/icon-192.png',
  resumo: 'O edital do concurso organizado por assunto, com foco, revisões, caderno de erros e radar de datas.',
  tela: () => (typeof tab !== 'undefined' ? tab : 'painel'), exemploDados: 'os perfis, os concursos e o que cada um estudou',
  abrirAjustes: secao => { if (secao || tab !== 'ajustes') abrirAjustes(); else fecharAjustes(); },
  emAjustes: () => typeof tab !== 'undefined' && tab === 'ajustes',
  novidades: [{ versao: '2.1.0', itens: ['O Estudo Fácil novo: edital por assunto, meta do dia com foco, revisões marcadas, caderno de erros e radar de datas.', 'Cada pessoa tem o seu perfil, com os seus concursos e a sua cor.'] }],
  ocupado: () => KitFacil.abertura.ativa(),
  copia: { descricao: 'Baixe um arquivo com todos os perfis deste aparelho: concursos, assuntos, sessões e erros.', baixar: () => KitFacil.copia.baixar({ v: 5, ...dadosSync() }, 5), restaurar: f => restaurarCopia(f) },
  textos: { notificacoes: 'O Estudo Fácil não envia notificações. O que há para revisar aparece no Painel.' },
  privacidade: ['Perfis, concursos, sessões e erros ficam guardados neste aparelho.', 'Quem abre o app neste aparelho vê todos os perfis dele.', 'O edital que você cola é lido aqui mesmo e não sai do aparelho.', 'Com a sincronização ligada, todos os perfis deste aparelho vão criptografados para a conta do GitHub usada nela.'],
});
KitFacil.tema.iniciar({ chave: KEY + 'pref', cores: { claro: '#F8F5FC', escuro: '#15121C' } });
SY = KitFacil.sync.criar({
  app: 'estudo-facil', nome: 'Estudo Fácil', chave: KEY + 'sync', dados: 'os perfis, os concursos e o que foi estudado',
  carimbar: () => carimbarTudo(), aplicar: R => aplicarNuvem(R), pacote: () => ({ v: 5, ...dadosSync(), st: SY.estado.st, del: SY.estado.del }),
  mesmo: (a, r) => KitFacil.canon(a) === KitFacil.canon({ v: r.v, ...Object.fromEntries(COLLS.map(c => [c, r[c]])), st: r.st, del: r.del }),
  redesenhar: () => { if (typeof render === 'function') render(); },
  ocupado: () => KitFacil.dialogo.aberto() || KitFacil.abertura.ativa() || !!(document.activeElement && document.activeElement.matches('input:not([type=checkbox]),textarea,select')),
  textoLigada: () => `Sincronização ligada. ${plural(DB.perfis.length, 'perfil', 'perfis')} neste aparelho.`,
});
fotografar();
async function restaurarCopia(arquivo) {
  const r = await KitFacil.copia.ler(arquivo), b = arrumar(r && r.dados);
  if (!b) { avisar('Este arquivo não é uma cópia do Estudo Fácil 2.1 ou mais novo.'); return; }
  confirmar('Restaurar a cópia?', 'Os dados deste aparelho são trocados pelos do arquivo.', 'Restaurar cópia', () => { DB = b; LS.del('foco'); salvar(); avisar('Cópia restaurada.'); });
}
