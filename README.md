# Estudo Fácil

App de estudo para concursos, para celular, tablet e computador. Serve a qualquer concurso: cada
pessoa cadastra o seu. Funciona sem internet; com a conta Google, os estudos aparecem em todos os aparelhos.

A versão está no `package.json` · endereço: <https://brunodecastrosilva.github.io/estudo-facil/>

- **Painel:** meta do dia, próximo assunto, dias até a prova e progresso por disciplina.
- **Edital:** o conteúdo programático em assuntos para marcar, com revisão em 1, 7 e 30 dias. Entra colado,
  digitado ou por arquivo.
- **Foco:** 25 ou 50 minutos, ou tempo livre, por assunto.
- **Erros:** caderno que volta em 1, 3, 7, 15 e 30 dias.
- **Desempenho e Radar:** tempo e acertos por disciplina; inscrições, taxas e provas.
- **Perfis:** cada pessoa com os seus concursos, a sua meta e a sua cor.

Faz parte do **Projeto Fácil**, fora da família comercial, e segue o [Código do Projeto Fácil](comum/CODIGO.md).

## Arquivos

| Arquivo | O que tem |
|---|---|
| `dados.js` | motor: perfis, concursos, revisões, sessões, erros, datas e arquivos |
| `telas.js` | as telas e as janelas |
| `casca.js` | navegação, ações, Ajustes, apresentação e arranque |
| `conta.js` | entrada com o Google, sincronização, saída e exclusão da conta |
| `firestore.rules` | regra do banco publicada no Firebase, com a parte das avaliações de todos os apps |
| `leitor.js` | leitor do edital colado |
| `comum/` | Kit Fácil, igual em todos os apps; não se edita aqui |

## Peças do Kit trocadas neste app

O Código (Art. 14, § 2º) pede o registro. O Kit em `comum/` não mudou.

| Peça | O que muda | Por quê |
|---|---|---|
| Nuvem (sincronização pelo GitHub) | `conta.js` assume o botão, os textos dos Ajustes e o envio | o app tem entrada com o Google |
| Restaurar de fábrica | sai da conta antes de apagar o aparelho | para não apagar o que está na conta |
| Política de segurança da página | libera os endereços de entrada do Google e retira o do GitHub | a entrada precisa deles |

Na nuvem, cada conta tem um documento, `estudo/<conta>`, que só ela lê e grava. Os dados não vão cifrados pelo aparelho:
quem administra o projeto no Firebase consegue lê-los, e a tela de privacidade avisa.

## Desenvolvimento

`npm install`, `node comum/servidor.mjs` para abrir, `node comum/verificar.mjs` e `npm test` antes de publicar.
Tudo vai direto para a `main`. O app antigo está no histórico do Git, até a versão 1.20.5.
