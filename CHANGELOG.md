# Mudanças

Formato: versão, data e o que muda para quem usa. Versões no formato `maior.menor.correção`; enquanto a versão começar
com `0.`, o app está em fase de testes (rascunho).

## 1.20.5 · 2026-12-08

Kit Fácil 0.9.5: junta os três "0.9.4" publicados no mesmo dia (Conta Fácil 1.14.13, Elétrica Fácil 5.17.0 e Guitarra Fácil 0.13.0) e fica igual nos quatro apps. Para quem usa, o que muda além do que já veio na versão anterior:

- **Guias:** a barra de guias que não cabe esmaece a borda por onde continua e, ao abrir, rola até a guia escolhida.
- **Avaliação, Apagar tudo e Presente** sem "opcional" nem "se quiser"; **voltar** do aparelho com uma janela aberta fecha só a janela; botões de mais e menos com 44 px também em tela estreita; campo de dinheiro que respeita a seleção.

## 1.20.4 · 2026-12-08

Kit Fácil 0.9.4, vindo da auditoria do Guitarra Fácil (pedido do Bruno: "Faça todas as correções e melhorias apontadas"):

- **Ajustes:** o resumo de cada linha quebra a linha em vez de cortar com reticências em 320 e 390 px.
- **Guias:** a barra de guias que não cabe esmaece a borda por onde continua e, ao abrir, rola até a guia escolhida.

## 1.20.3 · 2026-12-08

O que ficou da auditoria de 1.20.1:

- **Relembrar:** tocou em Lembrei ou Ainda não sem querer? O aviso traz Desfazer, e o cartão volta para a resposta, com o dia e as medalhas como estavam.
- **Edital:** o destaque é o que você já fez ("2 assuntos concluídos, dos 128 do edital"), não a porcentagem. Sem nada concluído, a capa diz que o edital começa no primeiro capítulo, em vez de mostrar 0%. Em Mais, o Edital mostra os assuntos concluídos de cada concurso.
- **Discursiva:** "Enviar ao instrutor" abre a conversa do Estudo Fácil no projeto Integrador (antes, o Projeto antigo do app). O campo do texto tem 8 linhas e cabe na tela com o teclado aberto; cresce puxando o canto.
- **Sem internet:** a lei seca das próximas leituras é trazida logo depois de o app abrir, e fica guardada para quando o sinal cair.
- **Alvos de toque:** os botões em forma de link e o "Conferir no site oficial" das leis têm 44 px de altura.
- **Fonte:** se a fonte demorar a chegar, o app fica com a do aparelho, em vez de trocar de letra no meio da leitura.
- **Hoje:** "Primeiro dia de estudo", numa linha.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.20.2 · 2026-12-08

Kit Fácil 0.9.3 e Código 0.15.2, vindos da auditoria do Guitarra Fácil (pedido do Bruno: "Corrija os 3 pontos"):

- **Segmentos com 44 px de altura** (eram 40 px; o Código pede 44 px de alvo de toque). Muda em todas as telas que têm botões de escolha lado a lado.
- O Código e os Anexos só mudam no que é do Guitarra Fácil (fim do "em espera" e a cor de começar dele).

## 1.20.1 · 2026-12-08

Auditoria do banco de prompts (G-1 a G-11). O que estava errado foi corrigido na causa:

- **A festa do dia sumia num corte ao tocar em Continuar:** a animação de entrada, presa no fim, engolia a transição de saída. Agora ela sai em 600 ms, como as janelas.
- **A festa ainda mostrava "N dias seguidos!":** a sequência tinha saído de Hoje na 1.20.0, mas voltava na festa (e um dia parado fazia o número cair ali). Agora o título conta os dias de estudo, a conta que só sobe.
- **Níveis que comparavam com outros candidatos** ("Acima da média", "Nota de corte", "Entre os classificados", "Nome na lista") viraram "Marca-texto gasto", "Edital grifado", "Na ponta da língua" e "Caderno de ouro". "Faltam 120 pontos para…" virou "120 pontos até…".
- **Edital:** "Contagem: Faltam 97 dias" virou "Até a prova: 97 dias"; o aviso de edital ainda não publicado saiu da cor de alerta.
- **Hoje:** no primeiro uso, "Seu primeiro dia de estudo" em vez de "0 dias de estudo"; o dia de rotina que passou sem estudo não fica mais pintado de cinza: fica igual aos dias livres.
- **Desfazer um capítulo deixava a medalha e os pontos que ele tinha dado** (com zero capítulos, a medalha Capítulo I continuava na coleção). Agora sai tudo junto. Desfazer depois da meia-noite também volta o dia certo, sem duplicar o registro.
- **Apagar todos os dados deixava no aparelho as cópias do formato antigo**, com nome, dias e textos da discursiva. Agora saem também.
- **A página pedia os arquivos com ?v=1.19.0** desde a 1.19.1: o navegador podia juntar arquivo novo com antigo por alguns minutos depois de cada versão. Um teste agora cobra a versão em cada arquivo.
- **Relembrar:** a resposta, os botões e o trecho do capítulo aparecem crescendo (antes, num corte), e cada cartão entra como tela nova. O fim da rodada não diz mais "O outro volta amanhã" quando nenhum foi lembrado.
- **Movimento:** as setas de "Já passou" (Edital) e do sumário das leis giravam em 200 ms com a seção abrindo em 600 ms; agora vão juntas. A chama de Hoje balança duas vezes e para (antes, sem fim).
- **Textos:** a apresentação mostrava a semana começando no domingo (Hoje começa na segunda) e o campo do nome dizia "(opcional)"; a apresentação, a Rotina e a medalha Presença I diziam "a revisão dos cartões" em vez de "5 cartões"; Apostilas falava em "dois concursos" (são três). A Privacidade agora diz o caminho do texto da discursiva.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.20.0 · 2026-12-07

- **Dias de estudo no lugar da sequência:** Hoje mostra quantos dias de estudo você já tem, numa conta que só sobe. Um dia parado não apaga nada (decisão do Bruno, Regras, Art. 13).
- **Boas-vindas na volta:** depois de dois ou mais dias de rotina sem estudo, Hoje diz "Que bom ter você de volta" em vez de mostrar um número que caiu. O fim de semana livre não conta como ausência.
- **Semana:** o dia sem estudo fica neutro, sem escudo de folga. A janela do "?" explica a conta nova.
- **Medalhas da Chama:** continuam, pelo recorde de dias seguidos, que nunca diminui; a sequência deixou de aparecer na tela.

## 1.19.2 · 2026-12-07

Tom acolhedor em todo o app (nova regra: nada soa como cobrança, nota ou fracasso; o erro aparece como o próximo passo):

- **Relembrar:** o botão "Não lembrei" virou "Ainda não". O fim da rodada conta os cartões revisados e diz quantos você lembrou, em vez de "2 de 6".
- **Capítulo que volta à fila:** o aviso não fala mais em "mais da metade não foi lembrada"; diz que é uma releitura curta para firmar. Em Hoje, a linha se chama "Releitura para firmar".
- **Sequência:** o texto das folgas não pergunta "Faltou um dia?" nem diz "nenhuma folga guardada".
- **Hoje:** o aviso de data perto usa a faixa de informação, sem a cor de alerta.
- **Medalhas:** a que ainda não saiu diz "Ainda por vir", não "Falta ganhar". Resumo semanal: "A semana está só começando", não "Ainda em branco".
- **Discursiva:** o pedido de correção pede para começar pelo que o texto faz bem e terminar com um próximo passo; o aviso de limite de linhas sugere enxugar.

## 1.19.1 · 2026-12-03

- Kit Fácil 0.9.2 e Código 0.15.1 (pasta `comum/` igual à do Elétrica e do Conta): ao fechar uma janela, as caixas
  marcadas e o segmento escolhido não piscam mais desmarcados no primeiro quadro da saída.

## 1.19.0 · 2026-12-02

- **Edital do CONFEF no app:** Conselho Federal de Educação Física, Analista de Projetos (código 406), banca Instituto Quadrix, Edital nº 1 de 1º/12/2026. Prova objetiva e discursiva em 07/03/2027, de manhã, uma semana depois da do Cofen. Inscrições até 11/01/2027 (R$ 70,00, pagamento até 12/01).
- **Conferido no edital e no cronograma oficiais**, na página do concurso no Instituto Quadrix, em 02/12/2026: vagas, salário, requisito, número de itens por bloco, pontuação, notas mínimas, discursiva, objetos de avaliação e datas. O edital só dá o total de cada bloco (40, 30 e 50); a divisão por disciplina é estimativa do app. Não há prova de títulos.
- **O que os três cobram é o mesmo assunto:** Português, Raciocínio Lógico, Informática, gestão de projetos e administração ligam com o Cofen; LGPD, ética, acesso à informação, processo administrativo, improbidade e o art. 37 ligam com a ANPD e o Cofen. Um capítulo concluído conta em todos os editais que o cobram.
- **Disciplinas novas, só do CONFEF:** Legislação do Sistema CONFEF/CREFs (Lei 9.696/1998 e Regimento Interno), Indicadores e informações gerenciais, Pesquisa e avaliação de projetos, e Estruturação e financiamento de projetos. Ainda sem apostila.
- **Fila:** até a prova do Cofen, nada muda na frente; o que é só do CONFEF vem depois do resto do Cofen e antes da ANPD pura. Depois da prova do Cofen, o CONFEF puxa a fila.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.18.2 · 2026-12-01

Revisão de uso, tela a tela, no celular. O que estava mal encaixado foi corrigido na causa:

- **Hoje:** a semana vai de segunda a domingo, como o "Esta semana" logo abaixo e o Resumo semanal (antes começava no domingo e contava a partir de segunda). O fim de semana livre fica junto, no fim.
- **Hoje:** a linha dos cartões não diz mais "Comece por Relembrar" ao lado de um botão "Ler agora": chama-se "Cartões de hoje". O texto da sequência diz a regra de verdade: um capítulo ou 5 cartões fazem o dia valer (antes, "a revisão").
- **Leitura:** o tamanho da letra virou três "A" na linha da volta, e a barrinha de progresso virou um traço na borda da barra de cima. Antes os dois tomavam a primeira tela de cada capítulo; agora o texto começa logo abaixo do título.
- **Fundo:** saiu a pauta de caderno do fundo da tela, que aparecia só em pedaços nas margens, desalinhada do texto. O caderno continua na folha com a linha da margem.
- **Edital:** o botão "Marcar como resolvido" não fica mais colado no meio da frase; saíram as bolinhas coloridas das disciplinas, que não queriam dizer nada; a contagem não repete "estimativa" (a data da prova já diz).
- **Apostilas:** cada apostila mostra só o progresso, com a barrinha (antes repetia o número de capítulos duas vezes); a fila de disciplinas sem apostila é numerada, porque é uma ordem.
- **Fim do capítulo:** o atalho do Tec diz o que faz: abre o site, e o assunto se procura lá (antes prometia "questões deste assunto").
- **Discursiva:** a explicação dos temas do instrutor fica antes da lista, não depois.

Também: a resposta dos exercícios usava cores de um nome que não existe no app (ficava com a cor do texto); saíram 18 ícones que sobraram de telas removidas.

## 1.18.1 · 2026-11-27

- Em Hoje, o atalho da lei seca se chama "Lei seca do capítulo" (antes, "Lei seca, se quiser"): o texto diz o que vai ali, sem sugerir que é para deixar de lado.

Também: Código do Projeto Fácil 0.13.1 (saiu a comanda ao vivo do Código, dos Anexos e da regra do Firestore); a política de segurança de conteúdo (CSP) deixou de liberar o login do Firebase, que o app não usa, e ficou igual nos quatro apps; README com a versão certa e a linha das apostilas acertada.

## 1.18.0 · 2026-11-27

- **Apostila de Direito Constitucional:** 14 capítulos (os 9 assuntos da ANPD e os 5 que só o Cofen cobra), 83 cartões e 75 exercícios de fixação, já no padrão de um exemplo para cada conceito. Inclui o capítulo da proteção de dados como direito fundamental (Emenda 115/2022).
- **Tudo conferido no texto da Constituição que está no app** (cópia do Planalto de 16/11/2026): as 19 citações entre aspas são comparadas com esse texto por um teste. O texto já traz a Emenda 138, de 2025 (acumulação de cargo de professor com outro de qualquer natureza), e a Emenda 141, de 2026 (jornada de 40 horas semanais, com passagem por 42); a transição da Emenda 141 foi conferida por busca na web em 27/11/2026.
- **Lei seca de Direito Constitucional:** 11 capítulos ganharam a dose com o trecho da Constituição que explicam.
- **Direito Administrativo ampliado, depois da leitura do material de estudo do Bruno:** publicidade oficial sem promoção pessoal, continuidade e especialidade; sentidos de administração pública, outorga e delegação, tipos de órgão; ato simples, complexo e composto, espécies de ato, cassação, caducidade e contraposição, silêncio administrativo, função de fato; motivação por remissão a parecer; formas de provimento uma a uma, remoção e redistribuição; terceiro na improbidade e declaração de bens. A apostila passou de 83 para 91 cartões.
- **Um exemplo em cada conceito:** 29 itens de Direito Administrativo e 11 de LGPD que estavam sem exemplo ganharam um.
- **A fila segue a ordem combinada:** Português, Direito Administrativo, Direito Constitucional e LGPD.
- **Como o material do curso foi usado:** só como referência para a lista de conceitos; nada dele foi copiado.
- **Ainda faltam:** os três níveis por trecho; a segunda passada na LGPD (artigos deixados de fora); contratos e o resto do Cofen; o levantamento de provas do Instituto Quadrix.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.17.0 · 2026-11-27

- **Exercícios de fixação:** cada capítulo das três apostilas termina com pelo menos cinco exercícios (259 ao todo: 84 de Português, 80 de Direito Administrativo e 95 de LGPD). Você responde de cabeça e abre a resposta com um toque. Não valem ponto nem contam para o dia: servem para testar o que acabou de ler.
- **Português com um exemplo para cada conceito:** as listas de conectores, tipos de texto, orações, sinais de pontuação e figuras ganharam uma frase de exemplo em cada item.
- **Português ampliado, depois da leitura do material de estudo do Bruno:** intertextualidade; discurso direto, indireto e indireto livre; tipos de argumento, dedução e indução; fonemas, dígrafos, ditongos e hiatos; paralelismo; formas nominais; funções do "se" e do "que"; termos da oração; mais casos de vírgula, de concordância (inclusive do infinitivo e do verbo ser), de regência e de crase; próclise facultativa; nominalização; vícios de linguagem. A apostila passou de 84 para 102 cartões.
- **Como o material do curso foi usado:** só como referência, para conferir a lista de conceitos. Os textos, os exemplos e os exercícios foram escritos para o app; nada do material foi copiado para o repositório, que é público.
- **Formato das apostilas:** linha nova `x: enunciado :: resposta comentada`.
- **Ainda faltam:** conferir a lista de conceitos de Direito Administrativo e de LGPD com o mesmo material e completar os exemplos dessas duas; Direito Constitucional; os três níveis por trecho.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.16.0 · 2026-11-26

- **Apostila de Língua Portuguesa:** 15 capítulos (os 12 assuntos da ANPD e os 3 que só o Cofen cobra) e 84 cartões. Da interpretação de textos à redação oficial, com modelos de item de certo ou errado em cada capítulo.
- **Redação oficial conferida na fonte:** o capítulo segue a 3ª edição do Manual de Redação da Presidência da República (2018) e o Decreto 9.758/2019, lidos em 26/11/2026.
- **A fila começa por Português:** é a primeira disciplina da ordem combinada (o que serve aos dois concursos). Quem já começou Direito Administrativo continua de onde parou pelo botão de continuar a leitura ou pela tela Apostilas.
- **Capítulos só do Cofen:** a caixa da banca passa a se chamar "Como a banca cobra", porque a banca desse concurso é o Instituto Quadrix.
- **Sem lei seca nesta apostila:** Português não tem lei para acompanhar; o Manual de Redação não está nos textos do app.
- **Ainda faltam:** Direito Constitucional e as demais apostilas; a segunda passada na da LGPD; os três níveis por trecho, o levantamento de mais provas (Cebraspe e Instituto Quadrix) e as normas do Cofen, que dependem do computador do Bruno ligado.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o leitor de PDF (nada mudou nele).

## 1.15.1 · 2026-11-26

- **Apostila de Direito Administrativo sem internet:** o arquivo da apostila nova tinha ficado fora da lista que o app guarda no aparelho. Agora ela abre sem sinal, como a da LGPD.
- **Testes pulados nesta versão:** a varredura de acessibilidade e o leitor de PDF (nada mudou neles desde a 1.15.0, de hoje) e os testes do Kit.

## 1.15.0 · 2026-11-26

Rodada de revisão: o Claude usou o app como o Bruno usaria e corrigiu o que encontrou. Mais a segunda apostila.

- **Apostila de Direito Administrativo:** 16 capítulos (os 12 assuntos da ANPD e os 4 que só o Cofen cobra) e 83 cartões. Números, prazos e artigos conferidos nos textos das leis que estão no app. As decisões do STF sobre conselhos profissionais foram conferidas em 26/11/2026.
- **Lei seca do Direito Administrativo:** 11 capítulos ganharam dose de lei seca (Leis 9.784, 14.133, 8.112, 8.429, 12.846, 13.848, 14.129 e Constituição).
- **A lei seca não trava mais a fila:** depois de um capítulo, a leitura principal de Hoje é o capítulo seguinte. A lei seca aparece embaixo, como "Lei seca, se quiser", e só vira a principal quando não há capítulo a ler.
- **"Quero reler depois" não conclui o capítulo:** ele fica guardado na fila, não conta na cobertura do edital e os cartões só nascem no "Entendi". O dia vale do mesmo jeito.
- **Relembrar vem primeiro:** quando há cartões para o dia, Hoje sugere começar por eles.
- **O dia vale com 5 cartões:** não é mais preciso terminar a rodada. O app avisa na hora.
- **Números da rodada:** a tela diz quantos cartões há nesta rodada e quantos ficam para a próxima.
- **Listas com marcador** nos capítulos (estavam só recuadas).
- **Barrinha de progresso** na leitura do capítulo e da lei seca.
- **Tamanho da letra:** Normal, Grande ou Maior, escolhido na própria leitura e guardado no aparelho.
- **Fila em dia:** quando você já leu tudo o que foi escrito, Hoje diz isso e informa qual é a próxima apostila.
- **Data resolvida:** no Edital, a data que pede uma ação (inscrição, pagamento) pode ser marcada como resolvida; o aviso dela não aparece mais em Hoje.
- **Ainda faltam:** a apostila de Português; a segunda passada na da LGPD; os três níveis por trecho, o levantamento de mais provas e as normas do Cofen, que dependem do computador do Bruno ligado; temas de discursiva do Cofen, depois do levantamento de provas do Instituto Quadrix.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou).

## 1.14.0 · 2026-11-26

O app foi refeito no desenho combinado com o Bruno em 26/11/2026: estudar no caminho, pelo celular, sem relógio.

- **Hoje limpo:** a sequência, a semana, uma leitura sugerida e um botão. Sem relógio, porcentagem ou contagem regressiva. Uma data só aparece ali quando está a até 7 dias e pede uma ação, como o fim da inscrição.
- **Capítulo concluído é a unidade de estudo:** cada capítulo abre numa tela só dele. No fim: Entendi ou Quero reler depois. Em seguida vêm a lei seca do capítulo, o próximo capítulo e um atalho que só abre o Tec Concursos.
- **Continua de onde parou:** o app guarda o ponto em que a leitura ficou, e a tela Hoje oferece continuar.
- **Lei seca na fila:** depois do capítulo, uma dose só com os artigos daquele assunto, no texto do Planalto, sem alteração.
- **Relembrar:** cartões de conceito de cada capítulo voltam dias depois (1, 3, 7, 15, 30 e 60 dias). Frente pergunta, verso responde: Lembrei ou Não lembrei. Não são questões de banca.
- **Não lembrou?** O app abre na hora só o trecho do capítulo que responde, e o cartão volta no dia seguinte. O capítulo inteiro só volta à fila quando mais da metade dos cartões dele não foi lembrada.
- **Cartões da LGPD:** 103 cartões nos 19 capítulos, escritos com as palavras da apostila. Os números foram conferidos no texto da lei que está no app.
- **Sequência:** o dia vale com um capítulo concluído ou com a revisão dos cartões. Sábado e domingo são livres: não quebram e, com estudo, somam.
- **Fila de leitura:** primeiro o que serve aos dois concursos; depois contratos e o resto do Cofen; o que é só da ANPD, depois da prova do Cofen (28/02/2027).
- **Edital virou painel:** cobertura em porcentagem, contagem para cada prova e as datas importantes. É lá que os números ficam. O assunto estudado por outro material pode ser marcado à mão.
- **Resumo semanal:** o que você fez em cada semana (capítulos, cartões, doses de lei e dias). É registro, não é meta.
- **Medalhas e níveis refeitos:** 30 medalhas sobre dias seguidos, capítulos concluídos, conceitos lembrados e disciplina fechada. A medalha nova espera o fim da rodada de cartões.
- **Discursiva continua**, com o envio do texto para correção dentro dela. A tela Instrutor saiu.
- **Nova barra de baixo:** Hoje, Apostilas, Estudar (abre a leitura sugerida), Relembrar e Mais. Em Mais: Edital, Medalhas, Resumo semanal, Leis e Discursiva.
- **Ajustes:** as guias do app passam a ser Rotina (dias de estudo) e Medalhas e apresentação.
- **Saíram de vez:** cronômetro e modo foco, meta de tempo, meta de 50 questões, missões do dia, lançamento de acertos e erros, plano do dia por blocos, revisões de 1, 7 e 30 dias, a tela Evolução e as medalhas de horas, questões, acertos e simulados.
- **Dados de quem já usava:** vêm o nome, os capítulos já concluídos (com os cartões deles), os dias da sequência e os textos da discursiva. Sessões, tempo, medalhas antigas e respostas de questões não têm lugar no desenho novo; a cópia antiga fica guardada no aparelho.
- **App mais leve:** o código das questões, das telas gerais e do guia saiu do repositório (fica no histórico, commit `537c861`). A página carrega cerca de 285 KB a menos de código (de 507 KB para 221 KB, fora o Kit).
- **Ainda faltam:** as apostilas de Direito Administrativo e de Português; a segunda passada na da LGPD (os três níveis por trecho e os arts. 25, 30, 40, 55-L, 55-M e 60 a 65); e o levantamento de mais provas, que depende do computador do Bruno ligado.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou). Rodaram a verificação do padrão, os testes do app (reescritos para o desenho novo), a varredura de acessibilidade nos temas claro e escuro e o leitor de provas. O teste do guia saiu junto com o guia.

## 1.13.0 · 2026-11-26

- **Questões fora do app:** cadernos, treino, flashcards, desafio do dia e provas do Cebraspe saíram da tela. As questões são resolvidas no Tec Concursos; no app, a opção Questões abre o cronômetro, e você marca os acertos e os erros. O tempo continua contando no assunto e na meta do dia.
- **Nada foi apagado:** as respostas e o arquivo das provas continuam guardados no aparelho. As medalhas que dependiam das questões do app (desafio, combo, flashcards, blocos de prova e cadernos) saíram da coleção.
- **Apostilas:** teoria escrita pelo instrutor para quem nunca viu o assunto, voltada ao jeito de o Cebraspe cobrar. Cada capítulo traz explicação, exemplo, o trecho da lei, como a banca cobra, modelos de item certo e errado (só para ler) e o resumo para a prova.
- **Primeira apostila:** LGPD, com 19 capítulos, um por assunto do edital. Os números foram conferidos no texto da lei que está no app (Planalto, cópia de 16/11/2026).
- **Estudar, opção Teoria:** inicia a sessão e abre a apostila no capítulo do assunto. Sem apostila, usa o cronômetro.
- **Teoria concluída no capítulo:** o botão no fim de cada capítulo grifa o assunto e marca as revisões, com Desfazer.
- **Edital do Cofen:** Analista Técnico (código 406), banca Instituto Quadrix, prova em 28/02/2027. Entra ao lado do da ANPD, que continua sendo o foco.
- **Editais integrados:** 46 assuntos que os dois editais cobram são os mesmos (Português, Direito Administrativo, Constitucional, LGPD e LAI). O que você estuda neles conta para os dois.
- **Lei seca do Cofen:** os assuntos de contratos abrem a Lei 14.133/2021 no artigo certo; saúde e direitos sociais abrem a Constituição.
- **Hoje:** um cartão por concurso, com a contagem para a prova de cada um.
- **Nova barra de baixo:** Hoje, Apostilas, Estudar, Medalhas e Mais.
- **Ainda faltam:** as apostilas das outras disciplinas, e as normas próprias do Cofen (Lei 5.905/1973, Decreto 94.406/1987, três resoluções do Cofen, Declaração Universal e Convenção Americana de Direitos Humanos), que entram quando o computador do Bruno estiver ligado para copiar o texto oficial.
- **Atenção:** o edital do Cofen só dá o total de itens por bloco (40, 30 e 50). A divisão por disciplina é estimativa do app.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.12.1 · 2026-11-16

- **Correção:** o botão "Abrir arquivo das provas" sumia quando as provas antigas já estavam no aparelho. Agora fica sempre à vista, no fim de Cadernos.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado).

## 1.12.0 · 2026-11-16

- **Expansão massiva das provas do Cebraspe:** levantamento automático de 623 cadernos de 57 concursos (2023 a 2026). Entraram 234 cadernos de 46 concursos, com cerca de 4,7 mil questões oficiais de certo ou errado nas disciplinas do edital.
- **Como cada caderno entra:** o gabarito definitivo é lido por dois caminhos, que têm de concordar. Os itens são separados por disciplina pelas palavras do comando. Itens repetidos entre cadernos entram uma vez só.
- **O que ficou de fora:** provas de múltipla escolha, cadernos sem gabarito definitivo próprio, cadernos com menos de 8 itens do edital e itens de assuntos fora do edital.
- **Cadastro junto do texto:** gabarito e blocos de cada prova em lote viajam com o texto (ponte e arquivo das provas) e são conferidos pelo app antes de entrar.
- **Armazenamento:** o texto das provas passou para o IndexedDB do aparelho. Só fica guardado o texto dos itens do edital.
- **Cadernos:** as provas do Cebraspe foram para o fim da tela. Provas em lote que não estão no aparelho não aparecem na lista.
- **Atenção:** a separação por disciplina e assunto é automática e pode errar. Os itens das provas novas ainda não têm comentário.
- **Ferramenta nova:** `instrutor/levantamento.js` (fora do app).
- **Correção:** o `package-lock.json` trazia a versão de uma dependência trocada pela do app.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app, a acessibilidade e o leitor de provas.

## 1.11.0 · 2026-11-16

- **Estudar, opção Lei seca:** inicia a sessão e abre a lei do assunto, já no artigo certo (por exemplo, direitos do titular abre a LGPD no art. 17).
- **Estudar, opção Questões:** abre o caderno de questões no assunto escolhido.
- **Histórico só com sessão iniciada:** questão aberta pelo número, no caderno, é consulta. A resposta fica guardada na questão e no caderno, mas não cria sessão.
- **Ainda não entrou:** a opção Teoria abrir a apostila do assunto. As apostilas ainda não foram escritas; até lá, Teoria usa o cronômetro.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.10.0 · 2026-11-16

- **Abrir não é estudar:** abrir uma lei, ou abrir uma questão e sair sem responder, não cria sessão nem conta tempo.
- **Sessão na lei:** começa no botão "Estudar esta lei" e usa o cronômetro do app, no assunto da lei.
- **Uma sessão por vez:** com uma sessão em andamento, ler qualquer lei conta nela, e as questões resolvidas no meio entram só com as respostas. O tempo não é contado duas vezes.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.9.0 · 2026-11-16

- **Sumário em cada lei:** no alto do texto, com link rápido para livros, títulos, capítulos, seções e anexos, com o nome de cada parte.
- **Normas sem capítulos:** o sumário traz um atalho para cada artigo.
- **Botão Sumário:** aparece durante a leitura e leva de volta ao sumário.
- **O texto da lei não muda:** o sumário só aponta para ele.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.8.0 · 2026-11-16

- **Leis na íntegra:** 24 normas do edital dentro do app, em Mais → Leis, por disciplina: LGPD, Lei 15.352/2026, ECA Digital, Marco Civil, CDC, leis das agências, AIR, Liberdade Econômica, concorrência, processo administrativo, licitações, Lei 8.112, improbidade, Anticorrupção, Governo Digital, LAI, ética, governança e a Constituição.
- **Texto oficial, sem alteração:** copiado do texto compilado do Planalto, parágrafo a parágrafo, com link para conferir. O texto revogado aparece riscado, como lá, e dá para ocultar.
- **Tempo de leitura:** cada segundo com a lei aberta soma no assunto dela e na meta do dia. O relógio para quando o app sai da tela.
- **Ainda faltam** as resoluções e os guias da ANPD, que não estão no Planalto.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.7.3 · 2026-11-16

- **Texto de apoio:** abre inteiro, sem rolagem dentro da caixa. Fica logo abaixo do enunciado, que continua no alto da tela.
- **Botões de resposta:** acompanham a rolagem; Certo e Errado ficam sempre à mão.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.7.2 · 2026-11-16

- **Correção:** com o texto de apoio aberto, a tela da questão não rolava e o enunciado ficava cortado. Agora rola, e o enunciado aparece inteiro.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app e a varredura de acessibilidade.

## 1.7.1 · 2026-11-16

- **Plano de hoje:** quando uma disciplina tem menos questões que a sua parte da meta, as outras disciplinas do plano completam as 50.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os 23 testes do app e a varredura de acessibilidade.

## 1.7.0 · 2026-11-16

O app passa a funcionar como uma coisa só: plano, cadernos, provas, tempo e edital conversam.

- **Cadernos integrados:** a questão resolvida no plano de hoje, num treino ou em outro caderno aparece resolvida em todo caderno que a contém. O que você já tinha respondido entrou junto.
- **Cada questão de prova tem o seu assunto:** além da disciplina, a questão oficial é ligada ao assunto do edital. A ligação é automática, pelo comando e pelas palavras do item, e pode errar.
- **Tempo por questão:** cada segundo com a questão na tela soma no assunto dela e na meta do dia, mesmo sem responder. O relógio para quando o app sai da tela.
- **O treino não acaba no assunto:** esgotadas as questões, ele segue no próximo assunto da disciplina.
- **Meta de 50 questões por dia** (dá para mudar em Ajustes → Rotina e metas).
- **Plano de hoje do tamanho das missões:** as questões do plano somam a meta do dia, em pelo menos duas disciplinas.
- **Tempo em hh:mm:ss** em todo o app.
- **Texto de apoio:** rola dentro da própria caixa; aberto, não esconde mais o enunciado.
- **Selo "Feita por IA"** nas questões escritas pelo instrutor. As de prova mostram a banca, a prova e o item.
- **Saiu** a "Aula do assunto".
- **Ainda não entrou:** as leis na íntegra dentro do app e o tempo de leitura de PDF (dependem de trazer os textos oficiais do Planalto).
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os 23 testes do app, os 2 do leitor de prova e a varredura de acessibilidade.

## 1.6.0 · 2026-11-16

- **Três provas novas do Cebraspe:** ANTT 2024, conhecimentos básicos (todos os cargos) e específicos do cargo 1 (qualquer área) e do cargo 2 (Direito), com gabarito definitivo.
- **Mais 124 questões oficiais do seu edital:** Português, regulação, Administrativo, Constitucional, ética e LAI, concorrência, consumidor, crimes cibernéticos, Marco Civil, LGPD e inteligência artificial. São 259 no total.
- **Para resolvê-las no app:** abra o arquivo das provas atualizado, em Cadernos → Provas do Cebraspe.
- **Sem comentário, por enquanto:** os itens da ANTT mostram só o gabarito oficial.
- **Leitor de prova:** aceita cadernos com os itens mais espaçados que o texto de apoio, como os da ANTT.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os testes do app, os 2 do leitor de prova e a varredura de acessibilidade.

## 1.5.0 · 2026-11-16

- **Arquivo das provas:** leva as questões oficiais de um aparelho para outro, sem sincronização e sem passar pelo repositório.
- **Como usar:** em Cadernos → Provas do Cebraspe, toque em "Baixar arquivo das provas" no aparelho que já tem as questões. No outro, toque em "Abrir arquivo das provas" e escolha o arquivo.
- **Conferência:** o app só aceita prova cadastrada, com todos os itens do gabarito. O seu andamento não muda.
- **Testes pulados nesta versão:** os testes do Kit e o do guia (desligado). Rodaram a verificação do padrão, os 23 testes do app, os 2 do leitor de prova e a varredura de acessibilidade.

## 1.4.0 · 2026-11-16

As questões oficiais do Cebraspe passam a ser resolvidas dentro do app.

- **Provas viram cadernos:** em Cadernos, a seção Provas do Cebraspe traz um caderno por prova, só com os itens do seu edital.
- **Como na prova:** cada item aparece com o comando e, quando há, o texto de apoio. Depois da resposta vêm o gabarito definitivo e o comentário do instrutor, quando existe.
- **Por disciplina também:** o caderno da disciplina ganha as questões de prova, depois das questões do app.
- **Erros viram flashcard**, e as questões oficiais entram nos atalhos e nos cadernos que você monta.
- **Onde fica o texto:** só nos seus dados (e na sua sincronização criptografada). Não vai para o repositório do app.
- **Como chega:** pela ponte. O Claude lê o PDF oficial no seu navegador, numa página do site da banca, e entrega ao app. Você não precisa fazer nada.
- **Ficam de fora** os itens anulados e os que dependem de figura.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o do guia (desligado). Rodaram a verificação do padrão, os 23 testes do app, os 2 do leitor de prova e a varredura de acessibilidade.

## 1.3.0 · 2026-11-16

O app fica mais enxuto e passa a girar em torno de **cadernos de questões**, com todas as questões escritas dentro dele.

- **Cadernos de questões:** a tela nova, na barra de baixo. Há um caderno por disciplina, com as questões agrupadas por assunto.
- **Andamento próprio:** cada caderno lembra onde você parou. Dá para abrir qualquer questão pelo número, refazer só as erradas ou zerar as respostas.
- **Atalhos:** só as que errei, nunca resolvidas e o desafio do dia.
- **Meus cadernos:** monte o seu, escolhendo as disciplinas, o filtro e o tamanho.
- **Banco de questões:** de 63 para 220, agora nas doze disciplinas do plano. Todas escritas no app, com gabarito, comentário, fundamento e aula curta do assunto. Não são questões de prova.
- **App mais enxuto:** saíram da tela Concursos, Disciplinas, Simulados, Agenda e o guia. Voltam quando o app for aberto ao público.
- **Barra de baixo:** Hoje, Cadernos, Estudar, Medalhas e Mais. O edital foi para Mais.
- **Tela Hoje:** mostra o caderno em andamento, para continuar com um toque.
- **Medalhas:** duas novas, Caderno fechado e Caderno sob medida. A do guia fica guardada. São 111.
- **Correção:** a janela de medalha nova não abre mais por cima do treino; espera você sair.
- **Exceções registradas** (provisórias, no README): app sem guia (Código, Arts. 77 a 80) e funções gerais fora da tela.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou) e o teste do guia (o guia está desligado). Rodaram a verificação do padrão, os 22 testes do app e a varredura de acessibilidade (WCAG 2.2 AA), no claro e no escuro.

## 1.2.0 · 2026-11-16

O material do app passa a nascer das provas oficiais da banca: primeiro as provas, depois as questões e as apostilas.

- **Provas do Cebraspe:** quatro cadernos oficiais com gabarito definitivo: ANATEL 2024 e ANAC 2024 (conhecimentos básicos de especialista em regulação), ANM 2025 (conhecimentos gerais) e DATAPREV 2023 (segurança da informação e proteção de dados). São 220 itens; 140 servem para o edital da ANPD.
- **Só o que é do seu edital:** cada prova mostra os blocos que servem para a ANPD (Português, Inglês, regulação, Administrativo, Constitucional, ética, LGPD, direito digital e segurança) e lista à parte o que ficou de fora.
- **Folha de respostas:** o caderno abre no site do Cebraspe; no app você marca certo ou errado e corrige o bloco. A nota é a líquida da banca: errado desconta um ponto.
- **Comentário do instrutor** em 73 itens, com a base legal. Em qualquer item dá para perguntar ao instrutor.
- **Como a banca escreve:** sete armadilhas que se repetiram nessas provas, na tela Provas.
- **Discursiva:** três temas que o Cebraspe cobrou (LGPD na ANM, sandbox com IA na ANTT e requisição de dados na ANATEL) e três temas inéditos do instrutor para a ANPD. Cada tema tem os tópicos com pontuação, o que a banca espera e envio do texto para correção.
- **Seis itens novos de LGPD** no banco do app, feitos a partir das armadilhas vistas nas provas. São 63 itens.
- **Medalhas:** duas séries novas, Prova real e Redator. São 110 medalhas.
- **O que não entra:** o texto das provas não é copiado para o app. Ficam o endereço oficial, o gabarito e o comentário.
- **Ainda não entrou:** a prova da ANTT 2024, porque o gabarito definitivo não apareceu em endereço oficial alcançável.
- **Guia:** 27 passos; os novos mostram as provas e a discursiva.
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou). Rodaram a verificação do padrão, os 21 testes do app, o guia inteiro e a varredura de acessibilidade (WCAG 2.2 AA), no claro e no escuro.

## 1.1.0 · 2026-11-16

Começa a **fase de testes fechada**: o app passa a ser de uso exclusivo do Bruno e todo voltado ao concurso da ANPD
(exceção provisória ao Código, Art. 10, registrada no README).

- **Treino de questões no estilo Cebraspe:** itens de certo ou errado, um por vez, em tela cheia. Depois da resposta vêm o gabarito, o comentário, o fundamento legal e uma aula curta do assunto. No teclado, C e E respondem.
- **Banco de questões do app:** 57 itens inéditos da LGPD (três por assunto), escritos a partir da lei. Não são questões de prova.
- **Flashcards:** o item errado volta em 1, 3, 7, 15 e 30 dias. "Lembrei" adia; "Não lembrei" recomeça.
- **Desafio do dia:** dez itens sorteados, os mesmos em todos os aparelhos, com bônus de pontos. Acertos seguidos viram combo.
- **Perguntar ao instrutor:** o app copia a questão e a sua dúvida e abre o Claude. A resposta fica gravada junto da questão e na tela Instrutor, em Mais.
- **Medalhas:** eram 27 e agora são 103, em quatro metais (bronze, prata, ouro e diamante), com desenho novo: cada metal tem o seu contorno. Há séries (Chama, Resolvedor, Mira, Combo, Baralho, Grifo e outras) e uma medalha por disciplina.
- **Medalhas na barra de baixo:** Hoje, Plano, Estudar, Medalhas e Mais. A Evolução foi para Mais (no computador, continua no trilho). Com as medalhas desligadas, a Evolução volta para a barra.
- **Estudo por questões:** assunto com questões do app entra no plano do dia como treino. Respondeu todas, o assunto fica grifado e as revisões são marcadas. O cronômetro continua para lei seca, teoria e assuntos sem questões.
- **Pontos:** o acerto vale 2 (valia 1); há bônus de combo e do desafio do dia, e 2 pontos por flashcard revisto.
- **Banca do concurso da ANPD: Cebraspe** (despacho de 14/11/2026). A biblioteca ficou só com a ANPD; o edital da ABDI saiu.
- **Guia:** 25 passos; os novos mostram o treino, a aula, o instrutor, os flashcards, o desafio do dia e a tela Medalhas.
- **Por dentro:** a página pede para não entrar em buscadores (`noindex`). Os outros apps ainda listam o Estudo Fácil em "Outros apps da família": isso muda no Kit, pelo Integrador (PROPOSTA-PARA-O-INTEGRADOR.md, item 0).
- **Testes pulados nesta versão:** os testes do Kit (a pasta `comum/` não mudou). Rodaram a verificação do padrão, os 19 testes do app, o guia inteiro e a varredura de acessibilidade (WCAG 2.2 AA), no claro e no escuro.

## 1.0.0 · 2026-11-15

O Estudo Fácil foi refeito do zero, na vez dele de seguir o Conta Fácil (Código, Art. 93, § 2º). Nada da versão 0.x foi
mantido além da marca, do azul caneta e do marca-texto.

- **Cinco lugares:** Hoje, Plano, Estudar (no centro da barra), Evolução e Mais (Concursos, Disciplinas, Revisões, Simulados, Agenda, o guia e os Ajustes).
- **Plano de fábrica para a ANPD** (Especialista em Regulação de Proteção de Dados): 12 disciplinas, 119 assuntos, pesos estimados, três fases até a prova, semana modelo e fontes oficiais. O edital ainda não saiu (situação conferida em 15/11/2026): banca, itens, pesos e data da prova são estimativas e estão marcados assim no app. O edital da ABDI 2026 continua na biblioteca.
- **Sequência de dias:** cada dia com a meta batida (uma hora, de fábrica) aumenta a sequência. A cada 7 dias o app guarda uma folga (até 2), gasta sozinha se você faltar um dia. Dia de descanso da rotina não quebra a sequência.
- **Missões do dia:** tempo, questões e revisões (ou variar de disciplina). As três cumpridas fazem o dia perfeito.
- **Pontos, 10 níveis e 27 medalhas em 3D,** que giram com o dedo e com as setas do teclado. Dá para desligar nos Ajustes.
- **O edital vira caderno:** cada assunto tem um domínio de 0 a 4 (Novo, Começado, Estudado, Revisado, Dominado) e fica grifado conforme você estuda. A prontidão para a prova é a parte do edital já dominada, contando o peso de cada disciplina.
- **Modo foco em tela cheia:** cronômetro, acertos e erros, pausar e concluir. O foco pode ser recolhido sem parar o tempo. No fim, a festa mostra os pontos, o nível e as medalhas novas.
- **Revisões** em 1, 7 e 30 dias depois da teoria (ou os dias que você escolher). Revisão difícil volta em 2 dias.
- **Evolução:** prontidão por semana, constância (12 semanas), horas por semana, acertos por disciplina e totais.
- **Lançar estudo feito** sem o cronômetro, inclusive em dia que já passou.
- **Abertura** de quatro telas na primeira vez e **guia único**, de 19 passos, que faz cada ação numa demonstração que não grava nada.
- **Saíram:** a leitura de editais em PDF (reconhecia mal o conteúdo; agora se cola o conteúdo programático), a comparação entre editais e a janela a cada abertura.
- **Dados:** o formato mudou (versão 3) e os dados da 0.x não são trazidos (Código, Art. 32-A). A cópia antiga fica guardada no aparelho, na chave `estudofacil.db_antigo`. Na sincronização, o arquivo antigo da nuvem é substituído pelo novo.
- **Testes pulados nesta versão:** nenhum. Rodaram a verificação do padrão, os testes do Kit, os 16 do app, o guia inteiro e a varredura de acessibilidade (WCAG 2.2 AA), no claro e no escuro.

## 0.7.1 · 2026-11-15

- **Kit Fácil 0.9.0 (Código 0.9, Proposta 4 do Conta Fácil):** para quem usa este app, muda:
  - **Avaliação e feedback:** as duas opções ("Avaliar o app" e "Relatar um problema") são linhas com ícone, título, apoio e seta. Antes saíam amassadas, com borda de pílula e o apoio em negrito.
  - **Janelas sem "Fechar" sozinho no pé:** Avaliação e feedback, Sobre o aplicativo, Mensagem enviada e Mais fecham pelo X (Código, Art. 68, § 1º).
  - **"O que é enviado e para onde":** a linha abre com a seta do Kit.
- **Por dentro:** o CSS do Kit perdeu 184 regras repetidas (19 kB a menos), sem mudar o desenho, e a verificação passou a acusá-las. O guia único do Kit ganhou o que o Conta Fácil pediu (alvo à vista dentro da janela, janela aberta de um passo para o outro, destaque de área e tela cheia); este app passa a usá-lo na sua vez (Art. 93, § 2º).

## 0.7.0 · 2026-11-15

- **Kit Fácil 0.8.0 (Código 0.8, Proposta 3 do Conta Fácil):** para quem usa este app, muda:
  - **Puxar a janela:** no celular e no tablet, a janela tem uma barrinha no alto; puxe pelo cabeçalho para fechar, ou solte antes e ela volta. Arrastar no meio da janela não move mais a página por trás. O X e o Esc continuam.
  - **Teclado:** com o teclado aberto, o pé da janela se recolhe (nenhum botão sobe para cima dele) e o cursor só aparece com a janela parada.
  - **Excluir em vermelho:** os botões de perigo do Kit (como Restaurar padrões de fábrica e Desconectar) e toda confirmação que exclui, remove ou apaga são cheios e vermelhos, com texto branco. No modo escuro, antes o contraste era perto de 2,5:1; agora é 5,9:1.
  - **Janela que fecha:** com lista de escolha, data ou hora, a janela não dá mais um pulo para cima antes de descer.
  - **Avaliação:** em Relatar um problema, sem descrição o campo fica marcado, sem abrir o teclado sozinho.
- **Ainda não muda (a vez deste app, Art. 93, § 2º):** focos automáticos próprios do app em caixas de texto e botões de excluir próprios do app que não usam o Kit.

## 0.6.0 · 2026-11-15

- **Kit Fácil 0.7.0 (Código 0.7, Art. 93):** o Kit trouxe as peças do Conta Fácil. Para quem usa este app, muda:
  - **um relógio só:** tudo o que o Kit abre ou fecha dura 600 ms, na mesma curva (janelas, fundo escuro, seções, listas de escolha, calendário, relógio, avisos, troca de tela e de guia);
  - **janelas:** um mecanismo só para nascer, acompanhar o teclado, mudar de altura e trocar de janela; a janela que fecha desce pelo pé da tela e o fundo clareia junto; nenhuma janela abre com a caixa de texto selecionada;
  - **presente:** na barra de cima, o ícone de traço, da cor da nuvem e do balão (antes, o presente colorido que girava); a janela do apoio mostra o presente em 3D, que gira com o dedo, nas cores do app, e diz "É opcional: o Estudo Fácil continua igual para todos, com presente ou sem.";
  - **medidas:** cantos um pouco maiores (botões e campos 14 px, cartões 20 px, janelas 28 px) e barra de baixo mais baixa (54 px).
- **Contraste:** no cartão azul da tela Hoje, o link "Ajustar a rotina" estava azul sobre azul (contraste 1,2:1). Agora tem a cor do texto do cartão e fica sublinhado.
- **Ainda não muda (Art. 93, § 2º):** a navegação, o guia em níveis, a apresentação e o resto do desenho continuam os de antes até a vez deste app seguir o Conta Fácil (D14). A verificação do padrão avisa disso.

## 0.5.0 · 2026-11-12

- **Presente no lugar do chopp (Kit Fácil 0.6.0, Código 0.5):** o convite de apoio agora é "Gostando do app? Mande um presente para o criador!". O ícone é um presente colorido, em 3D, que dá uma volta quando o app abre e ao ser tocado; quem pede menos movimento no aparelho vê o presente parado. A janela do Pix e *Sobre o aplicativo* mostram o presente maior, com papel de bolinhas e laço.

## 0.4.0 · 2026-11-12

- **Guia completo ao vivo (Código, Arts. 77 e 78):** cada um dos 10 passos tem ação. A pessoa lê, toca em Mostrar e o app faz o passo na tela, trocando de tela pela barra de baixo (ou pelo "Mais"), como a pessoa faria. A demonstração usa uma cópia dos dados (ou o edital da ANPD, se o app estiver vazio) e não grava nada, nem na nuvem.
- **Plano começa pelo que mais vale:** as disciplinas avançam por igual; no empate, vai primeiro a que tem a maior fatia da nota. Antes, o desempate favorecia disciplinas com poucos assuntos (na ANPD, o plano começava por Microeconomia; agora começa pela LGPD).
- **Correção (Código, Art. 79):** com o guia aberto, o cronômetro em tela cheia ficava por cima do cartão do guia.

## 0.3.0 · 2026-11-12

- **Tela Hoje mais simples:** uma coluna só, com a contagem, o que estudar agora e o plano do dia. A meta de tempo fica dentro do plano. As próximas datas saem da tela (estão na Agenda) e os últimos 7 dias viram o link para o Desempenho.
- **Edital previsto da ANPD na biblioteca:** Especialista em Regulação de Proteção de Dados, com 12 disciplinas e 117 assuntos prováveis, pesos estimados, prova provisória em 18/04/2027 e um plano de estudos em três fases. Uma faixa avisa que o edital ainda não foi publicado.
- **Biblioteca com vários editais:** o app aceita mais de um edital pronto, com ou sem perfis.
- **Guia em dois níveis (Código, Art. 77):** Simplificado e Completo, no lugar de Essencial, Exploração e Completo.
- **Por dentro:** o `?v=` dos scripts volta a acompanhar a versão do app.

## 0.2.1 · 2026-11-11

- **Aviso rápido (Kit Fácil 0.5.0, Código 0.4):** o aviso com Desfazer não some enquanto tem o foco ou o ponteiro em cima; ao sair, a contagem recomeça.
- **Por dentro:** varredura automática de acessibilidade (WCAG 2.2 AA) e tela de 320 px nos testes.

## 0.2.0 · 2026-11-11

- **Janelas mais confortáveis (Kit Fácil 0.4.0, Código 0.3):** com o teclado aberto num campo de janela, no celular e no tablet, a janela fica acima do teclado; quando muda de lugar, desliza em 240 ms em vez de pular; o aviso rápido aparece acima dos botões do pé da janela aberta; a linha de apoio da janela vem abaixo do título.
- **Kit Fácil 0.4.0, peças novas para os próximos desenhos:** linha de adicionar no fim da lista, botão de fato (pago, feito) com Desfazer, item novo que a tela mostra e que pisca, carrossel de cartões, arrastar e soltar, texto só para leitor de tela e escala única de letras nas listas. Seções que abrem descontam o cabeçalho fixo do app.
- **Kit Fácil 0.2.0 e 0.3.0:** o app sai do Kit 0.1.0. No guia, o dedo fica na ponta direita dos campos de texto e o cartão não cobre a parte que a pessoa está conhecendo; o guia em vídeo do Kit fica disponível, mas o app continua com o guia em dois níveis.

## 0.1.0 · 2026-11-08

- **Recomeço da numeração:** o Estudo Fácil e o Kit Fácil recomeçam em 0.1.0, junto com o Código do Projeto Fácil 0.1 (rascunho). Tudo o que existia na 2.15.2 continua igual.
- **Segurança:** a política de segurança de conteúdo (CSP) não aceita mais script escrito dentro da página.
- **Kit Fácil 0.1.0:** teste das regras do Firestore no projeto de verdade (`npm run testar-regras`); verificação do padrão confere a CSP sem script dentro da página; Código e Anexos revisados (`comum/CODIGO.md` e `comum/ANEXOS.md`).
