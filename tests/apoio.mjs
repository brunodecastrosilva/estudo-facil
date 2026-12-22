/* Estudo Fácil · apoio dos testes: abre o app com um perfil de exemplo (nomes inventados) e o edital da ANPD. */
import { aparelho } from '../comum/testes/ambiente.mjs';
export const HOJE = '2026-12-22';
export async function abrir(amb, { exemplo = true, w = 390, h = 844, ...o } = {}) {
  const a = await aparelho(amb, { viewport: { width: w, height: h }, caminho: '?hoje=' + HOJE, ...o });
  await a.page.emulateMedia({ reducedMotion: 'reduce' });
  if (exemplo) await a.page.evaluate(() => {
    const u = criarPerfil('Pessoa', 'violeta', 120); criarPerfil('Outra', 'rosa'); LS.set('perfil', u.id);
    const c = adicionarDaBiblioteca('anpd26-qualquer'), D = conteudo(c);
    for (const a of D[0].itens.slice(0, 4)) marcarAssunto(c, a.id, 2);
    marcarAssunto(c, D[1].itens[0].id, 1); DB.prog[0].due = hojeISO();
    registrarSessao({ c, d: D[0].id, a: D[0].itens[0].id, min: 45, q: 20, ac: 15 });
    DB.erros.push({ id: 'e1', p: u.id, c: c.id, d: D[0].id, a: D[0].itens[2].id, texto: 'Afirmação errada.', certo: 'O certo é o contrário.', motivo: 'leitura', em: Date.now(), cx: 0, due: hojeISO(), vezes: 0 });
    salvar(); render();
  });
  await a.page.waitForTimeout(700);
  return a;
}
export const TELAS = ['painel', 'edital', 'foco', 'erros', 'desempenho', 'radar', 'mais', 'ajustes'];
