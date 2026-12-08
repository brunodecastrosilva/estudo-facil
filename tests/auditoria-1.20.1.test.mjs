/* Estudo Fácil 1.20.1 · o que a auditoria do banco de prompts (G-1 a G-11, 08/12/2026) achou e corrigiu na causa. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar, aparelho, RAIZ } from '../comum/testes/ambiente.mjs';

let amb, versao;
before(async () => { amb = await preparar(); versao = JSON.parse(await readFile(RAIZ + '/package.json', 'utf8')).version; });
after(async () => { await amb?.encerrar(); });
const abrir = (o = {}) => aparelho(amb, { caminho: '?hoje=' + (o.hoje || '2026-12-08') + '&apostilas=anpd-lgpd', ...o });
const pronto = p => p.waitForFunction(() => typeof apPronta === 'function' && apPronta('anpd-lgpd'));

test('a página pede cada arquivo com a versão do app (Regras, Art. 5º; Código, Art. 11)', async () => {
  const html = await readFile(RAIZ + '/index.html', 'utf8'), sw = await readFile(RAIZ + '/sw.js', 'utf8');
  const vs = [...html.matchAll(/\?v=([\d.]+)/g)].map(m => m[1]);
  assert.ok(vs.length >= 10); assert.deepEqual([...new Set(vs)], [versao], 'todo ?v= do index.html igual ao package.json');
  assert.match(sw, new RegExp(`const CACHE = 'estudo-facil-${versao.replace(/\./g, '\\.')}'`));
});

test('desfazer o capítulo desfaz a medalha e os pontos que ele deu', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  const r = await p.evaluate(() => {
    const foto = fotoAssunto('anpd-lgpd-01'); concluirCapitulo('anpd-lgpd-01'); jogoConferir({ silencioso: true });
    const depois = DB.marcos.filter(m => m.id.startsWith('m:')).map(m => m.id).sort();
    voltarAssunto('anpd-lgpd-01', foto); VER++;
    return { depois, volta: DB.marcos.filter(m => m.id.startsWith('m:')).length, xp: jogoEstado().xp, dias: DB.dias.length };
  });
  assert.deepEqual(r, { depois: ['m:cap1', 'm:dia1'], volta: 0, xp: 0, dias: 0 });
  await a.fechar();
});

test('desfazer depois da meia-noite volta o dia em que o capítulo foi concluído, sem duplicar o registro', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  const r = await p.evaluate(() => {
    // a foto tirada "ontem": o registro do dia leva o dia da foto
    const o = JSON.parse(fotoAssunto('anpd-lgpd-01')); o.h = '2026-12-07'; o.d = null;
    DB.dias.push({ id: '2026-12-07', cap: 1, car: 0, lei: 0, vale: true }, { id: '2026-12-08', cap: 0, car: 3, lei: 0, vale: false });
    voltarAssunto('anpd-lgpd-01', JSON.stringify(o));
    return DB.dias.map(d => d.id).sort();
  });
  assert.deepEqual(r, ['2026-12-08'], 'some o dia da foto; o de hoje, de outra coisa, fica');
  await a.fechar();
});

test('Apagar todos os dados leva também as cópias do formato antigo', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  const r = await p.evaluate(() => { LS.set('db_v3', { v: 3, cfg: { nome: 'X' }, redacoes: [{ id: 'r', txt: 'texto' }] }); LS.set('db_antigo', { v: 2 }); apagarTudo();
    return ['db_v3', 'db_antigo', 'lendo'].map(k => localStorage.getItem('estudofacil.' + k)); });
  assert.deepEqual(r, [null, null, null]);
  await a.fechar();
});

test('tom (Regras, Art. 13): festa pelos dias de estudo, níveis sem comparação, nada de "faltam", dia parado sem marca', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  const r = await p.evaluate(() => {
    DB.dias.push({ id: '2026-12-01', cap: 1, car: 0, lei: 0, vale: true }, { id: '2026-12-03', cap: 1, car: 0, lei: 0, vale: true }); VER++;
    const antes = jogoEstado(); concluirCapitulo('anpd-lgpd-01'); festa(antes, { rotulo: 'x' });
    const f = document.querySelector('.festa').innerText;
    return { f, niveis: NIVEIS.map(n => n.nome).join('|'), contagem: contagem(DB.concursos.find(c => c.id === 'cofen-2027')).texto };
  });
  assert.match(r.f, /3 dias de estudo!/); assert.doesNotMatch(r.f, /seguidos|Faltam/); assert.match(r.f, /pontos até/);
  assert.doesNotMatch(r.niveis, /média|corte|classificados|lista/i);
  assert.equal(r.contagem, '82 dias');
  await p.click('#festa-ok'); await p.waitForTimeout(700);
  // segunda-feira (7/12) passou sem estudo: fica igual aos dias livres e aos que vêm
  await p.evaluate(() => irPara('hoje')); await p.waitForTimeout(200);
  const seg = await p.evaluate(() => { const d = document.querySelector('.semana .dia'), m = d.querySelector('.dia-m'), f = document.querySelector('.semana .dia.futuro .dia-m');
    return [d.className, getComputedStyle(m).backgroundColor === getComputedStyle(f).backgroundColor, getComputedStyle(m).boxShadow === getComputedStyle(f).boxShadow]; });
  assert.deepEqual(seg, ['dia parado', true, true]);
  await a.fechar();
});

test('a festa sai em 600 ms, sem corte, e a chama não fica acesa em laço', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  await p.evaluate(() => festa(jogoEstado(), { rotulo: 'x' })); await p.waitForTimeout(1200);
  const ops = await p.evaluate(() => new Promise(res => { const out = [], t0 = performance.now(); document.querySelector('#festa-ok').click();
    const f = () => { const el = document.querySelector('.festa'); out.push(el ? +getComputedStyle(el).opacity : -1); if (performance.now() - t0 < 300) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
  assert.ok(ops[0] > 0.8, 'no primeiro quadro da saída a festa ainda aparece: ' + ops.slice(0, 4).join(','));
  assert.ok(ops.some(o => o > 0.05 && o < 0.95), 'a opacidade passa pelo meio do caminho');
  const it = await p.evaluate(() => { irPara('hoje'); const c = document.querySelector('.chama'); return c ? getComputedStyle(c).animationIterationCount : 'sem chama'; });
  assert.notEqual(it, 'infinite');
  await a.fechar();
});

test('Relembrar: a resposta e o trecho crescem com o relógio do Kit; cada cartão entra como tela nova', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  await p.evaluate(() => { concluirCapitulo('anpd-lgpd-01'); for (const c of DB.cartoes) c.due = hojeISO(); salvar(); irPara('relembrar'); });
  await p.locator('#rel-ver').waitFor(); await p.waitForTimeout(700);
  await p.click('#rel-ver'); await p.waitForTimeout(40);
  const exp = await p.evaluate(() => document.getAnimations().filter(x => x.effect.target && x.effect.target.closest && x.effect.target.closest('[data-kf-exp]')).map(x => x.effect.getTiming().duration));
  assert.ok(exp.length && exp.every(d => d === 600), 'verso e botões com 600 ms: ' + exp.join(','));
  await p.waitForTimeout(700); await p.click('#rel-sim'); await p.waitForTimeout(40);
  assert.ok(await p.evaluate(() => document.querySelector('#view').getAnimations().length > 0), 'o cartão seguinte entra com movimento');
  await a.fechar();
});

/* 1.20.3 · as melhorias que ficaram da auditoria */
test('Relembrar: o toque errado se desfaz, e o cartão volta para a resposta', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  await p.evaluate(() => { concluirCapitulo('anpd-lgpd-01'); for (const c of DB.cartoes) c.due = hojeISO(); salvar(); irPara('relembrar'); });
  await p.locator('#rel-ver').click(); await p.locator('#rel-sim').waitFor();
  const antes = await p.evaluate(() => JSON.stringify(idx().cart.get(REL.lista[0])));
  await p.click('#rel-sim'); await p.locator('.kf-toast').getByRole('button', { name: 'Desfazer' }).click(); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ i: REL.i, fase: REL.fase, ok: REL.ok, c: JSON.stringify(idx().cart.get(REL.lista[0])), car: (idx().diaReg.get(hojeISO()) || {}).car }));
  assert.deepEqual([r.i, r.fase, r.ok, r.c], [0, 'verso', 0, antes]);
  assert.equal(await p.locator('#rel-sim').count(), 1, 'os botões voltam');
  await a.fechar();
});

test('Edital destaca o que foi feito; sem nada concluído, não mostra 0%', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  await p.evaluate(() => { editalConc = 'cofen-2027'; irPara('edital'); });
  const t = await p.locator('#view .plano-capa').innerText();
  assert.match(t, /O edital começa no primeiro capítulo/); assert.doesNotMatch(t, /0%|0 de/);
  await a.fechar();
});

test('Discursiva vai para a conversa do Estudo Fácil no Integrador; alvos de 44 px nos links', async () => {
  const a = await abrir(), p = a.page; await pronto(p);
  assert.match(await p.evaluate(() => URL_CLAUDE), /^https:\/\/claude\.ai\/code\/project\/chan_[\w]+\?thread=cmsg_[\w]+$/);
  await p.evaluate(() => { redId = 'antt24-sandbox'; irPara('discursiva'); document.querySelector('#view details').open = true; });
  const h = await p.evaluate(() => [...document.querySelectorAll('#view .kf-btn.kf-link')].map(b => Math.round(b.getBoundingClientRect().height)));
  assert.ok(h.length && h.every(x => x >= 44), h.join(','));
  await a.fechar();
});
