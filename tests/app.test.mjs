/* Estudo Fácil · testes dos fluxos do app, no navegador e sem internet. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, aparelho, semRolagemLateral, conferirNavAjustes, escolher } from '../comum/testes/ambiente.mjs';
import { abrir, googleFalso, TELAS, HOJE, EDITAL, CONCURSO } from './apoio.mjs';
import { readFile } from 'node:fs/promises';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const fim = async a => { assert.deepEqual(a.erros, []); await a.fechar(); };
const texto = (p, s) => p.locator(s).first().innerText();
const janela = p => p.locator('.kf-dlg').last();
const semJanela = p => p.waitForFunction(() => !KitFacil.dialogo.aberto());

test('primeira vez: apresentação, perfil, cadastro do concurso à mão e edital colado', async () => {
  const a = await aparelho(amb, { caminho: '?hoje=' + HOJE, antes: () => { window.EF_TESTE_ABERTURA = true; } }), p = a.page;
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.getByText('O edital que se organiza').waitFor();
  const seguir = () => p.getByRole('button', { name: 'Continuar' }).first().click();
  await seguir(); await p.getByRole('button', { name: 'Estudado: Crase' }).click();
  await seguir(); await p.fill('#ab-nome', 'Pessoa'); await p.locator('[data-esc="pf-cor"] [data-v="verde"]').click();
  await p.getByRole('button', { name: 'Cadastrar o concurso' }).click();
  await p.fill('#nc-sigla', 'Exemplo'); await p.fill('#nc-cargo', 'Psicólogo'); await p.fill('#nc-total', '100'); await p.fill('#nc-min', '50');
  await p.evaluate(() => { document.querySelector('#nc-p').value = '2027-04-18'; }); await p.click('#nc-mais'); await p.fill('.outra .kf-entrada', 'Resultado');
  await janela(p).getByRole('button', { name: 'Salvar concurso' }).click(); assert.equal(await p.evaluate(() => DB.concursos.length), 0, 'data com nome e sem dia não salva');
  await p.evaluate(() => { document.querySelector('.outra input[type=date]').value = '2027-05-20'; }); await janela(p).getByRole('button', { name: 'Salvar concurso' }).click(); await semJanela(p);
  assert.deepEqual(await p.evaluate(() => concurso().datas.map(d => [d.titulo, d.ini])), [['Prova', '2027-04-18'], ['Resultado', '2027-05-20']]);
  await p.locator('.kf-vazio [data-act="colar"]').click(); await p.fill('#nc-texto', EDITAL); await p.getByText('3 disciplinas').waitFor(); await janela(p).getByRole('button', { name: 'Adicionar ao edital' }).click(); await semJanela(p);
  assert.match(await texto(p, '#view'), /0 de 12 assuntos estudados/); assert.equal(await p.evaluate(() => document.documentElement.dataset.cor), 'verde');
  await fim(a);
});

test('o código não traz nenhum concurso', async () => {
  for (const f of ['dados.js', 'telas.js', 'casca.js', 'conta.js', 'leitor.js', 'index.html', 'sw.js']) assert.doesNotMatch(await readFile(new URL('../' + f, import.meta.url), 'utf8'), /anpd|cebraspe/i, f);
});

test('disciplina: digitar, editar sem perder o que foi marcado, desfazer e excluir', async () => {
  const a = await abrir(amb), p = a.page; await p.evaluate(() => irPara('edital'));
  const marcados = () => p.evaluate(() => conteudo(concurso())[0].itens.filter(x => estado(concurso(), x.id) === 2).map(x => x.t));
  const antes = await marcados(); assert.deepEqual(antes, ['Compreensão de textos', 'Ortografia oficial', 'Conectores', 'Tempos verbais']);
  await p.evaluate(() => janelaDisciplina(conteudo(concurso())[0].id));
  assert.equal(await p.inputValue('#di-tx'), '1 Compreensão de textos\n2 Ortografia oficial\n3 Coesão textual\n3.1 Conectores\n3.2 Tempos verbais\n4 Pontuação\n5 Crase');
  await p.fill('#di-tx', '1 Figuras de linguagem\n2 Compreensão de textos\n3 Coesão\n3.1 Conectores\n3.2 Tempos e modos verbais\n4 Crase'); await janela(p).getByRole('button', { name: 'Salvar disciplina' }).click(); await semJanela(p);
  assert.deepEqual(await marcados(), ['Compreensão de textos', 'Conectores', 'Tempos e modos verbais']);
  await p.getByRole('button', { name: 'Desfazer' }).click(); await p.waitForFunction(() => cobertura(concurso()).feitos === 4); assert.deepEqual(await marcados(), antes);
  await p.locator('.ed-mais [data-act="nova-disc"]').click(); await p.fill('#di-nome', 'Psicologia social'); await p.fill('#di-tx', 'Grupos\nAtitudes'); await janela(p).getByRole('button', { name: 'Salvar disciplina' }).click(); await semJanela(p);
  assert.deepEqual(await p.evaluate(() => conteudo(concurso()).at(-1).itens.map(x => x.n + ' ' + x.t)), ['1 Grupos', '2 Atitudes']);
  await p.evaluate(() => { tirarDisciplina(concurso(), conteudo(concurso())[0].id); salvar(); }); assert.equal(await p.evaluate(() => cobertura(concurso()).feitos), 0); await fim(a);
});

test('concurso em arquivo: baixa sem o progresso e outra pessoa traz', async () => {
  const a = await abrir(amb), p = a.page; const t = await p.evaluate(() => JSON.stringify(arquivoConcurso(concurso()))); assert.doesNotMatch(t, /Pessoa|Afirmação/);
  await p.evaluate(t => { LS.set('perfil', DB.perfis[1].id); VER++; trazerConcurso(t); }, t); await p.locator('.v-edital').waitFor(); assert.deepEqual(await p.evaluate(() => { const k = cobertura(concurso()); return [k.n, k.feitos]; }), [12, 0]);
  await p.evaluate(() => trazerConcurso('{"app":"outro"}')); assert.equal(await p.evaluate(() => DB.concursos.length), 2);
  await p.evaluate(() => trazerConcurso(JSON.stringify({ app: 'estudo-facil', tipo: 'concurso', concurso: { sigla: '<img src=x>', site: 'javascript:alert(1)', conteudo: [['a:b|c', '<b>x</b>', 7, [['1', '<i>y</i>', 'z']]]] } })));
  assert.deepEqual(await p.evaluate(() => [concurso().site, conteudo(concurso())[0].itens.length, document.querySelectorAll('#view img, #view .dis i:not(.barra i)').length]), ['', 1, 0]); await fim(a);
});

test('2.1.0: o concurso que veio pronto passa para o registro da pessoa, com o progresso', async () => {
  const a = await aparelho(amb, { caminho: '?hoje=' + HOJE }), p = a.page;
  const velho = `const X_CONTEUDO = {"basicos":[["b-port","Português","Básicos",[["1","Textos",[]],["2","Crase",[]]]]],"psi":[["e-psi","Psicologia","Específicos",[["1","Clínica",[["1.1","Teorias"]]]]]]};\nconst X_DATAS = [\n  { id: 'insc', tipo: 'inscricao', titulo: 'Inscrições', ini: '2026-12-28', fim: '2027-01-25', nota: 'Das 10h' },\n  { id: 'prova', tipo: 'prova', titulo: 'Provas', ini: '2027-04-18' },\n];\nconst B = [\n  { id: 'x-psi',\n    itens: { 'Básicos': 50, 'Específicos': 70 }, minimos: { 'Básicos': 10, 'Específicos': 21, total: 36 }, site: 'https://exemplo.org/x', datas: X_DATAS },\n];`;
  await p.evaluate(async v => { await (await caches.open('estudo-facil-2.1.0')).put('./editais.js?v=2.1.0', new Response(v));
    localStorage.setItem('estudofacil.dados', JSON.stringify({ v: 5, perfis: [{ id: 'p1', nome: 'Pessoa', cor: 'azul', meta: 60, conc: 'c1' }], concursos: [{ id: 'c1', p: 'p1', base: 'x-psi', sigla: 'X', cargo: 'Especialista', formacao: 'Psicologia', banca: 'B', dataProva: '2027-04-18', certoErrado: true, datas: [], feitas: ['insc'] }], prog: [{ id: 'c1|b-port:2', p: 'p1', c: 'c1', s: 2, em: '2026-12-22', rev: 0, due: '2026-12-23', nota: '' }, { id: 'c1|e-psi:1.1', p: 'p1', c: 'c1', s: 2, em: '2026-12-22', rev: 0, due: '2026-12-23', nota: '' }], sessoes: [], erros: [] })); }, velho);
  await p.reload(); await p.waitForFunction(() => concurso() && cobertura(concurso()).n === 3); assert.deepEqual(await p.evaluate(async () => { const c = concurso(); return [cobertura(c).feitos, nomeConc(c), c.total, c.minimo, c.datas.length, c.feitas, c.site]; }), [2, 'X · Especialista · Psicologia', 120, 36, 2, ['insc'], 'https://exemplo.org/x']);
  await p.waitForFunction(async () => !(await caches.has('estudo-facil-2.1.0'))); await fim(a);
});

test('edital: marcar conta no painel, agenda a revisão e dá para desfazer; busca acha sem acento', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => irPara('edital')); await p.locator('details.dis summary').first().click();
  const m = p.locator('.as-m').nth(5); await m.click();
  await p.waitForFunction(() => cobertura(concurso()).feitos === 5);
  assert.equal(await p.evaluate(() => DB.prog.at(-1).due), '2026-12-23');
  await p.getByRole('button', { name: 'Desfazer' }).click(); await p.waitForFunction(() => cobertura(concurso()).feitos === 4);
  await p.fill('#ed-busca', 'ortografia'); assert.match(await texto(p, '#ed-lista'), /1 assunto encontrado/);
  await p.fill('#ed-busca', 'selecao'); await p.fill('#ed-busca', 'etica'); assert.match(await texto(p, '#ed-lista'), /assuntos? encontrados?/);
  await fim(a);
});

test('assunto: tocar de novo em "Estudado" não zera as revisões; a anotação fica guardada', async () => {
  const a = await abrir(amb), p = a.page;
  await p.locator('[data-act="revisei"]').first().click();
  const r = () => p.evaluate(() => { const x = DB.prog[0]; return [x.rev, x.due, x.nota]; });
  await p.waitForFunction(() => DB.prog[0].rev === 1); assert.deepEqual(await r(), [1, '2026-12-29', '']);
  await p.evaluate(() => janelaAssunto(DB.prog[0].id.split('|')[1]));
  await p.locator('[data-esc="as-s"] [data-v="2"]').click(); await p.fill('#as-nota', 'macete');
  assert.deepEqual(await r(), [1, '2026-12-29', 'macete']);
  await p.keyboard.press('Escape'); await semJanela(p); await p.reload();
  assert.deepEqual(await r(), [1, '2026-12-29', 'macete']);
  await fim(a);
});

test('foco: inicia, pausa, continua depois de recarregar, conclui e soma na meta', async () => {
  const a = await abrir(amb), p = a.page;
  await p.locator('.meta [data-act="foco-px"]').click(); await p.locator('#fo-t').waitFor();
  await p.evaluate(() => { const f = LS.get('foco'); LS.set('foco', { ...f, ini: f.ini - 10 * 6e4 }); });
  await p.locator('[data-act="foco-pausa"]').click(); assert.match(await texto(p, '#fo-t'), /^(15:00|14:5\d)$/);
  await p.reload(); await p.evaluate(() => irPara('foco')); assert.match(await texto(p, '.kf-titulo'), /Pausado/);
  await p.locator('[data-act="foco-pausa"]').click(); await p.locator('[data-act="foco-fim"]').click();
  assert.equal(await p.inputValue('#rg-min'), '10');
  await p.fill('#rg-q', '10'); await p.fill('#rg-ac', '12'); await janela(p).getByRole('button', { name: 'Salvar estudo' }).click();
  assert.equal(await p.evaluate(() => DB.sessoes.length), 1, 'acertos acima das questões não salvam');
  await p.fill('#rg-ac', '8'); await p.locator('.kf-check', { hasText: 'Terminei' }).click(); await janela(p).getByRole('button', { name: 'Salvar estudo' }).click();
  await p.locator('.v-painel').waitFor(); assert.match(await texto(p, '.meta'), /55 min/);
  assert.equal(await p.evaluate(() => [foco(), cobertura(concurso()).feitos].join()), ',5');
  await fim(a);
});

test('foco: o tempo que acaba com o app fechado para no alvo', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => { const x = proximoAssunto(concurso()); focoIniciar(x.d.id, x.a.id); const f = LS.get('foco'); LS.set('foco', { ...f, ini: f.ini - 300 * 6e4 }); });
  await p.reload(); await p.evaluate(() => irPara('foco')); await p.getByText('Foco concluído').first().waitFor();
  await p.locator('[data-act="foco-fim"]').click(); assert.equal(await p.inputValue('#rg-min'), '25'); await fim(a);
});

test('caderno de erros: anotar, rever e voltar no dia certo', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => irPara('erros')); await p.locator('[data-act="er-ver"]').click(); await p.locator('[data-act="er-sim"]').click();
  await p.waitForFunction(() => DB.erros[0].cx === 1); assert.equal(await p.evaluate(() => DB.erros[0].due), '2026-12-25');
  await p.locator('[data-act="novo-erro"]').first().click(); await escolher(p, '#er-d', 'Língua Portuguesa');
  await p.fill('#er-t', '<img src=x onerror=alert(1)>'); await p.fill('#er-c', 'texto puro'); await janela(p).getByRole('button', { name: 'Salvar erro' }).click(); await semJanela(p);
  await p.locator('[data-eraba="todos"]').click();
  assert.equal(await p.locator('.er-l img').count(), 0); assert.match(await texto(p, '.er-l'), /<img src=x/);
  await fim(a);
});

test('perfis: cada pessoa vê só o que é dela, e excluir um não toca no outro', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => janelaPerfis()); await janela(p).getByRole('button', { name: /Outra/ }).click(); await semJanela(p);
  assert.match(await texto(p, '#view'), /Outra[\s\S]*Cadastre o seu concurso/);
  await p.evaluate(() => { excluirPerfil(DB.perfis[1].id); salvar(); });
  assert.deepEqual(await p.evaluate(() => [DB.perfis.length, DB.concursos.length, DB.sessoes.length, DB.erros.length]), [1, 1, 1, 1]); await fim(a);
});

test('radar: acompanhar um concurso só pelas datas e marcar a inscrição como feita', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => irPara('radar')); await p.locator('[data-act="data-feita"]').first().click();
  await p.waitForFunction(() => DB.concursos[0].feitas.length === 1);
  await p.evaluate(() => janelaConcurso(null, true)); await p.fill('#nc-sigla', 'Outro'); await p.evaluate(() => { document.querySelector('#nc-p').value = '2027-03-07'; });
  await janela(p).getByRole('button', { name: 'Salvar concurso' }).click(); await semJanela(p);
  await p.getByText('Outro: Prova').waitFor(); assert.equal(await p.evaluate(() => concursosComEdital().length), 1); await fim(a);
});

test('app antigo: os dados dele saem do aparelho e os de outros apps ficam', async () => {
  const a = await aparelho(amb, { antes: () => { localStorage.setItem('estudofacil.db_v3', '{}'); localStorage.setItem('contafacil.x', '1'); } });
  assert.deepEqual(await a.page.evaluate(() => [localStorage.getItem('estudofacil.db_v3'), localStorage.getItem('contafacil.x')]), [null, '1']); await fim(a);
});

const entrar = async p => { await p.click('[data-conta-nuvem]'); await p.locator('.kf-dlg [data-act="conta-entrar"]').click(); await p.waitForFunction(() => CONTA.ligada() && CONTA.estado() === 'sincronizado', null, { timeout: 15000 }); };

test('conta Google: dois aparelhos com os mesmos estudos, exclusão que chega ao outro, e só o perfil da conta sobe', async () => {
  const google = googleFalso(), A = await abrir(amb, { google }), B = await abrir(amb, { google, exemplo: false });
  await entrar(A.page); await entrar(B.page); await semJanela(B.page);
  assert.deepEqual(await B.page.evaluate(() => [DB.perfis.map(p => p.nome).join(), DB.prog.length, DB.erros.length, perfil().nome]), ['Pessoa', 5, 1, 'Pessoa']);
  await B.page.evaluate(() => { DB.erros = []; marcarAssunto(concurso(), conteudo(concurso())[2].itens[0].id, 2); salvar(); return CONTA.agora(); });
  await A.page.evaluate(() => { registrarSessao({ c: concurso(), min: 10 }); salvar(); return CONTA.agora(); });
  assert.deepEqual(await A.page.evaluate(() => [DB.erros.length, DB.prog.length, DB.sessoes.length, DB.perfis.length]), [0, 6, 2, 2]);
  await B.page.evaluate(() => CONTA.agora()); assert.equal(await B.page.evaluate(() => DB.sessoes.length), 2);
  const n = google.seq; await A.page.evaluate(() => CONTA.agora()); await B.page.evaluate(() => CONTA.agora()); assert.equal(google.seq, n, 'sem mudança, nada é gravado');
  await A.page.reload(); await A.page.waitForFunction(() => CONTA.estado() === 'sincronizado'); await fim(A); await fim(B);
});

test('conta Google: sem internet guarda e sobe depois; sair leva os dados do aparelho e não os da nuvem', async () => {
  const google = googleFalso(), a = await abrir(amb, { google }), p = a.page; await entrar(p); await semJanela(p); google.fora = true;
  await p.evaluate(() => { registrarSessao({ c: concurso(), min: 5 }); salvar(); return CONTA.agora(); }); assert.equal(await p.evaluate(() => CONTA.estado()), 'offline');
  await p.evaluate(() => CONTA.sair()); assert.equal(await p.evaluate(() => CONTA.ligada()), true, 'com alteração pendente, não sai');
  google.fora = false; await p.evaluate(() => CONTA.agora()); assert.equal(await p.evaluate(() => CONTA.estado()), 'sincronizado');
  const n = google.seq; await p.evaluate(() => { CONTA.sair(); }); await janela(p).getByRole('button', { name: 'Sair da conta' }).click(); await p.waitForFunction(() => !CONTA.ligada());
  assert.deepEqual(await p.evaluate(() => [DB.perfis.map(x => x.nome).join(), DB.sessoes.length]), ['Outra', 0]); assert.equal(google.seq, n); assert.equal(google.docs.size, 1);
  await entrar(p); assert.equal(await p.evaluate(() => DB.sessoes.length), 2); await fim(a);
});

test('conta Google: perfil com estudos neste aparelho pode ser juntado; excluir a conta apaga a nuvem e solta o outro aparelho', async () => {
  const google = googleFalso(), A = await abrir(amb, { google }), B = await abrir(amb, { google }); await entrar(A.page); await entrar(B.page);
  await B.page.getByRole('button', { name: 'Juntar com a conta' }).click(); await B.page.waitForFunction(() => DB.concursos.length === 2 && DB.concursos.every(c => c.p === CONTA.est.perfil)); await B.page.evaluate(() => CONTA.agora());
  await A.page.evaluate(() => CONTA.agora()); assert.equal(await A.page.evaluate(() => DB.concursos.length), 2);
  await A.page.evaluate(() => { fecharJanela(true); CONTA.excluir(); }); await A.page.getByRole('button', { name: 'Excluir conta' }).last().click(); await A.page.waitForFunction(() => !CONTA.ligada()); assert.equal(google.docs.size, 0);
  await B.page.evaluate(() => CONTA.agora()); assert.deepEqual(await B.page.evaluate(() => [CONTA.ligada(), DB.concursos.length]), [false, 2]); assert.equal(google.docs.size, 0); await fim(A); await fim(B);
});

test('Ajustes: a conta é a do Google e nada fala em GitHub', async () => {
  const google = googleFalso(), a = await abrir(amb, { google }), p = a.page; await entrar(p); await p.evaluate(() => irPara('ajustes'));
  for (const s of ['conta', 'sincronizacao', 'privacidade']) assert.doesNotMatch(await p.locator(`[data-kf-aj-sec="${s}"]`).evaluate(e => e.textContent), /GitHub|gist/, s);
  assert.equal(await texto(p, '[data-conta-resumo="conta"]'), 'pessoa@exemplo.org');
  await p.evaluate(() => KitFacil.ajustes.abrir('privacidade')); await p.locator('[data-kf="restaurar-fabrica"]').click(); await p.getByRole('button', { name: 'Apagar e recomeçar' }).click(); await p.waitForFunction(() => typeof DB !== 'undefined' && typeof CONTA !== 'undefined' && !DB.perfis.length && !CONTA.ligada()); assert.equal(google.docs.size, 1); await fim(a);
});

test('cópia de segurança: baixa e restaura tudo', async () => {
  const a = await abrir(amb), p = a.page;
  const antes = await p.evaluate(() => KitFacil.canon(dadosSync()));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => KitFacil.copia.baixar({ v: 5, ...dadosSync() }, 5))]);
  const t = await readFile(await dl.path(), 'utf8');
  await p.evaluate(t => { DB = vazio(); salvar(); return restaurarCopia(new File([t], 'copia.json')); }, t);
  await p.getByRole('button', { name: 'Restaurar cópia' }).click(); await p.waitForFunction(() => DB.perfis.length === 2);
  assert.equal(await p.evaluate(() => KitFacil.canon(dadosSync())), antes); await fim(a);
});

for (const [nome, w, h] of [['celular pequeno', 320, 568], ['celular', 390, 844], ['tablet em pé', 820, 1180], ['tablet deitado', 1180, 820], ['computador', 1440, 900]])
  test(`telas em ${nome} (${w} px): sem rolagem lateral, topo e navegação no padrão`, async () => {
    const a = await abrir(amb, { w, h }), p = a.page;
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.kf-topo .kf-topo-btn')].map(b => [b.getAttribute('aria-label').split(':')[0], b.offsetWidth, b.offsetHeight].join())), ['Conta,44,44', 'Mande um presente para o criador,44,44', 'Avaliação e feedback,44,44']); assert.deepEqual((await conferirNavAjustes(p)).erros, []);
    for (const t of TELAS) { await p.evaluate(t => irPara(t), t); await p.waitForTimeout(60); assert.ok(await semRolagemLateral(p), `rolagem lateral em ${t}`); }
    await fim(a);
  });
