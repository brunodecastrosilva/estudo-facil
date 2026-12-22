/* Estudo Fácil · apoio dos testes: um concurso inventado, um perfil de exemplo e o Google de mentira (login e banco). */
import { aparelho } from '../comum/testes/ambiente.mjs';
export const HOJE = '2026-12-22';
export const EDITAL = `CONHECIMENTOS BÁSICOS
LÍNGUA PORTUGUESA: 1 Compreensão de textos. 2 Ortografia oficial. 3 Coesão textual. 3.1 Conectores. 3.2 Tempos verbais. 4 Pontuação. 5 Crase.
ÉTICA NO SERVIÇO PÚBLICO: 1 Ética e moral. 2 Conflito de interesses.
CONHECIMENTOS ESPECÍFICOS
PSICOLOGIA ORGANIZACIONAL: 1 Clima e cultura. 2 Seleção de pessoas. 2.1 Entrevista. 2.2 Dinâmica de grupo. 3 Saúde do trabalhador.`;
export const CONCURSO = { sigla: 'Exemplo', cargo: 'Psicólogo', banca: 'Banca', site: 'https://exemplo.org/concurso', certoErrado: true, total: 120, minimo: 36, notas: '', datas: [
  { id: 'insc', tipo: 'inscricao', titulo: 'Inscrições', ini: '2026-12-28', fim: '2027-01-25' }, { id: 'taxa', tipo: 'taxa', titulo: 'Último dia para pagar a taxa', ini: '2027-02-19', nota: 'R$ 90,00' }, { id: 'prova', tipo: 'prova', titulo: 'Prova', ini: '2027-04-18' }] };
export async function abrir(amb, { exemplo = true, w = 390, h = 844, google, caminho = '', ...o } = {}) {
  const a = await aparelho(amb, { viewport: { width: w, height: h }, caminho: '?hoje=' + HOJE + caminho, ...o });
  if (google) { await google.ligar(a.ctx); }
  await a.page.emulateMedia({ reducedMotion: 'reduce' });
  if (exemplo) await a.page.evaluate(([dados, edital]) => {
    const u = criarPerfil('Pessoa', 'violeta', 120); criarPerfil('Outra', 'rosa'); LS.set('perfil', u.id);
    const c = criarConcurso(dados); juntarEdital(c, LeitorEdital.ler(edital)); const D = conteudo(c);
    for (const a of D[0].itens.slice(0, 4)) marcarAssunto(c, a.id, 2);
    marcarAssunto(c, D[1].itens[0].id, 1); DB.prog[0].due = hojeISO();
    registrarSessao({ c, d: D[0].id, a: D[0].itens[0].id, min: 45, q: 20, ac: 15 });
    DB.erros.push({ id: 'e1', p: u.id, c: c.id, d: D[0].id, a: D[0].itens[2].id, texto: 'Afirmação errada.', certo: 'O certo é o contrário.', motivo: 'leitura', em: Date.now(), cx: 0, due: hojeISO(), vezes: 0 });
    salvar(); render();
  }, [CONCURSO, EDITAL]);
  await a.page.waitForTimeout(700);
  return a;
}
export const TELAS = ['painel', 'edital', 'foco', 'erros', 'desempenho', 'radar', 'mais', 'ajustes'];

/* Google de mentira: a biblioteca do login (gstatic) e o banco, que repete a regra de firestore.rules */
export function googleFalso() {
  const g = { docs: new Map(), fora: false, conta: { uid: 'u1', displayName: 'Pessoa Teste', email: 'pessoa@exemplo.org' }, pedidos: 0, seq: 0 };
  const AUTH = `const K='google-teste';const mk=u=>u&&({...u,getIdToken:async()=>'ficha-'+u.uid});let L=[];
    const auth={languageCode:'',currentUser:mk(JSON.parse(localStorage.getItem(K)||'null')),authStateReady:async()=>{}};const muda=u=>{auth.currentUser=mk(u);u?localStorage.setItem(K,JSON.stringify(u)):localStorage.removeItem(K);L.forEach(f=>f(auth.currentUser))};
    export const getAuth=()=>auth;export const onAuthStateChanged=(a,f)=>{L.push(f);f(auth.currentUser)};export class GoogleAuthProvider{setCustomParameters(){}}
    export const signInWithPopup=async()=>{const u=await(await fetch('https://www.gstatic.com/firebasejs/quem')).json();if(!u)throw Object.assign(new Error('x'),{code:'auth/popup-closed-by-user'});muda(u);return{user:auth.currentUser}};
    export const reauthenticateWithPopup=signInWithPopup;export const signOut=async()=>muda(null);export const deleteUser=async()=>muda(null);`;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,PATCH,DELETE' };
  g.ligar = async ctx => {
    await ctx.route('https://www.gstatic.com/firebasejs/**', r => { const u = r.request().url(); if (g.fora) return r.abort('internetdisconnected'); const js = body => r.fulfill({ headers: cors, contentType: 'text/javascript', body });
      if (u.endsWith('/quem')) return r.fulfill({ headers: cors, contentType: 'application/json', body: JSON.stringify(g.conta) });
      if (u.includes('firebase-auth')) return js(AUTH); if (u.includes('app-check')) return js("export class ReCaptchaEnterpriseProvider{};export const initializeAppCheck=()=>({});export const getToken=async()=>({token:'cracha'})"); return js('export const initializeApp=()=>({})'); });
    await ctx.route('https://firestore.googleapis.com/**', async r => {
      const q = r.request(), m = q.method(); if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); if (g.fora) return r.abort('internetdisconnected'); g.pedidos++;
      const u = new URL(q.url()), id = u.pathname.split('/').pop(), H = q.headers(), jr = (s, o) => r.fulfill({ status: s, headers: cors, contentType: 'application/json', body: JSON.stringify(o) });
      if (H['x-firebase-appcheck'] !== 'cracha' || H.authorization !== 'Bearer ficha-' + id) return jr(403, { error: { status: 'PERMISSION_DENIED' } });
      const d = g.docs.get(id); if (m === 'GET') return d ? jr(200, d) : jr(404, { error: { status: 'NOT_FOUND' } }); if (m === 'DELETE') { g.docs.delete(id); return jr(200, {}); }
      const f = JSON.parse(q.postData()).fields; if (Object.keys(f).sort().join() !== 'dados,em,esquema,z' || Buffer.from(f.dados.bytesValue, 'base64').length > 1e6) return jr(403, { error: { status: 'PERMISSION_DENIED' } });
      const ut = u.searchParams.get('currentDocument.updateTime'), ex = u.searchParams.get('currentDocument.exists'); if (ex === 'false' ? d : ut !== (d || {}).updateTime) return jr(400, { error: { status: 'FAILED_PRECONDITION' } });
      const n = { fields: f, updateTime: `2026-12-22T00:00:00.${String(++g.seq).padStart(6, '0')}Z` }; g.docs.set(id, n); return jr(200, n);
    });
  };
  return g;
}
