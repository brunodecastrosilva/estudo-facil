/* Estudo Fácil · leitor de edital: transforma o conteúdo programático colado em disciplinas, blocos e assuntos.
   Roda todo no aparelho. É o mesmo leitor que montou os editais da biblioteca (ferramentas/montar-editais.mjs).
   Resultado: [{ nome, grupo, blocos: [{ n, t, itens: [{ n, t }] }] }]. O bloco é o item "5" do edital; os itens são
   "5.1", "5.2"… Bloco sem subitens é ele mesmo um assunto. */
"use strict";
(function (raiz) {
  // palavras que ficam em maiúsculas ou minúsculas ao passar o nome da disciplina para a caixa comum
  const SIGLAS = new Set(['TI', 'LGPD', 'ECA', 'SUS', 'CLT', 'APIS', 'II', 'III', 'IV', 'V', 'RH', 'AFO', 'IA']);
  const MIUDAS = new Set(['e', 'de', 'da', 'do', 'das', 'dos', 'a', 'o', 'as', 'os', 'em', 'no', 'na', 'nos', 'nas', 'à', 'ao', 'para', 'com', 'por']);
  const PROPRIOS = { portuguesa: 'Portuguesa', brasil: 'Brasil', federal: 'Federal' };
  function nomeComum(s) {
    const t = s.replace(/\s+/g, ' ').trim();
    if (t !== t.toLocaleUpperCase('pt-BR')) return t;
    return t.split(' ').map((p, i) => {
      const nu = p.replace(/[^\p{L}]/gu, '');
      if (SIGLAS.has(nu)) return nu === 'APIS' ? p.replace('APIS', 'APIs') : p;
      const m = p.toLocaleLowerCase('pt-BR'), base = m.replace(/[^\p{L}]/gu, '');
      if (PROPRIOS[base]) return m.replace(base, PROPRIOS[base]);
      if (i && MIUDAS.has(base)) return m;
      return i ? m : m.replace(/\p{L}/u, c => c.toLocaleUpperCase('pt-BR'));
    }).join(' ');
  }
  // junta as linhas do PDF: hifenização de fim de linha ("jurídico-\nadministrativo") e quebras no meio da frase
  const juntar = s => String(s || '').replace(/([\p{Lu}]{2,})s(?=\s+[\p{Lu}]\b|\s+[\p{Lu}]{2,})/gu, '$1S').replace(/\r/g, '').replace(/\u00ad/g, '').replace(/([\p{L}])-\n\s*([\p{L}])/gu, '$1-$2').replace(/\s*\n\s*/g, '\n').replace(/[ \t\f]+/g, ' ');
  const limpar = s => s.replace(/\s+/g, ' ').replace(/^[\s.;:–-]+/, '').replace(/[\s.;:,]+$/, '').trim();

  /* separa "1 Aaa. 1.1 Bbb. 2 Ccc" nos itens numerados. Só vale como número de item o que vem no começo ou depois de
     pontuação e continua a contagem: "Lei nº 13.709/2018" e "arts. 20 a 30" ficam no texto. */
  function numerados(texto) {
    const re = /(^|[.;:)”"]\s+|\s[–-]\s+)(\d{1,2}(?:\.\d{1,2}){0,3})\.?\s+(?=["“(]?[\p{L}\d])/gu;
    const cortes = []; let topo = 0, m;
    while ((m = re.exec(texto))) {
      const antes = texto.slice(Math.max(0, m.index - 12), m.index + m[1].length), ps = m[2].split('.').map(Number);
      re.lastIndex = m.index + m[0].length - 1;
      if (/\b(arts?|n|nº|incs?|cap|pág|p|v|ex|al)\.\s*$/i.test(antes)) continue;
      const ultimo = cortes[cortes.length - 1];
      if (ps.length === 1) { if (ps[0] !== topo + 1 && !(ps[0] > topo && ps[0] <= topo + 2 && topo)) continue; topo = ps[0]; }
      else { if (!topo && ps[0] !== 1) continue; if (ps[0] > topo + 1) continue; if (ps[0] === topo + 1) topo = ps[0];
        else if (ultimo && ps[0] === topo && ps.length === ultimo.ps.length && ps[ps.length - 1] <= ultimo.ps[ultimo.ps.length - 1]) continue; }
      cortes.push({ ps, n: m[2], ini: m.index + m[1].length, txt: m.index + m[0].length });
    }
    return { antes: cortes.length ? texto.slice(0, cortes[0].ini) : texto, itens: cortes.map((c, i) => ({ ps: c.ps, n: c.n, t: limpar(texto.slice(c.txt, i + 1 < cortes.length ? cortes[i + 1].ini : undefined)) })).filter(x => x.t) };
  }
  const TEM_MATERIA = /\b(Leis?|Decretos?|Decreto-Lei|Resolução|Enunciado|Emenda|Súmulas?)\b.*\d|:\s/;
  function blocosDe(texto) {
    const { antes, itens } = numerados(texto);
    if (itens.length < 2) { // sem numeração: um assunto por frase ou por ponto e vírgula
      const L = texto.split(/(?:;|\.(?=\s+\p{Lu})|\n)/u).map(limpar).filter(x => x.length > 2);
      return L.map((t, i) => ({ n: String(i + 1), t, itens: [] }));
    }
    const out = [];
    if (limpar(antes).length > 3) out.push({ n: '0', t: limpar(antes), itens: [] });
    for (const x of itens) {
      if (x.ps.length === 1) out.push({ n: x.n, t: x.t, itens: [] });
      else {
        let b = out[out.length - 1];
        if (!b) out.push(b = { n: String(x.ps[0]), t: '', itens: [] });
        // "2 … 1.6 …": numeração trocada no próprio edital; o item entra como assunto solto, com o número dele
        if (Number(b.n) !== x.ps[0]) out.push({ n: x.n, t: x.t, itens: [] });
        else b.itens.push({ n: x.n, t: x.t });
      }
    }
    // o título do bloco que já traz matéria própria (uma lei, uma lista depois de dois-pontos) também é assunto
    for (const b of out) if (b.itens.length && TEM_MATERIA.test(b.t)) b.itens.unshift({ n: b.n, t: b.t });
    return out;
  }
  // começo de disciplina: um trecho em maiúsculas (de 2 letras ou mais) seguido de dois-pontos ou de ponto
  const DISC = /(^|\n|[.;]\s)((?:NOÇÕES DE |DIREITO |LÍNGUA )?[\p{Lu}][\p{Lu}\d ,ºª/()\n–-]{3,220}?[\p{Lu})])\s?[:.](?=\s)/gu;
  const GRUPO = /CONHECIMENTOS?\s+(B[ÁA]SICOS|GERAIS|ESPEC[ÍI]FICOS|COMPLEMENTARES)/i;
  function ler(texto) {
    const t = juntar(texto).trim(); if (!t) return [];
    const marcas = []; let m; DISC.lastIndex = 0;
    while ((m = DISC.exec(t))) {
      let nome = m[2].replace(/\s+/g, ' ').trim(); const ini = m.index + m[1].length, fim = m.index + m[0].length;
      const letras = nome.replace(/[^\p{L}]/gu, ''); if (letras.length < 4) continue;
      marcas.push({ nome, ini, fim });
    }
    const out = []; let grupo = '';
    const olharGrupo = trecho => { let g, ult = null; const re = new RegExp(GRUPO.source, 'gi'); while ((g = re.exec(trecho))) ult = g[1]; if (ult) grupo = /esp/i.test(ult) ? 'Específicos' : /comp/i.test(ult) ? 'Complementares' : 'Básicos'; };
    if (!marcas.length) { const b = blocosDe(t.replace(/\n/g, ' ')); return b.length ? [{ nome: 'Conteúdo', grupo: '', blocos: b }] : []; }
    olharGrupo(t.slice(0, marcas[0].ini));
    marcas.forEach((x, i) => {
      const corpo = t.slice(x.fim, i + 1 < marcas.length ? marcas[i + 1].ini : undefined);
      let nome = x.nome; const g = nome.match(GRUPO);
      if (g) { olharGrupo(nome); nome = nome.replace(/^.*?CONHECIMENTOS?\s+(B[ÁA]SICOS|GERAIS|ESPEC[ÍI]FICOS|COMPLEMENTARES)[\s:–-]*/i, ''); }
      const semGrupo = corpo.replace(/\n[\d.]*\s*CONHECIMENTOS?\s+(B[ÁA]SICOS|GERAIS|ESPEC[ÍI]FICOS|COMPLEMENTARES)[^\n]*(?=\n|$)/gi, '\n');
      const blocos = nome && limpar(semGrupo) ? blocosDe(semGrupo.replace(/\n/g, ' ').trim()) : [];
      if (blocos.length) out.push({ nome: nomeComum(nome), grupo, blocos });
      olharGrupo(corpo);
    });
    return out;
  }
  raiz.LeitorEdital = { ler, nomeComum };
})(typeof globalThis !== 'undefined' ? globalThis : this);
