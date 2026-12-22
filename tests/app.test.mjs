/* Estudo Fácil · testes dos fluxos do app, no navegador e sem internet. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { preparar, aparelho, githubFalso, semRolagemLateral, conferirTopo, conferirNavAjustes, escolher, TOKEN_TESTE } from '../comum/testes/ambiente.mjs';
import { abrir, TELAS, HOJE } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const fim = async a => { assert.deepEqual(a.erros, []); await a.fechar(); };
const texto = (p, s) => p.locator(s).first().innerText();
const janela = p => p.locator('.kf-dlg').last();
const semJanela = p => p.waitForFunction(() => !KitFacil.dialogo.aberto());

test('primeira vez: apresentação, perfil, escolha do edital pronto e edital aberto', async () => {
  const a = await aparelho(amb, { caminho: '?hoje=' + HOJE, antes: () => { window.EF_TESTE_ABERTURA = true; } }), p = a.page;
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.getByText('O edital que se organiza').waitFor();
  const seguir = () => p.locator('[data-kf-ab="seguir"], .kf-ab-seguir').or(p.getByRole('button', { name: /^(Continuar|Próximo|Avançar|Seguir)$/ })).first().click();
  await seguir(); await p.getByRole('button', { name: 'Estudado: Crase' }).click();
  await seguir(); await p.fill('#ab-nome', 'Pessoa'); await p.locator('[data-esc="pf-cor"] [data-v="verde"]').click();
  await p.getByRole('button', { name: 'Escolher o concurso' }).click();
  await p.locator('[data-act="add-bib"][data-id="anpd26-qualquer"]').click();
  await p.locator('.v-edital').waitFor();
  assert.match(await texto(p, '#view'), /0 de 183 assuntos estudados/);
  assert.equal(await p.evaluate(() => document.documentElement.dataset.cor), 'verde');
  await fim(a);
});

test('edital: marcar conta no painel, agenda a revisão e dá para desfazer; busca acha sem acento', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => irPara('edital')); await p.locator('details.dis summary').first().click();
  const m = p.locator('.as-m').nth(5); await m.click();
  await p.waitForFunction(() => cobertura(concurso()).feitos === 5);
  assert.equal(await p.evaluate(() => DB.prog.at(-1).due), '2026-12-23');
  await p.getByRole('button', { name: 'Desfazer' }).click(); await p.waitForFunction(() => cobertura(concurso()).feitos === 4);
  await p.fill('#ed-busca', 'ortografia'); assert.match(await texto(p, '#ed-lista'), /1 assunto encontrado/);
  await p.fill('#ed-busca', 'administracao publica'); assert.match(await texto(p, '#ed-lista'), /assuntos? encontrados?/);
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

test('colar um edital: separa disciplinas e assuntos e vira concurso', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => janelaColar()); await p.fill('#nc-sigla', 'Exemplo');
  await p.fill('#nc-texto', 'CONHECIMENTOS BÁSICOS\nLÍNGUA PORTUGUESA: 1 Compreensão de textos. 2 Ortografia oficial. 2.1 Acentuação. 2.2 Crase.\nRACIOCÍNIO LÓGICO: 1 Proposições. 2 Conjuntos.');
  await p.getByText('2 disciplinas').waitFor(); await janela(p).getByRole('button', { name: 'Salvar concurso' }).click(); await semJanela(p);
  assert.deepEqual(await p.evaluate(() => conteudo(concurso()).map(d => [d.nome, d.itens.length])), [['Língua Portuguesa', 3], ['Raciocínio lógico', 2]]);
  assert.match(await texto(p, '#view'), /0 de 5 assuntos/); await fim(a);
});

test('perfis: cada pessoa vê só o que é dela, e excluir um não toca no outro', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => janelaPerfis()); await janela(p).getByRole('button', { name: /Outra/ }).click(); await semJanela(p);
  assert.match(await texto(p, '#view'), /Outra[\s\S]*Escolha o seu concurso/);
  await p.evaluate(() => { excluirPerfil(DB.perfis[1].id); salvar(); });
  assert.deepEqual(await p.evaluate(() => [DB.perfis.length, DB.concursos.length, DB.sessoes.length, DB.erros.length]), [1, 1, 1, 1]); await fim(a);
});

test('radar: acompanhar um concurso só pelas datas e marcar a inscrição como feita', async () => {
  const a = await abrir(amb), p = a.page;
  await p.evaluate(() => irPara('radar')); await p.locator('[data-act="data-feita"]').first().click();
  await p.waitForFunction(() => DB.concursos[0].feitas.length === 1);
  await p.evaluate(() => janelaRadar()); await p.fill('#ra-s', 'Exemplo'); await p.evaluate(() => { document.querySelector('#ra-p').value = '2027-03-07'; });
  await janela(p).getByRole('button', { name: 'Salvar concurso' }).click(); await semJanela(p);
  await p.getByText('Exemplo: Prova').waitFor(); assert.equal(await p.evaluate(() => concursosComEdital().length), 1); await fim(a);
});

test('app antigo: os dados dele saem do aparelho e os de outros apps ficam', async () => {
  const a = await aparelho(amb, { antes: () => { localStorage.setItem('estudofacil.db_v3', '{}'); localStorage.setItem('contafacil.x', '1'); } });
  assert.deepEqual(await a.page.evaluate(() => [localStorage.getItem('estudofacil.db_v3'), localStorage.getItem('contafacil.x')]), [null, '1']); await fim(a);
});

test('sincronização: dois aparelhos juntam os perfis, a exclusão chega ao outro e nada vai legível', async () => {
  const github = githubFalso(), A = await abrir(amb, { github }), B = await abrir(amb, { github, exemplo: false });
  const ligar = async p => { await p.click('[data-kf-nuvem]'); await p.click('.kf-dlg [data-kf="sync-ativar"]'); await p.fill('#kf-token', TOKEN_TESTE); await p.click('[data-kf-conectar]'); await p.waitForFunction(() => SY.ligada() && document.querySelector('[data-kf-nuvem]').dataset.estado === 'sincronizado', null, { timeout: 20000 }); await p.keyboard.press('Escape'); };
  await ligar(A.page); await ligar(B.page);
  await B.page.waitForFunction(() => DB.perfis.length === 2 && DB.prog.length === 5, null, { timeout: 20000 });
  assert.ok(!JSON.stringify([...github.estado.gists.values()]).includes('Afirmação errada'));
  await B.page.evaluate(() => { DB.erros = []; salvar(); return SY.agora(); });
  await A.page.evaluate(() => SY.agora()); await A.page.waitForFunction(() => DB.erros.length === 0, null, { timeout: 20000 });
  await fim(A); await fim(B);
});

test('cópia de segurança: baixa e restaura tudo', async () => {
  const a = await abrir(amb), p = a.page;
  const antes = await p.evaluate(() => KitFacil.canon(dadosSync()));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => KitFacil.copia.baixar({ v: 5, ...dadosSync() }, 5))]);
  const { readFile } = await import('node:fs/promises'), t = await readFile(await dl.path(), 'utf8');
  await p.evaluate(t => { DB = vazio(); salvar(); return restaurarCopia(new File([t], 'copia.json')); }, t);
  await p.getByRole('button', { name: 'Restaurar cópia' }).click(); await p.waitForFunction(() => DB.perfis.length === 2);
  assert.equal(await p.evaluate(() => KitFacil.canon(dadosSync())), antes); await fim(a);
});

for (const [nome, w, h] of [['celular pequeno', 320, 568], ['celular', 390, 844], ['tablet em pé', 820, 1180], ['tablet deitado', 1180, 820], ['computador', 1440, 900]])
  test(`telas em ${nome} (${w} px): sem rolagem lateral, topo e navegação no padrão`, async () => {
    const a = await abrir(amb, { w, h }), p = a.page;
    assert.deepEqual((await conferirTopo(p, { presente: true })).erros, []); assert.deepEqual((await conferirNavAjustes(p)).erros, []);
    for (const t of TELAS) { await p.evaluate(t => irPara(t), t); await p.waitForTimeout(60); assert.ok(await semRolagemLateral(p), `rolagem lateral em ${t}`); }
    await fim(a);
  });
