/* Estudo Fácil · varredura de acessibilidade (axe, WCAG 2.2 AA) em todas as telas, nas quatro cores e nos dois temas. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import { preparar } from '../comum/testes/ambiente.mjs';
import { abrir, TELAS } from './apoio.mjs';
let amb; before(async () => { amb = await preparar(); }); after(async () => { await amb?.encerrar(); });
const varrer = async (p, onde) => {
  await p.waitForFunction(() => document.getAnimations().every(x => x.playState !== 'running' || x.effect.getTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  assert.deepEqual(r.violations.map(v => `${onde}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target.join(' ') + ' ' + (n.any[0]?.message || '')).join(' | ')}`), []);
};
for (const tema of ['light', 'dark']) {
  test(`telas e janelas, tema ${tema}`, async () => {
    const a = await abrir(amb), p = a.page; await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    for (const t of TELAS) { await p.evaluate(t => irPara(t), t); if (t === 'edital') await p.locator('details.dis summary').first().click(); await varrer(p, t); }
    await p.evaluate(() => { irPara('foco'); const x = proximoAssunto(concurso()); focoIniciar(x.d.id, x.a.id); }); await varrer(p, 'foco em andamento');
    const janelas = { perfis: () => janelaPerfis(), perfil: () => janelaPerfil(), concurso: () => janelaConcurso(concurso()), novo: () => janelaConcurso(), disciplina: () => janelaDisciplina(conteudo(concurso())[0].id), conta: () => CONTA.janela(), colar: () => janelaColar(), erro: () => janelaErro(), registro: () => janelaRegistro(), radar: () => janelaConcurso(null, true), assunto: () => janelaAssunto(DB.prog[0].id.split('|')[1]) };
    for (const [n, f] of Object.entries(janelas)) { await p.evaluate(() => KitFacil.dialogo.fechar(true)); await p.evaluate(f); await varrer(p, 'janela ' + n); }
    await a.fechar();
  });
  test(`cores dos perfis, tema ${tema}`, async () => {
    const a = await abrir(amb), p = a.page; await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    for (const cor of ['rosa', 'azul', 'verde']) { await p.evaluate(c => { perfil().cor = c; irPara('painel'); render(); }, cor); await varrer(p, 'painel ' + cor); await p.evaluate(() => irPara('radar')); await varrer(p, 'radar ' + cor); }
    await a.fechar();
  });
}
