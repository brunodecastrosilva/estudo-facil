#!/usr/bin/env node
/* Estudo Fácil · monta editais.js a partir do conteúdo programático em texto, com o leitor do próprio app.
   Uso: node ferramentas/montar-editais.mjs <conteudo-programatico.txt da ANPD>
   Confira o resultado contra o edital antes de publicar: o leitor acerta a numeração comum, não os erros do edital. */
import { readFile, writeFile } from 'node:fs/promises';
import '../leitor.js';
const txt = await readFile(process.argv[2], 'utf8');
const corte = (a, b) => { const i = txt.search(a), j = b ? txt.search(b) : -1; if (i < 0 || (b && j < 0)) throw new Error('trecho não encontrado: ' + a); return txt.slice(i, j < 0 ? undefined : j).replace(/^.*\n/, ''); };
const ler = (s, grupo) => LeitorEdital.ler(s).map(d => ({ ...d, grupo }));
const basicos = ler(corte(/17\.2\.2 CONHECIMENTOS/, /17\.2\.3 CONHECIMENTOS/), 'Básicos');
const cargos = [
  ['dados', 'Dados e Regulação', /^CARGO 1: /m, /^CARGO 2: /m],
  ['direito', 'Direito', /^CARGO 2: /m, /^CARGO 3: /m],
  ['qualquer', 'Qualquer formação', /^CARGO 3: /m, /^CARGO 4: /m],
  ['ti', 'Tecnologia da Informação', /^CARGO 4: /m, /^\s+IAGÊ ZENDRON/m],
];
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').split(' ').filter(p => !['e', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'no', 'na'].includes(p)).slice(0, 3).map(p => p.slice(0, 5)).join('-');
// formato compacto: [id, nome, grupo, [[n, texto, [[n, texto], …]], …]]
const compactar = (L, pre) => L.map(d => [pre + slug(d.nome), d.nome, d.grupo, d.blocos.map(b => [b.n, b.t, b.itens.map(x => [x.n, x.t])])]);
const out = { basicos: compactar(basicos, 'b-') };
for (const [id, , a, b] of cargos) out[id] = compactar(ler(corte(a, b).replace(/^INFORMAÇÃO\n/, ''), 'Específicos'), 'e-');
const js = `/* Estudo Fácil · biblioteca de editais. Gerado por ferramentas/montar-editais.mjs a partir do edital publicado:
   não editar à mão. ANPD: Edital nº 1, DOU de 21/12/2026 (Cebraspe). O texto é o do edital. */
"use strict";
const ANPD_CONTEUDO = ${JSON.stringify(out).replace(/\],\["([be]-)/g, '],\n["$1').replace(/,"(dados|direito|qualquer|ti)":/g, ',\n"$1":')};
const ANPD_DATAS = [
  { id: 'insc', tipo: 'inscricao', titulo: 'Inscrições', ini: '2026-12-28', fim: '2027-01-25', nota: 'Das 10h do primeiro dia às 18h do último' },
  { id: 'taxa', tipo: 'taxa', titulo: 'Último dia para pagar a taxa', ini: '2027-02-19', nota: 'R$ 160,00' },
  { id: 'locais', tipo: 'aviso', titulo: 'Consulta aos locais de prova', ini: '2027-04-02' },
  { id: 'prova', tipo: 'prova', titulo: 'Provas objetiva e discursiva', ini: '2027-04-18', nota: 'Turno da tarde, 5 horas' },
  { id: 'gab', tipo: 'aviso', titulo: 'Gabarito preliminar', ini: '2027-04-20' },
  { id: 'rec', tipo: 'aviso', titulo: 'Recursos do gabarito', ini: '2027-04-22', fim: '2027-04-23' },
  { id: 'res', tipo: 'aviso', titulo: 'Resultado das provas objetivas', ini: '2027-05-19' },
];
const BIBLIOTECA = [${cargos.map(([id, nome]) => `
  { id: 'anpd26-${id}', sigla: 'ANPD', orgao: 'Agência Nacional de Proteção de Dados', cargo: 'Especialista em Regulação', formacao: '${nome}', banca: 'Cebraspe', dataProva: '2027-04-18', certoErrado: true,
    itens: { 'Básicos': 50, 'Específicos': 70 }, minimos: { 'Básicos': 10, 'Específicos': 21, total: 36 }, site: 'https://www.cebraspe.org.br/concursos/anpd_26', datas: ANPD_DATAS, conteudo: [...ANPD_CONTEUDO.basicos, ...ANPD_CONTEUDO.${id}] },`).join('')}
];
`;
await writeFile(new URL('../editais.js', import.meta.url), js);
for (const k in out) { console.log('\n== ' + k); for (const d of out[k]) { console.log(d[0], '|', d[1], '|', d[3].length, 'blocos', d[3].reduce((a, b) => a + (b[2].length || 1), 0), 'assuntos'); if (process.argv[3] === k) for (const b of d[3]) { console.log('   ', b[0], b[1]); for (const x of b[2]) console.log('        ', x[0], x[1]); } } }
