# Caderno

Caderno de estudo e produtividade num app só: a rotina diária, o leitor de livros
(antigo INK), as aulas transcritas (antigo Caderno Inteligente), as notas ligadas
no espírito do GR Notes/Obsidian e o Escritor como editor de texto.

O visual é o do Escritor: Inter em tudo, papel branco, preenchimentos de meio tom,
o azul do Escritor como destaque, ícones Lucide (`js/icones.js`) e uma barra de
vidro no topo com as seções, **Ir para** (Ctrl+O) e **Foco**. No celular a barra
vira a barra de abas embaixo. **Aparência**: o botão de tema na barra abre um painel
com o tema (automático, claro ou escuro, em preto de verdade), a **cor de
destaque** (azul, índigo, violeta, rosa, vermelho, laranja, verde, petróleo,
grafite) e o **tom do fundo** (neutro, quente, frio). Fica gravado no aparelho
e é aplicado antes da primeira pintura; o leitor no tema Auto acompanha.
Todo controle de alternar (abas, segmentados, filtros) usa a mesma pílula que
desliza da barra (`js/pilula.js`). O app busca a versão nova na rede primeiro
e só usa a cópia guardada sem internet. A página usa até 1440 px de largura; campos e
botões têm uma altura só (`--ctl`, 40 px), seletores e buscas no mesmo desenho
(seta e lupa finas), e o leitor usa as mesmas peças do resto (barra, segmentados,
botões de ícone).

**PDF.** As páginas são desenhadas uma por vez, sempre a mais perto da tela
(depois de rolar rápido, a página onde você parou vem primeiro); a que sai da
tela no meio do desenho é cancelada, e o canvas descartado devolve a memória
na hora (no iPhone, a memória de canvas tem teto). A página atual sai de uma
busca binária nas posições, não de percorrer todas.

**Leve.** A posição de leitura (a cada página) grava no aparelho em até 2 s
e sincroniza em até 90 s, ou na hora ao fechar o livro ou sair do app; antes
cada página virada fazia uma sincronização completa, com um commit no
`caderno-dados`. O compactador (JSZip) só carrega ao importar EPUB no leitor
antigo ou exportar as notas. A Pintura do dia lê o acervo em blocos de 50
(`data/pinturas/`, gerados por `tools/pinturas.py`): ~35 KB por dia, não 307 KB. O motor de
leitura (`js/folio.js`, `js/pdf.js`, `js/traduzir.js`, ~85 KB) não entra na
abertura: carrega ao abrir ou importar um livro (`carregaMotor`, em `js/base.js`)
e, de folga, uns segundos depois de o Caderno abrir. Os outros arquivos ficam
na abertura porque se chamam entre si (o Hoje usa agenda, treinos e discoteca;
aulas, revisão e notas se usam umas às outras).

**Caderno pessoal.** Desde 27/11/2026 o Caderno é de uso só do dono: o link não
é divulgado e ninguém mais usa o app. O repositório continua público (por causa
do GitHub Pages), mas isso não impede guardar coisas pessoais: rotina, planos,
áreas, recursos, trilha, textos e o dia de início podem ficar no código ou no
estado (`state.perfil`, no aparelho, no Gist da sincronização e no backup), e
quem trabalha no app (inclusive o Claude) pode ler e alterar esses dados, o
Gist incluído, sem pedir licença por privacidade. Segredos continuam fora do
código: token do GitHub, senhas e chaves nunca entram no repositório (a exceção é o
token cifrado pela senha em `data/chave.json`, ver a sincronização abaixo). O convite
"Seu Caderno começa vazio" e as áreas genéricas (`AREAS_PADRAO`) ficam como
estão.

- **Agenda** (no topo do Hoje): os horários das tarefas da rotina (editáveis em
  Rotina → Editar rotina), mais os marcos que não são tarefa (Acordar, 5h30). Sem
  nenhuma tarefa com horário, vale `state.perfil.agenda` ou a lista `AGENDA` de
  `js/agenda.js`. Desde 06/12/2026 a rotina é a do ajuste `rotina-2026-12-06`
  (`js/ajustes.js`): terço todo dia, os estudos da semana e o Trabalho de segunda
  a sexta (10h30 às 21h30). Com `horarios-2026-12-06`, tudo tem horário: acorda
  às 5h30, estuda até as 8h45 e sai de casa às 10h. O bloco da hora atual fica em azul com "Agora" e os que já passaram
  ficam apagados; o destaque anda sozinho a cada minuto.
- **Páginas, progresso e tempo que se adaptam** (no leitor): o rodapé mostra
  a página e o total contados com a letra, as margens e a tela de agora
  (mudou a letra ou girou o celular, o total se refaz), quantas páginas
  faltam no capítulo e o tempo para acabar o livro no seu ritmo. Quando o
  EPUB traz a lista de páginas da edição impressa, aparece a página impressa.
  O ritmo é medido a cada página virada (saltos, pausas longas e aba
  escondida não contam), fica no livro e no geral de cada tipo de arquivo,
  sincroniza, e vale para as últimas ~4 h de leitura; no Aa, "Ritmo de
  leitura" diz quanto você lê em relação à média e tem Recomeçar
  (`Ritmo`, `Paginas` e `rodapeLeitura` em `js/leitor.js`). PDF: 90 s por
  página na média, ajustados ao seu ritmo.
- **Copiar e citar** (no leitor): o texto sai como se lê, com parágrafos
  separados, linhas emendadas e palavra partida no fim da linha inteira, pelo
  botão Copiar, pelo Ctrl+C e pelo Copiar do sistema, em EPUB, PDF e OCR.
  "Citar" copia entre aspas com autor, livro e página (ou capítulo). No menu do
  OCR, "Copiar o texto desta página".
- **Agenda em blocos**: cada horário é um bloco com a cor da área, a faixa e a
  duração; o de agora tem contorno e uma barra que enche, os que passaram ficam
  apagados, os longos (Trabalho) ocupam duas casas.
- **Arrastar na Agenda**: um bloco arrastado (mouse) ou segurado e arrastado
  (dedo) vai para antes ou depois de outro, e os horários do dia se refazem:
  cada tarefa mantém a duração e os intervalos ficam.
- **Cronômetro de tarefa**: ▶ numa tarefa do Hoje ou num bloco da Agenda conta o
  tempo (com pausa); a barra e o "12:03 de 25 min" acompanham, o título da aba
  mostra o relógio, e o tempo em andamento entra no progresso do dia. Uma tarefa
  por vez; marcar como feita registra os minutos reais. Fica no dia e sincroniza.
- **Caça-palavras** (`palavra/caca.html`) e **Cruzadas**
  (`palavra/cruzadas.html`), ao lado da Palavra no topo do jogo. Os dois
  dividem uma lista própria (`palavra/b-pt.json`, 640 palavras, e
  `palavra/b-en.json`, 697; cada linha é [palavra, classe, (tradução, no
  inglês,) pista, etimologia, exemplo]), de 3 a 10 letras, sem nenhuma
  resposta da Palavra. O dia pega 24 palavras seguidas de uma ordem
  embaralhada: 10 para o Caça e até 14 para as Cruzadas, sem repetir entre
  os dois; uma palavra só volta depois de uns 20 dias. Mexer na lista muda o
  sorteio, inclusive o de hoje. Os verbetes foram escritos de memória e
  passaram por conferência de formato, repetição e pista que entrega a
  resposta, **não por um dicionário etimológico**: ao achar um erro, corrija a
  linha no arquivo.
  - Caça: normal com 10 palavras numa grade 11 × 11, em todas as direções;
    fácil com 8, numa 10 × 10, em três; e pistas, com o significado no lugar da
    palavra. Arrastar, ou tocar na primeira e na última letra.
  - Cruzadas: 8 a 10 palavras, com a pista no significado. A grade é montada
    no aparelho (`montaCruz`, em `palavra/comum.js`), igual em todos no mesmo
    dia. Palavra certa fica verde, trava e mostra a etimologia; completa e
    errada, treme. **Dica** mostra a etimologia com a resposta escondida e, de
    novo, dá uma letra. Modo fácil dá a primeira letra de cada palavra; no
    inglês, as pistas podem ser a tradução em português.
  - Nos dois: cronômetro que só corre com a tela à vista, estatísticas do dia
    por idioma, **Outro** para mais grades fora das estatísticas, e os sons dos
    Ajustes da Palavra. Guardam em `caderno-caca` e `caderno-cruzadas`.
  - No Caderno, cada jogo é um quadro que fica aberto (`js/palavra.js`): trocar
    é só mostrar o outro, sem recarregar, e o que sai pausa. O Caderno reabre
    no último jogado; a tarefa Termo abre sempre a Palavra.
- **Palavra** (`palavra/`, botão de quadrados na barra e **Jogar** na tarefa
  Termo): o jogo diário de cinco letras do Caderno, em português e em inglês,
  nos modos solo (6 tentativas), dueto (7), quarteto (9) e sexteto (11). Uma
  partida por modo, por dia e por idioma; cada idioma tem lista e sorteio
  próprios (`palavra/pick.js`, o mesmo para todos os aparelhos). Só palavras
  de verdade: as respostas foram escolhidas à mão, sem onomatopeias, siglas,
  nomes próprios, plurais ou verbos conjugados, e os palpites também recusam
  onomatopeias (`palavra/a-pt.json` e `palavra/a-en.json`: as respostas, na ordem do sorteio, 13 KB, que bastam para desenhar a partida; `palavra/g-pt.txt` e `palavra/g-en.txt`: os palpites aceitos, numa linha só, 66 a 73 KB, que chegam logo depois sem segurar a tela e só são esperados no primeiro Enter; o caça-palavras nem os baixa). Estatísticas por modo e idioma (jogos,
  vitórias, sequência, melhor sequência, distribuição), modo difícil, alto
  contraste e só o teclado da tela. No fim, cada palavra traz significado,
  definição, etimologia e exemplo (`palavra/v-pt.json` e `palavra/v-en.json`, palavra → [classe, (tradução, no inglês,) significado, definição, etimologia, exemplo], escritos de
  18/12/2026 a 31/01/2027, 1.160 verbetes; os dias seguintes mostram "em
  preparação" até serem escritos). Palavra que escapou do filtro sai do
  sorteio pela lista `FORA` de `palavra/pick.js`, sem mexer nos outros dias. Usa a aparência do Caderno e guarda tudo em `caderno-palavra`,
  neste aparelho. Aberto sozinho (`palavra/index.html`), funciona igual.
  Cores do Termo, iguais com qualquer cor de destaque e nos dois temas:
  verde-azulado (#3aa394) no lugar certo, areia (#d3ad69) em outro lugar e
  quase preto (#312a2c) quando não está, com letra branca (no alto contraste,
  laranja e azul). Sons, em Ajustes, no desenho do som ambiente do Foco:
  Silêncio, Notas (só a música), Macio e Claro (também os cliques dos dois
  teclados mecânicos do Escritor), com volume. A música é sintetizada como
  marimba, com eco curto de sala: uma nota por casa revelada (verde subindo
  numa pentatônica, areia uma oitava abaixo, ausente um toque de madeira),
  arpejo ao vencer, descida ao perder, duas batidas de madeira na palavra
  recusada e duas notas a cada tabuleiro resolvido. No dueto, quarteto e
  sexteto, cada tecla com pista ganha uma faixinha no pé, um pedaço por
  tabuleiro na mesma disposição da tela; a tecla escurece inteira só quando
  a letra não está em nenhum tabuleiro aberto. A casa onde você
  está acende na cor de destaque, e a linha completa acende inteira. No fim da
  partida, ganha ou perdida, Verbetes e Estatísticas ficam embaixo dos
  tabuleiros, e a palavra revelada abre o próprio verbete.
  Leve de propósito: abre baixando só o idioma em uso (~35 KB comprimidos),
  o outro vem ao trocar, e os verbetes chegam de carona depois que o jogo
  está na tela. Cada letra digitada mexe só na linha em edição; tabuleiros e
  teclado são refeitos apenas quando um palpite é enviado.
- **Devocional e vídeo do dia**: o devocional de Edwards às 5h30, logo depois
  do terço, e um vídeo da playlist às 8h20, depois do Termo, um por dia, em ordem (66 em
  19/12, 67 em 20/12...), voltando ao primeiro depois do 84 (`videoDoDia` em
  `js/rotina.js`; ajuste `devocional-2026-12-18`).
- **Álbum do dia**: um álbum de música clássica por dia, todos os dias, da
  discoteca de `js/discoteca.js` (63 gravações de referência de todos os tipos),
  com links para o Spotify e o YouTube Music; a lista inteira está em Recursos.
- **Hoje**: a data como título, os dias numa navegação compacta (‹ Hoje ›) e o
  progresso do dia numa barra larga com os números ao lado (minutos feitos,
  restantes e tarefas). Tarefas do dia, diário (abre também no Escritor) e
  atalhos de estudo (revisar, continuar lendo, última aula, foco).
- **Foco** (na barra do topo ou no atalho do Hoje): Pomodoro (25 + 5, quatro
  ciclos com pausa longa), Foco profundo (50 + 10), Sessão longa (90), Livre
  (você escolhe os minutos) e Cronômetro. Intenção do bloco, ligação a uma
  tarefa de hoje, som ambiente gerado no aparelho (ruído marrom, rosa ou
  branco, com volume), sino entre as etapas e tela cheia. Na tela de foco:
  pausar (Espaço), +5 min, pular etapa, silenciar, encerrar e minimizar (Esc);
  minimizado, o tempo aparece no título da aba. Os minutos ficam no dia.
- **Ler**: EPUB, MOBI/AZW3, FB2, CBZ, PDF, TXT e Markdown.
  - **Motor**: os livros abrem no [foliate-js](https://github.com/johnfactotum/foliate-js)
    (MIT), o motor do Foliate (`js/folio.js`): o livro aparece como a editora o fez
    (capitulares, versaletes, epígrafes, recuos), com os seus ajustes por cima; notas
    de rodapé abrem numa janela; posição e marcações usam EPUB CFI. Livros
    importados antes dele seguem no leitor antigo até o arquivo ser adicionado de
    novo, e então posição e marcações migram sozinhas (reencontradas pelo texto).
    PDF no pdf.js 5 (Mozilla); TXT no leitor antigo.
    Markdown (.md, e o .txt que claramente é Markdown) vira livro em
    js/markdown.js, carregado só quando um chega: títulos com sumário
    aninhado (capítulo novo em cada título de topo quando o texto é longo;
    nota curta corre seguida), listas aninhadas e tarefas, citações e
    callouts do Obsidian, código, tabelas, negrito/itálico/tachado/realce,
    links (internos levam ao título), notas de rodapé em janela, [[ligações]]
    como texto, front matter (título e autor) e comentários ocultos.
    Imagens viram link (o livro funciona sem internet) e HTML solto não roda.
    Parágrafos de nota: sem recuo, com espaço entre eles.
  - **Passagem das páginas** (Aa): Deslizar, Esmaecer ou Direto, no EPUB, no
    leitor antigo e no PDF. O PDF tem também **Página: Rolagem contínua ou Uma
    por vez** (a página inteira na tela, virando para os lados).
  - Uma página por vez é o padrão. Em Aa → Página dá para escolher **duas lado a
    lado** (só em tela larga) ou **rolagem** contínua, e a largura da linha.
  - **Concluído**: no ⋯ do livro (ou no aviso que aparece ao chegar ao fim, ou
    em “Concluí este livro” no Continuar lendo, a partir de 90%), o livro ganha
    a data de conclusão (`b.fim`, sincronizado) e sai da estante: o botão
    “Concluídos · N”, ao lado de Adicionar livros, mostra só eles, com a conta do ano: selo com ✓ na capa e “Lido em
    21 de dez” embaixo (com o ano, se for de outro). Sai do Continuar lendo; reler
    não tira a marca, “Ler de novo” tira. A busca acha os dois.
  - Marcações em 6 cores e 4 estilos (marca-texto, sublinhado, ondulado, tachado).
    Com o mouse, clicar numa palavra a seleciona e abre o menu de marcar (o
    clique não vira a página: setas e roda viram); no celular, tocar nas
    laterais vira e segurar seleciona (`palavraEm`, em `js/leitor.js`).
    **Caneta** (barra do leitor, tecla M; ideia do Readest): ligada, o trecho
    é marcado assim que a seleção termina, com a última cor e o último estilo,
    sem menu; a bolinha no botão mostra a cor. Ajuste pelas alças ou pelo
    teclado mostra o menu, e clicar numa marcação abre as opções dela.
    O menu de marcar aparece assim que o dedo ou o mouse solta a seleção (com
    as alças do celular ou Shift+setas, depois de 260 ms sem mudança).
    Marcar por cima de marcações existentes junta tudo numa só, com a cor e o
    estilo novos (a mais antiga fica, com os cartões ligados a ela; as notas
    se somam), e o aviso tem Desfazer. No PDF, junta quando a seleção nova
    cobre as antigas ou cabe numa delas (aí só muda a cor). As marcações de
    cada livro ficam num índice que só se refaz quando alguma muda (`hlOf`),
    e no EPUB cada CFI é decodificado uma vez (`res` em `js/folio.js`).
    Um toque na cor marca; tocar numa marcação troca cor e estilo, abre a nota ou
    remove. Selecionar um trecho já marcado mostra **Remover**, que desmarca só
    aquele pedaço. Em Marcações: filtro por cor e “Remover…” (da cor, do capítulo
    ou do livro). Toda remoção tem **Desfazer**.
  - As cores podem ganhar sentido (Aa → “O que cada cor quer dizer”).
  - **Traduzir**: o trecho selecionado (com Ouvir, Copiar, Guardar na marcação e
    Cartão) ou a página inteira (aba Traduzir). No aparelho, sem mandar o texto
    para ninguém: o tradutor do Chrome, quando existe, e o **Bergamot** (MPL 2.0,
    o motor local do Firefox, `js/bergamot.mjs`) em qualquer navegador, com cada
    par de idiomas baixado uma vez. O idioma sai do franc (MIT). Online só para o
    que nenhum modelo local cobre (latim, japonês, chinês), e só se escolhido em
    Aa → Tradução: MyMemory, um servidor LibreTranslate seu ou o Google.
    Para prosa literária, Aa → Tradução → **Motor: Claude**, com a sua chave da API
    (fica só no aparelho): o trecho vai com o parágrafo em volta e o título do
    livro, e o Claude resolve quem fala, gênero e a quem pertence o quê
    (`js/claude.mjs`, SDK oficial em `vendor/`).
  - **Moldura do leitor** (pop-up com alfinete, como Vivaldi, Zen e Arc):
    Sumário, Marcações e Buscar (Ctrl+F) abrem num pop-up que desce do botão,
    sobre o texto, e fecha ao tocar fora, com Esc ou depois de pular para um
    trecho. O **alfinete** fixa o painel ao lado: ele empurra o texto, continua
    aberto entre um pulo e outro e volta fixo quando o livro reabre. A tradução
    usa o mesmo alfinete: solta, é uma janela de vidro que se arrasta; fixa,
    fica do outro lado do texto, mostrando a tradução em destaque e o original
    embaixo; acompanha a página quando você vira. O **Aa** desce do próprio botão,
    com os temas em amostras. No celular, lateral e Aa viram folhas que sobem de
    baixo e fecham no Voltar. Esc fecha o que estiver aberto.
  - Temas (Papel, Sépia, Noite, E-ink, Sol), fichamento e nota do livro.
- **OCR** (PDF escaneado): a página é lida numa imagem própria a ~300 DPI; quando
  o papel tem sombra (lombada, foto), a iluminação é igualada antes; linhas de
  lixo (sombra, borda, mancha) e fragmentos incertos saem do resultado. Medido
  num banco de três páginas: limpa 0%, baixa resolução 1,7%, com sombra de 15–20%
  para 1,4% de erro por caractere. "Ler o livro todo" passa o OCR em todas as
  páginas escaneadas, em segundo plano; os parágrafos são refeitos pela posição das palavras; copiar
  e traduzir mantêm os espaços e juntam a palavra partida no fim da linha. Aa →
  "Ler de novo esta página" refaz uma página lida antes. O OCR mora num ícone na
  barra do leitor de PDF (ao lado de Traduzir), que acende com um ponto azul
  quando a página na tela é escaneada e ainda não foi lida; dali saem "Ler esta
  página", "Ler de novo", "Ler sozinho" e o idioma.
- **Aulas**: grava pelo microfone ou pelo áudio de uma aba, transcreve no próprio aparelho
  (Whisper via transformers.js) e monta a ficha: resumo, pontos-chave, autores, obras,
  conceitos e perguntas de revisão.
- **Revisar**: cartões com lacunas ou pergunta e resposta, repetição espaçada.
- **Notas**: três abas.
  - **Notas** em Markdown que abrem no **Escritor** (`escrever/`): foco por frase,
    máquina de escrever, ortografia, revisão de estilo, classes gramaticais, exportar,
    pasta do Obsidian. `[[` liga a outra nota, a um livro ou a uma aula (com lista
    de sugestões); Ctrl+clique segue a ligação; ligação para nota que não existe
    cria a nota. `#etiquetas` agrupam. **Ligações** mostra quem cita a nota, o que
    ela cita e as marcações dos livros e aulas citados, com “Inserir”. Mudar o
    título atualiza as ligações nas outras notas.
  - **Diário**: o diário de cada dia da rotina.
  - **Marcações**: tudo o que foi marcado, com filtro por tipo, origem e cor; a busca
    procura também dentro das transcrições.
  - **Ctrl+O** (ou “Ir para…”) abre qualquer nota, livro, aula ou dia pelo nome.
  - Exporta um .zip pronto para o Obsidian (Notas/, Diário/, Marcações/).
- **Rotina**: semana, planos, recursos e progresso. Cada tarefa tem duração e,
  se quiser, **horário** de início (campo de relógio no Editar rotina; apague
  para tirar). As setas ↑ ↓ de cada linha mudam a ordem do dia: duas tarefas
  com horário trocam de lugar (cada uma mantém a duração, e o intervalo entre
  elas fica); sem horário, muda a posição em que aparecem no Hoje.
  Com horário, a tarefa entra na **Agenda** do Hoje e mostra a hora
  na lista (5h40 às 6h05…), na ordem do relógio, também na Semana.
  **Ajustes pessoais** (`js/ajustes.js`): mudanças de rotina pedidas pelo dono
  vêm no código e rodam uma vez, no primeiro aparelho que abrir o app (depois de
  mesclar com o Gist); a sincronização leva o resultado aos outros.
  Em 14/12 entraram assim os **planos do Caderno do site** (grbrands.com.br/caderno,
  em `data/rotina.json`): cada plano do site substitui o da mesma área, e as etapas
  já marcadas continuam marcadas; planos de áreas que o site não tem ficam.
  **Rotina do dono** (`data/rotina.json`): rotina, planos e perfil (áreas, textos,
  recursos) do Caderno do site, com o plano Programador Web sobre o currículo Full
  Stack do freeCodeCamp (v9). Entra sozinha num Caderno vazio; num que já tem
  rotina, só troca o plano de programação (se nenhuma etapa dele foi marcada) e
  põe o perfil se faltar. Roda uma vez (`state.semente`).

Funciona offline (service worker). Dados ficam no aparelho e sincronizam entre PC e
celular **com uma senha** (Ajustes → Sincronização, `js/nuvem.js`; a nuvem na barra
mostra o estado e leva até lá):

- **Rotina e estudo** (planos, diário, notas, marcações, cartões, aulas) vão para o
  mesmo repositório privado, em `estado/caderno.json` e `estado/estudo.json`
  (`js/rotina.js`). O Gist só vale para aparelho com o token antigo e é lido uma vez,
  na migração.
- **Arquivos**: livros (EPUB, PDF…), livros do leitor antigo e o áudio das aulas vão
  para o repositório privado `caderno-dados` (`livros/<id>.<ext>`,
  `livros/<id>.cont.json`, `aulas/<aula>/<ms>.<ext>`). Sobem em segundo plano depois
  de cada sincronização (até 45 MB por arquivo) e descem quando o livro ou o áudio é
  aberto num aparelho que não os tem. Livro ou aula apagados saem de lá também.
- **Senha**: o token do GitHub (fine-grained: repositórios `caderno` e `caderno-dados`
  com Contents de leitura e escrita; Gist não é preciso) fica cifrado em
  `data/chave.json` (AES-GCM, chave por PBKDF2-SHA256 com 600 mil voltas). É a única
  exceção à regra de segredos fora do código: o arquivo é público, mas sem a senha não
  serve para nada, e por isso ela tem no mínimo 12 caracteres. Num aparelho novo, só
  a senha; no que já sincroniza, "Trocar a senha" recifra o mesmo token e "Trocar o
  token" grava um token novo (quando o antigo vencer).
- Aparelho que ainda usa o token antigo (só Gist) continua funcionando e mostra
  "Proteger com senha", que migra sem perder nada.

O Escritor roda num iframe da mesma origem e fala com o Caderno por
`window.CadernoPonte` (`js/escrever.js` ↔ `escrever/ponte.js`). Aberto sozinho
(`escrever/index.html`), continua sendo o Escritor de sempre, com o texto no
localStorage.

Para trazer as aulas do Caderno Inteligente:
`python3 tools/exportar-transcrito.py ~/Downloads/Transcrito/backend/data/caderno.db aulas.json`
e depois Ajustes → Backup → Importar backup.

## Usabilidade (heurísticas de Nielsen)

- **Ajustes num lugar só** (`#ajustes`, engrenagem na barra): Aparência,
  Sincronização, Backup (exportar, importar, Caderno antigo), Atalhos e Sobre. O Aa
  do leitor continua no leitor, porque ali o ajuste é contextual.
- **Estado à vista**: a nuvem na barra mostra se está só no aparelho, sincronizado,
  sincronizando ou com erro; um clique leva aos Ajustes.
- **Desfazer no lugar de "Tem certeza?"**: apagar livro, aula, nota, cartão ou tarefa
  da rotina, e pausar um plano, acontece na hora com "Desfazer" no aviso
  (`apagarComDesfazer` em `js/base.js`). O que não tem volta (arquivo do livro, áudio
  da aula) só sai do aparelho depois do prazo.
- **Um vocabulário**: *Marcações* são os trechos marcados (livros e aulas); na aula,
  os pontos gravados com M são *Momentos*; a ficha tem *Pontos-chave*.
- **Textos de abertura** aparecem nas três primeiras visitas a cada tela e depois se
  recolhem num "?" ao lado do título.
- **Ir para (Ctrl+O)** também executa ações: foco, backup, tema, adicionar livros,
  sincronização, atalhos.
- **Tradução** lembra o idioma de destino por livro; num livro já no idioma de destino,
  escolhe outro sozinho e avisa.
- **Erros com saída**: OCR, download de livro e tradução dizem o que houve e oferecem
  "Tentar de novo" ou "Continuar".
- **Dock só de ícones**: toque longo mostra o nome da aba (sem abri-la).
- **Desempenho medido**: primeira pintura em 160–260 ms no celular com CPU 4× mais
  lenta; cerca de 173 KB de JS comprimido na primeira visita, depois do cache.

## Hoje

- **Cabeçalho** no desenho do Caderno original: "Hoje." grande, o anel do progresso do
  dia e quatro blocos (minutos concluídos, planejados, restantes e tarefas).
- **Álbum do dia** (`js/discoteca.js`) e **Pintura do dia**: uma obra do acervo do
  [Paints](https://grbrands.com.br/paints/), em domínio público ou licença aberta do
  Wikimedia Commons, com a música que o Paints põe junto. A cópia compacta fica em
  `data/pinturas.json`; para atualizar quando o acervo crescer:
  `python3 tools/pinturas.py`. A ordem é embaralhada uma vez (semente fixa): o mesmo
  dia dá a mesma obra em todo aparelho, e só se repete depois de passar por todas.
- **Agenda**: o que é agora, a linha do dia e o que vem depois. ‹ › no alto retrocedem
  e avançam de hora em hora; arrastar na linha (ou as setas do teclado) escolhe
  qualquer hora; Esc ou "Voltar para agora" volta. A grade que se arrasta para
  reorganizar o dia fica em "Todos os blocos".

- **Idiomas pelo Claude (15/12/2026)**: inglês, espanhol e chinês passam a ser estudados com o Claude, não mais no Busuu. O ajuste `idiomas-claude-2026-12-15` (`js/ajustes.js`) troca os nomes nas tarefas, nas etapas dos planos, no recurso e no conselho de idiomas, uma vez, sem mexer em horários, dias ou etapas já feitas; a semente (`data/rotina.json`) já vem assim.

- **Linux na rotina (15/12/2026)**: plano novo de Linux para power user no Fedora, com os objetivos do RHCSA como rumo (sete fases: terminal, Fedora por dentro, systemd, shell scripting, rede/SSH/containers, armazenamento e recuperação, RHCSA). "Linux · terminal" ter e qui às 8h20 (30 min) e "Linux · laboratório" sex às 8h (45 min), postas pelo ajuste `linux-2026-12-15` no primeiro horário livre a partir desses. O app passa a ler `data/rotina.json` sempre que houver ajuste pendente.

## Heurísticas, segunda rodada (15/12/2026)

Ponto de restauração antes desta rodada: commit `5ee839a`.

- **Hoje com papéis claros**: a Agenda mostra o tempo (o ▶ fica só no bloco Agora); a
  lista é onde se age, e a tarefa que está acontecendo ganha destaque e a etiqueta "Agora".
- **Dicas de primeira vez** (`dicaUmaVez` em `js/app.js`): um balão por gesto, uma vez só,
  perto do elemento (linha do dia, nuvem, Ctrl+O, dock, blocos, status dos planos).
- **Nuvem** no estado "só neste aparelho" vira nuvem com seta (enviar), não a riscada.
- **Status dos planos** com uma linha de explicação em cada opção; uma 3ª prioridade gera
  um lembrete (não é proibida).
- **Foco** com um nome só ("Começar um bloco", o modo como detalhe).
- **Anel do Hoje** leva ao Progresso e mostra a sequência de dias.

## Uso, terceira rodada (15/12/2026)

- **Fechar o dia**: depois do último bloco com horário (ou às 22h), o Hoje mostra as
  tarefas sem marcar, cada uma com "Fiz"; "Fechar o dia" encerra e para cronômetros
  abertos. Na manhã seguinte, até o meio-dia, "Ontem ficou em aberto" faz o mesmo.
- **Cronômetro** que chega ao fim do bloco ainda rodando avisa uma vez, com "Concluir".
- **Desmarcar** uma tarefa feita oferece Desfazer (com os minutos cronometrados).
- **Ctrl+O** acha também o texto das marcações e abre o trecho no lugar exato.
- **Tarefa de agora**: ação no Ctrl+O e atalho do app instalado (`?acao=agora`);
  os atalhos do ícone também levam a Ler e Revisar.
