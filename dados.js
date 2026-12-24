/* Estudo Fácil · motor do app: perfis, concursos, edital, revisões, sessões, erros, datas e sincronização.
   As telas ficam em telas.js; a moldura, os Ajustes e a abertura, em casca.js; o leitor de edital
   colado, em leitor.js; o login com o Google e a nuvem, em conta.js. Nenhum concurso vem no código. */
"use strict";
const VERSAO = '2.2.1';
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
// 'sync' era a sincronização pelo GitHub, trocada pelo login com o Google na 2.2.0
for (const k of ['db', 'db_v3', 'db_antigo', 'lendo', 'sync']) LS.del(k);

/* ---------- modelo ----------
   Um objeto só (estudofacil.dados, formato 5). Cada lista tem registros com id, e a sincronização junta registro a
   registro. Tudo, menos o perfil, traz `p`: de quem é.
   perfis     { id, nome, cor, meta (minutos por dia), conc (concurso aberto) }
   concursos  { id, p, sigla, orgao, cargo, banca, site, certoErrado, total (questões), minimo (pontos), notas,
                datas: [{ id, tipo, titulo, ini, fim, nota }], feitas: [ids de data resolvida], radar (só datas),
                conteudo: [[id, nome, grupo, blocos]], com blocos [n, título, itens, id?] e itens [n, título, id?] }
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
  b.concursos = b.concursos.map(c => ({ ...c, ...limparConcurso(c), feitas: Array.isArray(c.feitas) ? c.feitas : [] }));
  b.sessoes = b.sessoes.filter(s => ehISO(s.dia)); for (const s of b.sessoes) { s.min = Math.max(0, +s.min || 0); s.q = Math.max(0, +s.q || 0); s.ac = clamp(+s.ac || 0, 0, s.q); }
  return b;
}
/* tudo o que descreve um concurso passa por aqui, venha do aparelho, da nuvem ou de um arquivo: tipo e tamanho certos */
const txt = (v, n) => String(v ?? '').trim().slice(0, n);
const ehLink = v => /^https:\/\/[^\s"'<>]{4,300}$/i.test(v || '') ? v : '';
function limparConteudo(L) {
  return (Array.isArray(L) ? L : []).slice(0, 200).filter(d => Array.isArray(d) && d[0] && Array.isArray(d[3])).map(([id, nome, grupo, blocos]) => [txt(id, 40).replace(/[:|]/g, '-'), txt(nome, 400) || 'Disciplina', txt(grupo, 60),
    blocos.slice(0, 1000).filter(Array.isArray).map(([n, t, itens, i]) => { const L = (Array.isArray(itens) ? itens : []).slice(0, 1000).filter(Array.isArray).map(([nn, tt, ii]) => [txt(nn, 20), txt(tt, 3000), ...(ii ? [txt(ii, 80)] : [])]); return [txt(n, 20), txt(t, 3000), L, ...(i ? [txt(i, 80)] : [])]; })]);
}
function limparConcurso(c) {
  const datas = (Array.isArray(c.datas) ? c.datas : []).filter(d => d && ehISO(d.ini)).slice(0, 60).map(d => ({ id: txt(d.id, 40) || novoId(), tipo: TIPOS_DATA[d.tipo] ? d.tipo : 'aviso', titulo: txt(d.titulo, 120) || 'Data', ini: d.ini, ...(ehISO(d.fim) && d.fim >= d.ini ? { fim: d.fim } : {}), ...(d.nota ? { nota: txt(d.nota, 200) } : {}) }));
  if (ehISO(c.dataProva) && !datas.some(d => d.tipo === 'prova')) datas.push({ id: 'prova', tipo: 'prova', titulo: 'Prova', ini: c.dataProva });
  return { sigla: txt(c.sigla, 40) || 'Concurso', orgao: txt(c.orgao, 120), cargo: txt(c.cargo, 120), banca: txt(c.banca, 60), site: ehLink(c.site), certoErrado: !!c.certoErrado, total: clamp(Math.round(+c.total) || 0, 0, 2000), minimo: clamp(+c.minimo || 0, 0, 2000), notas: txt(c.notas, 4000), datas, dataProva: '', conteudo: limparConteudo(c.conteudo) };
}
const TIPOS_DATA = { inscricao: 'Inscrições', taxa: 'Pagamento da taxa', prova: 'Prova', aviso: 'Outra data' };
const vazio = () => arrumar({ v: 5 });
let DB = arrumar(LS.get('dados', null)) || vazio();
let VER = 0; // muda a cada alteração: os índices derivados são refeitos

/* ---------- perfil e concurso abertos ----------
   Quem está usando fica só no aparelho: cada um abre no seu celular o próprio perfil. */
const perfil = () => { const id = LS.get('perfil', ''); return DB.perfis.find(p => p.id === id) || (DB.perfis.length === 1 ? DB.perfis[0] : null); };
const meus = coll => { const p = perfil(); return p ? DB[coll].filter(r => r.p === p.id) : []; };
const concursosComEdital = () => meus('concursos').filter(c => !c.radar);
const concurso = () => { const p = perfil(); if (!p) return null; const L = concursosComEdital(); return L.find(c => c.id === p.conc) || L[0] || null; };
const nomeConc = c => c.cargo ? `${c.sigla} · ${c.cargo}` : c.sigla;

function criarPerfil(nome, cor, meta = 120) { const p = { id: novoId(), nome: nome.trim().slice(0, 40), cor, meta, conc: '' }; DB.perfis.push(p); return p; }
function excluirPerfil(id) { for (const c of COLLS) DB[c] = DB[c].filter(r => c === 'perfis' ? r.id !== id : r.p !== id); if (LS.get('perfil', '') === id) LS.del('perfil'); const f = LS.get('foco', null); if (f && f.p === id) LS.del('foco'); }
/* junta um concurso ao perfil aberto: do formulário, com os campos, ou de um arquivo baixado do app */
function criarConcurso(o, radar = false) { const p = perfil(), c = { id: novoId(), p: p.id, ...limparConcurso(o), feitas: [], ...(radar ? { radar: true } : {}) }; DB.concursos.push(c); if (!radar) p.conc = c.id; VER++; return c; }
const arquivoConcurso = c => ({ app: 'estudo-facil', tipo: 'concurso', v: 1, concurso: { ...(c.base ? { base: c.base } : {}), ...limparConcurso(c) } });
function lerArquivoConcurso(texto) { let j; try { j = JSON.parse(texto); } catch { return null; } const c = j && j.app === 'estudo-facil' && j.tipo === 'concurso' && j.concurso; return c && typeof c === 'object' && c.sigla ? { base: txt(c.base, 40), ...limparConcurso(c) } : null; }
function excluirConcurso(id) { DB.concursos = DB.concursos.filter(c => c.id !== id); for (const k of ['prog', 'sessoes', 'erros']) DB[k] = DB[k].filter(r => r.c !== id); const f = LS.get('foco', null); if (f && f.c === id) LS.del('foco'); }

/* ---------- edital ---------- */
const CONT = new Map();
function conteudo(c) {
  if (!c || c.radar) return [];
  const chave = c.id, fonte = c.conteudo || [];
  const g = CONT.get(chave); if (g && g.fonte === fonte) return g.L;
  const L = fonte.map(([id, nome, grupo, blocos]) => {
    const vistos = new Map(), num = (n, fixo) => { if (fixo) return fixo; const k = vistos.get(n) || 0; vistos.set(n, k + 1); return `${id}:${n}${k ? '_' + k : ''}`; };
    const bl = blocos.map(([n, t, itens, fixo]) => ({ n, t, sub: itens.length > 0, itens: (itens.length ? itens : [[n, t, fixo]]).map(([nn, tt, i]) => ({ id: num(nn, i), n: nn, t: tt, bloco: itens.length && nn !== n ? t : '', d: id })) }));
    return { id, nome, grupo, blocos: bl, itens: bl.flatMap(b => b.itens) };
  });
  CONT.set(chave, { fonte, L }); return L;
}
const disciplina = (c, d) => conteudo(c).find(x => x.id === d) || null;
const assunto = (c, a) => { const d = disciplina(c, String(a).split(':')[0]); return d ? d.itens.find(x => x.id === a) || null : null; };
/* editar uma disciplina como texto, um assunto por linha. "4 Título" seguido de "4.1", "4.2" vira bloco com assuntos.
   O assunto que continua (pelo texto ou, mudando o texto, pelo número) guarda o progresso dele. */
const numDe = (n, t) => /^\d/.test(n) ? `${n} ${t}` : t;
const textoDaDisciplina = d => d.blocos.flatMap(b => b.sub ? [numDe(b.n, b.t), ...b.itens.filter(a => a.n !== b.n).map(a => numDe(a.n, a.t))] : [numDe(b.n, b.t)]).join('\n');
function lerLinhas(texto, antiga) {
  const L = String(texto || '').split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 1000).map(x => { const m = x.match(/^(\d{1,3}(?:\.\d{1,3})*)\s*[.)–-]?\s+(.+)$/); return m ? { n: m[1], t: m[2] } : { n: '', t: x }; });
  let k = 0; for (const x of L) if (x.n) k = Math.max(k, parseInt(x.n, 10)); for (const x of L) if (!x.n) x.n = String(++k);
  const sobra = antiga ? [...antiga.itens] : [], tirar = f => { const i = sobra.findIndex(f); return i < 0 ? null : sobra.splice(i, 1)[0]; };
  const titulos = new Set(L.filter((x, i) => !x.n.includes('.') && L[i + 1] && L[i + 1].n.startsWith(x.n + '.')));
  const eraAssunto = x => sobra.some(a => a.n === x.n && !a.n.includes('.') && a.bloco === '' && norm(a.t) === norm(x.t));
  const assuntos = L.filter(x => { x.titulo = titulos.has(x); x.assunto = !x.titulo || (antiga && antiga.blocos.some(b => b.sub && b.itens.some(a => a.n === b.n)) && eraAssunto(x)); return x.assunto; });
  for (const x of assuntos) { const a = tirar(a => norm(a.t) === norm(x.t) && a.n === x.n) || tirar(a => norm(a.t) === norm(x.t)); if (a) x.id = a.id; }
  for (const x of assuntos) if (!x.id) { const a = tirar(a => a.n === x.n); if (a) x.id = a.id; }
  const did = antiga ? antiga.id : 'd' + novoId(), out = []; for (const x of assuntos) x.id = x.id || `${did}:${novoId()}`;
  let bloco = null; // o título aberto: só ele recebe os assuntos "4.1", "4.2"
  for (const x of L) {
    if (x.titulo) out.push(bloco = [x.n, x.t, x.assunto ? [[x.n, x.t, x.id]] : []]);
    else if (bloco && x.n.startsWith(bloco[0] + '.')) bloco[2].push([x.n, x.t, x.id]);
    else { out.push([x.n, x.t, [], x.id]); bloco = null; }
  }
  return { id: did, blocos: out };
}
function gravarDisciplina(c, { nome, grupo, texto, antiga }) {
  const { id, blocos } = lerLinhas(texto, antiga), d = [id, nome.trim(), (grupo || '').trim(), blocos];
  c.conteudo = antiga ? c.conteudo.map(x => x[0] === id ? d : x) : [...(c.conteudo || []), d]; limparProgresso(c); VER++; return id;
}
function tirarDisciplina(c, id) { c.conteudo = c.conteudo.filter(x => x[0] !== id); limparProgresso(c); VER++; }
// o progresso de um assunto que saiu do edital sai junto; o tempo e as questões anotados continuam nos números
function limparProgresso(c) { const vivos = new Set(conteudo(c).flatMap(d => d.itens.map(a => c.id + '|' + a.id))); DB.prog = DB.prog.filter(r => r.c !== c.id || vivos.has(r.id)); }
function juntarEdital(c, lido) { c.conteudo = [...(c.conteudo || []), ...lido.map(d => ['d' + novoId(), d.nome, d.grupo, d.blocos.map(b => [b.n, b.t, b.itens.map(x => [x.n, x.t])])])]; VER++; }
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

/* ---------- datas ---------- */
const PEDE_ACAO = new Set(['inscricao', 'taxa']);
function datasDe(c) {
  return c.datas.map(d => ({ ...d, c, ate: d.fim || d.ini, feita: c.feitas.includes(d.id) })).sort((a, b) => a.ini < b.ini ? -1 : a.ini > b.ini ? 1 : 0);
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
let pintarPendente = false;
function salvar({ quieto = false, syncMs } = {}) {
  VER++;
  if (!LS.set('dados', DB)) KitFacil.avisar('O armazenamento do aparelho está cheio. Baixe uma cópia de segurança nos Ajustes.');
  CONTA.agendar(syncMs);
  if (!quieto) agendarPintura();
}
function agendarPintura() { if (pintarPendente) return; pintarPendente = true; requestAnimationFrame(() => { pintarPendente = false; if (typeof render === 'function') render(); }); }
// outra aba mudou os dados
addEventListener('storage', e => { if (e.key === KEY + 'dados') { const b = arrumar(LS.get('dados', null)); if (b) { DB = b; CONTA.recarregar(); VER++; agendarPintura(); } } });

const dadosSync = () => { const o = {}; for (const c of COLLS) o[c] = DB[c]; return o; };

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
  novidades: [{ versao: '2.2.1', itens: ['Em Sobre o aplicativo, a lista de outros apps da família está atualizada.'] }, { versao: '2.2.0', itens: ['Entre com a sua conta Google e tenha os seus estudos no celular, no tablet e no computador.', 'O app não traz mais nenhum concurso pronto: você cadastra o seu, com as datas, as regras da prova e o edital.', 'O edital pode ser colado, digitado ou editado, disciplina por disciplina.'] }],
  ocupado: () => KitFacil.abertura.ativa(),
  copia: { descricao: 'Baixe um arquivo com todos os perfis deste aparelho: concursos, assuntos, sessões e erros.', baixar: () => KitFacil.copia.baixar({ v: 5, ...dadosSync() }, 5), restaurar: f => restaurarCopia(f) },
  textos: { notificacoes: 'O Estudo Fácil não envia notificações. O que há para revisar aparece no Painel.' },
  privacidade: ['Perfis, concursos, sessões e erros ficam guardados neste aparelho.', 'Quem abre o app neste aparelho vê todos os perfis dele.', 'O edital que você cola é lido aqui mesmo, no aparelho.'],
});
KitFacil.tema.iniciar({ chave: KEY + 'pref', cores: { claro: '#F8F5FC', escuro: '#15121C' } });
async function restaurarCopia(arquivo) {
  const r = await KitFacil.copia.ler(arquivo), b = arrumar(r && r.dados);
  if (!b) { avisar('Este arquivo não é uma cópia do Estudo Fácil 2.1 ou mais novo.'); return; }
  confirmar('Restaurar a cópia?', 'Os dados deste aparelho são trocados pelos do arquivo.', 'Restaurar cópia', () => { CONTA.restaurar(b); LS.del('foco'); salvar(); avisar('Cópia restaurada.'); });
}

/* a 2.1.0 trazia editais prontos no código. Quem adicionou um deles guardou só a referência: o conteúdo sai da cópia do
   app que ainda está neste aparelho e passa para o registro da pessoa, com o progresso. Depois, a cópia é apagada. */
async function trazerEditalAntigo() {
  const L = DB.concursos.filter(c => c.base && !c.conteudo.length); if (!('caches' in self)) return;
  try {
    if (L.length) {
      const r = await caches.match('./editais.js', { ignoreSearch: true, cacheName: 'estudo-facil-2.1.0' }), t = r ? await r.text() : ''; if (!t) return;
      const J = JSON.parse(t.match(/_CONTEUDO = (\{[\s\S]*?\});\nconst /)[1]), datas = [...t.matchAll(/^  (\{ id: '\w+', tipo: .*\}),$/gm)].map(m => JSON.parse(m[1].replace(/([{,]\s*)(\w+):/g, '$1"$2":').replace(/'/g, '"')));
      const reg = t.match(/itens: \{([^}]*)\}, minimos: \{([^}]*)\}, site: '([^']*)'/), nums = x => (x.match(/\d+/g) || []).map(Number), min = nums(reg[2]);
      for (const c of L) { const k = J[c.base.split('-').pop()]; if (!k) continue; const feitas = c.feitas;
        Object.assign(c, limparConcurso({ ...c, cargo: c.formacao ? `${c.cargo} · ${c.formacao}` : c.cargo, site: reg[3], total: soma(nums(reg[1]), x => x), minimo: min[min.length - 1], datas, conteudo: [...J.basicos, ...k] }), { feitas }); delete c.formacao; }
      salvar();
    }
    await caches.delete('estudo-facil-2.1.0');
  } catch (e) { console.warn('edital antigo', e); }
}
