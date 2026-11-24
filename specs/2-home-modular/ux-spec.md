# UX spec: Home modular

**Produto**: Fashion Retail App

**Codinome**: vitrine

**Spec de produto**: [specs/2-home-modular/spec.md](spec.md)

**Issue**: #2

**Created**: 2026-11-24

**Status**: Rascunho

<!--
Desenho da experiência. Preenchido em português.
Decisões aprovadas por Tiago em 24/11/2026 estão aplicadas. Nenhuma delas é reaberta.
O que a spec de produto não fechou continua em NEEDS CLARIFICATION.
Não cita marca, código, dado ou documento interno de terceiros.
Referência permitida: comportamento observável publicamente em apps de varejo de moda.
-->

Este desenho cobre a home modular no telefone, em retrato, em pt-BR, e os dois destinos simples que a spec de produto pede: a PDP simples e a PLP simples. Faixa informativa e destaque de coleção ficam descritos para o próximo corte e fora do aceite desta issue. A spec técnica (`plan.md`) e o código ficam fora deste arquivo.

O tom das frases é direto: diz o que aconteceu e o que fazer agora. Tiago manteve esse tom em 24/11/2026.

## Personas e jobs-to-be-done

Ninguém entrevistou essas pessoas. As três são hipótese.

### Marina *(hipótese)*

- **Situação:** no celular, em retrato, entre uma tarefa e outra, abre o app para ver a campanha da semana e uma peça.
- **Job:** Quando abro o app, quero ver a oferta, a campanha e as peças no lugar, para escolher uma sem procurar em menu.
- **O que atrapalha hoje:** uma home que pula enquanto carrega, ou que perde o ponto da rolagem quando ela volta de uma peça.

### Caio *(hipótese)*

- **Situação:** usa leitor de tela, texto ampliado ou redução de movimento no mesmo celular.
- **Job:** Quando percorro a home, quero ouvir nome, preço e posição na fileira, e avançar com um toque, para chegar na peça sem arrastar.
- **O que atrapalha hoje:** carrossel que só anda no gesto de arrastar, e desconto que só aparece como cor.

### Renata *(hipótese)*

- **Situação:** publica a ordem e a presença dos módulos num JSON, por pull request, sem instalar uma versão nova do app.
- **Job:** Quando a campanha muda, quero reordenar a zona abaixo do hero, para a home acompanhar a semana sem release.
- **O que atrapalha hoje:** um documento ruim que deixa a tela em branco, ou uma troca de layout no meio da visita.

Renata não ganha tela neste corte. O backoffice continua fora. A experiência dela é o resultado publicado: ordem nova ao reabrir ou no puxar para atualizar, e a home que continua utilizável quando o documento não serve.

## Pesquisa de referência

Padrões vistos em material público de apps de varejo de moda, no celular, em retrato. Sem nome de empresa e sem cópia de layout.

- **Oferta no topo, campanha em seguida, grade de peças abaixo.** A pessoa encontra a novidade sem abrir menu. Entra: a ordem aprovada é faixa promocional, header e hero, e a zona de módulos vem depois.
- **Header que libera área ao descer e volta ao subir.** Entra, porque a decisão aprovada é essa.
- **Barra inferior com início, categorias, favoritos, sacola e conta.** Entra como moldura. Neste corte só Início abre tela.
- **Atalhos de categoria numa linha horizontal, com imagem e rótulo.** Entra.
- **Card de peça com foto, nome e preço, e preço anterior riscado quando há desconto.** Entra na variante compacta. O coração no card é padrão público e a spec pede o controle de favorito.
- **Grade de duas colunas no telefone.** Entra como padrão da vitrine. A linha horizontal com o próximo card aparecendo um pouco entra no carrossel.
- **Banner de campanha na largura da página.** Entra como banner editorial.
- **Contador regressivo na faixa de oferta.** Entra. O relógio é o da config, conforme a decisão aprovada.
- **Busca por texto no header.** O ícone entra. A tela de busca fica fora: o toque abre o placeholder "Em breve".
- **Filtro, ordenação, avaliação e prova social na home.** Ficam de fora. A spec não pede.
- **Folha de filtros na PLP.** Fica de fora. A PLP deste corte é título e grade.
- **Sacola com quantidade e checkout em passos.** A tela de sacola e o checkout ficam de fora. O toque em "Adicionar à sacola" avisa e soma no contador da aba, sem abrir tela.

## Fluxos

### Fluxo principal

```mermaid
flowchart TD
  start["Abrir o app"] --> home["Home"]
  home --> search["Toque na busca"]
  search --> soon["Placeholder Em breve"]
  soon --> home
  home --> product["Toque num card com destino valido"]
  product --> pdp["PDP simples"]
  pdp --> home
  home --> collection["Toque em atalho, hero, banner, faixa, Ver tudo ou CTA"]
  collection --> plp["PLP simples"]
  plp --> pdp
  plp --> home
  home --> otherTab["Toque numa aba que nao e Inicio"]
  otherTab --> stay["Continua na home e avisa Em breve"]
  pdp --> addBag["Toque em Adicionar a sacola"]
  addBag --> noted["Aviso Adicionado a sacola e badge na aba"]
  noted --> pdp
```

A volta de um destino usa o controle Voltar do app ou o voltar do Android. A home recupera a rolagem vertical e a posição horizontal de cada carrossel. A PLP recupera a própria rolagem quando a pessoa volta da PDP. Ir até a peça e voltar é a mesma visita. Uma visita nova só começa depois de 30 minutos sem toque, rolagem ou movimento de foco.

### Fluxos de erro

```mermaid
flowchart TD
  open["Abrir a home"] --> net{"O aparelho esta online?"}
  net -->|Sim| show["Mostra a home"]
  net -->|Nao| cache{"Ha conteudo salvo?"}
  cache -->|Sim| offline["Home salva com aviso de offline"]
  cache -->|Nao| fail["Erro com Tentar de novo"]
  fail --> open
  show --> source{"A fonte do modulo respondeu?"}
  source -->|"Zero itens"| hide["O modulo inteiro sai, com o titulo"]
  source -->|Falhou| inline["Erro do modulo e Tentar de novo"]
  source -->|Chegou| content["Conteudo no lugar do skeleton"]
  content --> image{"A imagem carregou?"}
  image -->|Nao| placeholder["Placeholder na proporcao e o alvo segue"]
  image -->|Sim| ready["Imagem visivel"]
  show --> clock{"A faixa ainda esta na janela?"}
  clock -->|Nao| stripGone["A faixa sai sem texto no lugar"]
  clock -->|Sim| strip["Texto e contador"]
  content --> dest{"O destino e valido?"}
  dest -->|Valido| go["Abre PDP ou PLP"]
  dest -->|Ausente| quiet["Nao navega e nao mostra mensagem"]
  dest -->|Invalido| quietLog["Nao e clicavel e registra o erro"]
```

Config que não pode ser usada não cai neste erro visual. Com um layout válido já visto, a home mostra esse layout. Sem nenhum, mostra o padrão embutido: hero com 3 slides, atalhos de categoria e carrossel de produtos. A tela não fica em branco.

## Inventário de telas e estados

| Tela | Vazio | Carregando | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| Home | Módulo sem itens sai por inteiro, com o título. A home pode ficar só com header e barra. Não existe bloco "nenhum produto". | Header, área da faixa e área do hero presentes. Cada módulo abaixo do hero tem skeleton no formato daquele tipo. | Offline sem conteúdo salvo: mensagem e "Tentar de novo". Fonte de um módulo que falha: erro só naquele módulo. | Faixa, header, hero e módulos visíveis, com Início ativo na barra. |
| Home rolada | O mesmo vazio da home. | O header some ao descer mesmo durante o skeleton. | O mesmo erro da home. O header, se a pessoa sobe, volta por cima do erro do módulo. | Header oculto ao descer e de volta ao subir. A faixa promocional rola com a página. |
| Placeholder Em breve | Não se aplica: a tela só existe para dizer que a busca ainda não está aqui. | Não se aplica: não há consulta. | Não se aplica: não há pedido de rede. | O texto "Em breve" e o controle Voltar. |
| PLP simples | "Nenhuma peça por aqui." e Voltar. O título da coleção ou da categoria continua. | Grade de skeletons de card. | "Não foi possível carregar as peças." e "Tentar de novo". | Título e grade de duas colunas, sem filtro. |
| PDP simples | Não se aplica: sem peça resolvida, a pessoa vê carregando ou erro, e não uma PDP vazia. | Skeleton da foto, do nome e do preço. O Voltar já está na tela. | "Não foi possível abrir esta peça." e "Tentar de novo". | Foto, nome, preço, favorito e "Adicionar à sacola". O toque avisa "Adicionado à sacola" e soma 1 na aba Sacola. |

### Estados transversais

| Estado | Onde | O que a pessoa vê |
| --- | --- | --- |
| Offline com conteúdo salvo | Home, e a PLP ou a PDP aberta a partir desse conteúdo | O conteúdo salvo e o aviso "Sem conexão. Mostrando a última versão salva no aparelho." |
| Offline sem conteúdo salvo | Home na primeira abertura sem cache | Tela de erro com "Tentar de novo". Sem grade inventada. |
| Imagem quebrada | Card, banner, atalho, slide e foto da PDP | Placeholder neutro na proporção prevista. Com destino válido, o alvo continua abrindo. |
| Contador expirado | Faixa promocional | A faixa sai na hora, com a home aberta ou já na abertura. Não fica texto, zero ou espaço vazio no lugar. |
| Favorito gravado | Card e PDP | O coração marcado continua assim depois de fechar e abrir o app. O mesmo vale ao desmarcar. |
| Peça adicionada | PDP e aba Sacola | Aviso "Adicionado à sacola" na PDP. A aba Sacola mostra o número e não abre tela. |
| Destino ausente | Qualquer alvo opcional | O controle de navegação fica de fora. Sem mensagem. |
| Destino inválido | Qualquer alvo publicado com destino inválido | O alvo não é clicável. Sem mensagem. O app registra o erro. |
| Tipo desconhecido, sem id, sem tipo, visibilidade desligada, versão mínima maior, fora da vigência | Zona modular | O módulo não ocupa espaço. Os outros seguem. |

## Navegação

A barra inferior fica fixa na home, na PLP e na PDP: Início, Categorias, Favoritos, Sacola, Conta, nessa ordem. Início continua a aba ativa, porque a PLP e a PDP fazem parte desse fluxo. O toque nas outras quatro não abre tela e mostra o aviso "Em breve", na tela em que a pessoa já está. O toque em Início, a partir da PLP ou da PDP, devolve a home no ponto salvo.

| Origem | Toque | Destino |
| --- | --- | --- |
| Header | Busca | Placeholder Em breve |
| Card de produto com destino válido | Área do card | PDP simples |
| Atalho, slide do hero, banner, faixa promocional, "Ver tudo" ou CTA de coleção, com destino válido | O alvo | PLP simples |
| Card, banner ou slide sem destino | O alvo | Permanece. Sem mensagem. |
| Alvo com destino inválido | O alvo | Não há ação de toque. Sem mensagem. |
| Favorito | O coração | Permanece na tela e alterna o estado. O estado fica no aparelho. |
| PDP | Adicionar à sacola | Permanece na PDP. Aviso "Adicionado à sacola". A aba Sacola soma 1. |
| Aba que não é Início | A aba | Permanece na tela atual. Aviso "Em breve". |
| PLP ou PDP | Início | Home, com a rolagem salva. |
| PLP | Card com destino válido | PDP simples |
| PLP ou PDP ou placeholder | Voltar, ou o voltar do Android | A tela anterior. A home restaura rolagem e carrosséis. |

Abrir a PDP a partir da PLP e voltar devolve a PLP no mesmo ponto da grade. Voltar de novo devolve a home no ponto salvo. O voltar do Android no topo da home entrega o gesto ao sistema.

Um layout publicado no meio da visita não troca o que está na tela. A ordem nova entra ao reabrir o app ou quando o puxar para atualizar termina com sucesso. Nesse sucesso, a home volta ao topo. A visita de medição não recomeça por causa disso: ela só recomeça depois de 30 minutos sem interação. Se a atualização falha, a home que já estava na tela continua, no mesmo ponto.

## Comportamento dos módulos

A estrutura fixa, de cima para baixo, é faixa promocional, header e hero. Ela não entra na lista reordenável. Abaixo do hero, os módulos saem na ordem crescente do documento. Empate de ordem: o que vem antes no documento fica na frente. A posição 1 do tracking é o primeiro módulo que a pessoa pode ver, depois dos filtros de visibilidade, vigência e versão.

Margem da página: 16 dp. O designer pode ajustar espaçamento desde que o peek, a grade de duas colunas e os alvos de 48 dp continuem verdadeiros. Proporções deste desenho: card e foto da PDP 3:4, hero 4:5, atalho 1:1, banner editorial 16:9. São ponto de partida para o designer, não decisão de produto.

### Faixa promocional

Fica só na home. Rola com a página e não gruda. Mostra o texto publicado e um contador, lado a lado, quando a janela está aberta pelo relógio da config. O texto quebra em até duas linhas e depois trunca; o leitor de tela lê o texto inteiro. O contador não é truncado.

O tempo mostrado é a duração que falta até o instante final da config. O desenho usa `HH:MM:SS`, com as horas livres para passar de 24. Cinquenta horas aparecem como `50:00:00`. O número muda a cada segundo. O relógio do aparelho não encurta nem estende a oferta: a conta usa o instante da config e o tempo decorrido desde a última leitura desse relógio.

No instante final, a faixa sai no mesmo segundo, sem animação, sem "00:00:00" e sem outra frase. Se a pessoa já rolou, a rolagem compensa a altura retirada para o que ela está vendo não pular. Se o instante já passou na abertura, a faixa não chega a ser pintada. Enquanto a config não responde, a área reservada é skeleton, sem o texto da oferta.

Com destino válido, a faixa inteira é um botão e abre a PLP simples. Sem destino, é texto e contador, e não navega.

### Header

Mostra o nome "Fashion Retail App" e o botão Busca. No topo da página, fica no fluxo, abaixo da faixa. Quando alcança o topo da viewport, gruda. Ao descer mais de 8 dp, sai para cima da tela. Ao subir mais de 8 dp, volta e cobre o conteúdo, sem empurrar a rolagem. No offset zero ele está visível, no fluxo, abaixo da faixa.

Com o header oculto, ele sai da árvore de acessibilidade. Se o foco estava nele, o foco vai para o próximo conteúdo visível. Ao voltar, um item focado rola para baixo do header, e não fica escondido atrás da barra.

O toque em Busca abre o placeholder. O nome do produto é título, e não é botão.

### Hero

Carrossel fixo acima da zona modular. Cada slide é a imagem publicada e o texto alternativo. Este desenho não acrescenta título por cima da imagem.

| Slides | O que aparece |
| --- | --- |
| 0 | A área do hero fica de fora. |
| 1 | A imagem, sem avanço automático e sem pontos. |
| 2 ou mais | A imagem, pontos como indicador, avanço a cada 5 segundos. |

O avanço automático só existe com redução de movimento desligada e com leitor de tela inativo. Toque, arrasto ou foco no carrossel pausa. A retomada é 8 segundos depois da última interação, e só se o leitor de tela seguir inativo e a redução de movimento seguir desligada. Cada ponto é um botão com alvo de 48 dp: é o jeito de trocar de slide com um toque, sem arrastar. O ponto ativo é uma pílula; os outros são círculos. A forma carrega o estado junto com a cor.

Toque num slide com destino válido abre a PLP simples. Sem destino, o slide não é botão. Destino inválido: a imagem permanece e não é clicável.

### Vitrine de produtos

O tipo publicado é `product_grid`. O layout resolvido é `grid` ou `carousel`.

| Layout publicado | O que a pessoa vê |
| --- | --- |
| `grid`, ausente, ou qualquer outro valor | Grade de duas colunas. Valor ilegível registra aviso com `module_id`, campo, valor recebido e valor usado (`grid`). |
| `carousel` com 2 ou mais itens | Uma linha horizontal. O primeiro card alinha na margem. O seguinte mostra 20% da própria largura. Ao soltar, um card alinha na margem. O último card não tem peek depois dele. |
| `carousel` com 1 item | Um card no padrão da grade, na primeira coluna. Sem linha horizontal. |

A grade mostra no máximo 6 cards. O carrossel mostra no máximo 10. O que passar do limite só é alcançável por "Ver tudo", quando esse destino está configurado. "Ver tudo" fica na linha do título, com alvo de 48 dp. Sem título, a ação fica numa linha própria. Sem destino, a ação fica de fora, sem mensagem.

Quando o carrossel está configurado para ter um card final "Ver tudo", esse card entra depois dos produtos, na altura dos outros, sem preço e sem favorito, e abre a PLP. Não há peek depois dele. O toque nesse card é clique de CTA, sem posição de item.

Título opcional. Fonte vazia: o módulo inteiro, inclusive o título e o "Ver tudo", fica de fora. Item sem preço fica de fora da vitrine. Item com preço e sem imagem utilizável entra com placeholder.

O card compacto mostra imagem 3:4, nome em até duas linhas, preço e favorito. Sem "Adicionar à sacola". Preço em BRL, no formato `R$ 199,90` (`R$ 1.299,90` quando há milhar). Com desconto publicado, o preço original fica riscado e o percentual publicado aparece como `−20%`. O risco e o percentual carregam a oferta; a cor não é o único sinal.

O coração tem alvo de 48 dp e não dispara a abertura da PDP. O restante do card, com destino válido, abre a PDP simples. O estado do coração fica no aparelho, ligado ao `product_id`. Fechar o app e abrir de novo mostra o mesmo estado no card da home, no card da PLP e na PDP. Desmarcar também fica gravado. A aba Favoritos continua sem tela. O toque funciona com ou sem rede, porque não há pedido para um servidor.

Carrossel sem pontos e sem setas. O peek de 20% continua sendo o sinal de que a linha segue. Se a linha não cabe na largura, a linha do título inclui "Anterior" e "Próximo", botões de texto com 48 dp: é o toque único que substitui o arrasto, sem desenhar seta nem ponto sobre o card. No início, "Anterior" fica desabilitado. No fim, "Próximo" fica desabilitado. Se tudo cabe, os dois ficam de fora. O foco num card traz o card inteiro para a área visível.

### Atalhos de categoria

Linha horizontal de itens com imagem 1:1 e rótulo de uma linha. O rótulo truncado ainda é lido por inteiro no leitor de tela. Peek de 20% no início da lista. Sem pontos e sem setas. "Anterior" e "Próximo" seguem a mesma regra da vitrine. Lista vazia: o módulo inteiro, com o título, fica de fora. Toque com destino válido abre a PLP simples. Imagem quebrada: placeholder 1:1 e o atalho segue.

### Banner editorial

Imagem na largura da página, proporção 16:9, com texto alternativo. Um toque em qualquer ponto, com destino válido, abre a PLP simples. Imagem quebrada e destino válido: placeholder 16:9 e o banner segue. Sem imagem utilizável e sem destino: o módulo fica de fora.

### Faixa informativa *(próximo corte, Could)*

Fora do aceite desta issue. Quando for construída: uma linha, excesso truncado, texto inteiro no leitor de tela. Sem texto, o módulo fica de fora. Com destino válido de coleção ou categoria, o toque abre a PLP simples. Sem destino, não é botão.

### Destaque de coleção *(próximo corte, Could)*

Fora do aceite desta issue. Quando for construído: texto, CTA e as imagens, com peek de 20% quando há duas ou mais, sem pontos e sem setas, e com "Anterior" e "Próximo" quando a linha transborda. Uma imagem utilizável já mostra o bloco por inteiro, com essa imagem, sem peek. De uma a seis imagens seguem essa regra. Sem imagens utilizáveis, o módulo inteiro, com o título, fica de fora. O CTA com destino válido abre a PLP simples. O contador aparece junto do texto quando está configurado e dentro do prazo. No instante final, só o contador sai, sem "00:00:00" e sem outra frase. O texto, as imagens e o CTA permanecem. O relógio é o da config, como na faixa promocional.

### Aparição, vazio e falha de fonte

Enquanto os dados de um módulo não chegam, o skeleton ocupa o formato daquele tipo. O layout da vitrine já vem do documento, então o skeleton já nasce grade ou carrossel. Um módulo pode aparecer antes dos outros. O topo do módulo que está na tela permanece: ele cresce para baixo. Se a mudança de altura fica acima da viewport, a rolagem compensa para o que a pessoa está vendo não pular.

Fonte com zero itens, faixa sem texto, banner sem imagem e sem destino, atalhos sem itens, destaque sem imagens: o módulo sai por inteiro. Não há estado vazio dentro do módulo.

Fonte que falha, distinta de lista vazia: o módulo mostra "Não foi possível carregar esta parte." e "Tentar de novo". O resto da home continua. O botão busca de novo só aquele módulo.

### Padrão embutido

Entra só quando não há último layout válido visto. A pessoa vê hero com 3 slides, atalhos de categoria e carrossel de produtos, mais o header e a barra, que são moldura. A faixa promocional fica de fora desse padrão.

## Wireframes

Foto é um retângulo. A imagem final é original, licenciada para este uso, ou placeholder. Fonte do sistema. Tema claro mesmo quando o aparelho está em tema escuro: modo escuro está fora deste corte. Orientação travada em retrato.

### Home no topo

```text
+----------------------------------+
| Sem conexao. Ultima versao salva |  <- so no offline com cache
| Frete em pecas selecionadas 03:12|
| Fashion Retail App          (o)  |
| +------------------------------+ |
| |            hero              | |
| |             o o o            | |
| +------------------------------+ |
| Categorias          Anterior Prox|
| (img) (img) (img) (img..)        |
| Novos                Ver tudo    |
| +------+ +------+                |
| | foto | | foto |                |
| | Nome | | Nome |                |
| | preco| | preco|                |
| +------+ +------+                |
| Editorial                        |
| +------------------------------+ |
| |            banner            | |
| +------------------------------+ |
| Inicio Categorias Favoritos      |
| Sacola 2   Conta                 |
+----------------------------------+
```

O número na aba Sacola só aparece quando há pelo menos uma peça adicionada. O exemplo acima usa 2.

**Hierarquia:** 1. faixa promocional, quando ativa 2. header 3. hero 4. módulos, na ordem publicada 5. barra inferior

**Ordem de foco:** aviso de offline, se existir; faixa; nome do app; Busca; slide atual do hero; pontos do hero; cada módulo na ordem visível (título, Ver tudo, Anterior, Próximo, itens, favorito logo depois de cada card); abas da esquerda para a direita.

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Nome no header | Fashion Retail App |
| Busca | Busca |
| Ação de mais itens | Ver tudo |
| Carrossel | Anterior |
| Carrossel | Próximo |
| Abas | Início, Categorias, Favoritos, Sacola, Conta |
| Aba Sacola com peças | Sacola, {n} peças |
| Aviso de offline | Sem conexão. Mostrando a última versão salva no aparelho. |
| Aba inativa | Em breve |
| Atualização | Atualizando a home… |
| Falha ao atualizar | Não foi possível atualizar. A home que você está vendo continua aqui. |
| Erro de um módulo | Não foi possível carregar esta parte. |
| Ação do erro | Tentar de novo |

O texto da oferta, os rótulos de categoria, os nomes de peça e o texto alternativo vêm do conteúdo publicado. Não há frase fixa no lugar deles.

### Home rolada

```text
+----------------------------------+
|                                  |
| +------+ +------+                |
| | foto | | foto |                |
| | Nome | | Nome |                |
| | preco| | preco|                |
| +------+ +------+                |
|                                  |
| Inicio Categorias Favoritos      |
| Sacola Conta                     |
+----------------------------------+
```

Ao subir, o header cobre o topo do conteúdo:

```text
+----------------------------------+
| Fashion Retail App          (o)  |
| +------+ +------+                |
| | foto | | foto |                |
+----------------------------------+
```

**Hierarquia:** 1. o módulo que está na viewport 2. header, só quando visível 3. barra inferior

**Ordem de foco:** o header oculto fica de fora da árvore. O foco percorre o que está visível e termina na barra.

### Home carregando

```text
+----------------------------------+
| [======== faixa ========]        |
| Fashion Retail App          (o)  |
| [========== hero =========]      |
| [==] [==] [==] [==]              |
| [####] [####]                    |
| [####] [####]                    |
| [======== banner =======]        |
| Inicio Categorias Favoritos      |
| Sacola Conta                     |
+----------------------------------+
```

**Hierarquia:** 1. moldura já utilizável (nome, Busca, barra) 2. skeletons na ordem do documento

O header e a barra já respondem ao toque. O skeleton não anuncia preço. A região da home anuncia uma vez "Carregando a home". Cada skeleton focado anuncia "Carregando". Com redução de movimento, o skeleton é bloco estático, sem brilho correndo.

### Home offline sem conteúdo

```text
+----------------------------------+
| Fashion Retail App          (o)  |
|                                  |
|           Sem conexao            |
|   Nao foi possivel abrir a home. |
|        [ Tentar de novo ]        |
|                                  |
| Inicio Categorias Favoritos      |
| Sacola Conta                     |
+----------------------------------+
```

**Hierarquia:** 1. o que houve 2. o que fazer 3. a moldura

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Título do erro | Sem conexão |
| Corpo | Não foi possível abrir a home. |
| Ação | Tentar de novo |

"Tentar de novo" dispara uma nova leitura. Enquanto o aparelho segue offline e sem cache, a mesma tela permanece e o botão volta a ficar disponível. Não há spinner infinito.

### Placeholder Em breve

```text
+----------------------------------+
| < Voltar                         |
|                                  |
| Em breve                         |
|                                  |
+----------------------------------+
```

**Hierarquia:** 1. Voltar 2. a frase

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Voltar | Voltar |
| Frase | Em breve |

Não há campo de texto. A frase é a que a spec de produto fixou para o placeholder da busca. Voltar, e o voltar do Android, devolvem a home no mesmo ponto.

### PLP simples

```text
+----------------------------------+
| < Voltar     Nome da colecao     |
| +------+ +------+                |
| | foto | | foto |                |
| | Nome | | Nome |                |
| | preco| | preco|                |
| +------+ +------+                |
| Inicio Categorias Favoritos      |
| Sacola 2   Conta                 |
+----------------------------------+
```

**Hierarquia:** 1. título da coleção ou da categoria 2. grade 3. Voltar

Sem filtro, sem ordenação e sem faixa promocional. O card é o mesmo compacto da home, com favorito. A grade segue além dos limites de 6 e 10, que valem só para a vitrine da home.

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Voltar | Voltar |
| Vazio | Nenhuma peça por aqui. |
| Erro | Não foi possível carregar as peças. |
| Ação do erro | Tentar de novo |
| Carregando | Carregando as peças |

O título visível é o nome publicado da categoria ou da coleção. No vazio e no erro, esse título permanece quando já é conhecido.

### PDP simples

```text
+----------------------------------+
| < Voltar                         |
| +------------------------------+ |
| |             foto             | |
| |                          (o) | |
| +------------------------------+ |
| Nome da peca                     |
| R$ 199,90                        |
| R$ 249,90            -20%        |
| [ Adicionar a sacola ]           |
| Adicionado a sacola              |
| Inicio Categorias Favoritos      |
| Sacola 1   Conta                 |
+----------------------------------+
```

**Hierarquia:** 1. foto 2. nome 3. preço 4. favorito 5. adicionar à sacola 6. o aviso e o número na aba

O preço riscado e o percentual só entram quando o item traz desconto. O toque em "Adicionar à sacola" não muda de tela. O aviso "Adicionado à sacola" aparece acima da barra, por 4 segundos, sem cobrir o botão e sem levar o foco. Cada toque soma 1, inclusive na mesma peça. Com zero peças, a aba não mostra número. Depois do toque, o número continua na home, na PLP e na PDP. O toque também funciona offline. O leitor de tela anuncia o aviso uma vez e o novo total na aba, "Sacola, 1 peça" ou "Sacola, {n} peças". Acima de 99, a aba mostra `99+` e o anúncio usa o total inteiro.

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Voltar | Voltar |
| Favorito | Favoritar |
| Favorito marcado | Desmarcar favorito |
| Botão primário | Adicionar à sacola |
| Aviso | Adicionado à sacola |
| Erro | Não foi possível abrir esta peça. |
| Ação do erro | Tentar de novo |
| Carregando | Carregando a peça |

### Imagem quebrada

O card, o atalho, o slide, o banner e a foto da PDP trocam a imagem por um retângulo `#E6E6E6` na mesma proporção, com um ícone de moldura decorativo. Nome, preço, rótulo e botões continuam. O destino válido continua abrindo. O leitor de tela não ouve "imagem quebrada"; ouve o nome do alvo.

### Contador expirado

Antes do instante final a faixa está no topo. No instante final ela deixa de existir. O header sobe para o lugar dela quando a pessoa está no topo. Não há faixa substituta, nem "encerrado".

## Microcopy

Tom fechado por Tiago em 24/11/2026: frase curta, em pt-BR, sem urgência inventada e sem culpar a pessoa.

| ID | Onde | Texto |
| --- | --- | --- |
| MC-001 | Header / nome | Fashion Retail App |
| MC-002 | Header / busca | Busca |
| MC-003 | Placeholder da busca | Em breve |
| MC-004 | Voltar | Voltar |
| MC-005 | Barra / abas | Início, Categorias, Favoritos, Sacola, Conta |
| MC-006 | Aba inativa | Em breve |
| MC-007 | Home / offline com cache | Sem conexão. Mostrando a última versão salva no aparelho. |
| MC-008 | Home / offline sem cache, título | Sem conexão |
| MC-009 | Home / offline sem cache, corpo | Não foi possível abrir a home. |
| MC-010 | Erro acionável | Tentar de novo |
| MC-011 | Módulo / fonte falhou | Não foi possível carregar esta parte. |
| MC-012 | Atualização | Atualizando a home… |
| MC-013 | Atualização falhou | Não foi possível atualizar. A home que você está vendo continua aqui. |
| MC-014 | Carrossel | Anterior |
| MC-015 | Carrossel | Próximo |
| MC-016 | Vitrine / mais itens | Ver tudo |
| MC-017 | Skeleton da home | Carregando a home |
| MC-018 | Skeleton focado | Carregando |
| MC-019 | PLP / vazio | Nenhuma peça por aqui. |
| MC-020 | PLP / erro | Não foi possível carregar as peças. |
| MC-021 | PLP / carregando | Carregando as peças |
| MC-022 | PDP / favorito | Favoritar |
| MC-023 | PDP e card / favorito marcado | Desmarcar favorito |
| MC-024 | PDP / botão | Adicionar à sacola |
| MC-032 | PDP / aviso | Adicionado à sacola |
| MC-033 | Aba Sacola com peças | Sacola, {n} peças |
| MC-025 | PDP / erro | Não foi possível abrir esta peça. |
| MC-026 | PDP / carregando | Carregando a peça |
| MC-027 | Card / desconto, leitor de tela | de {preço original} por {preço atual}, {percentual} de desconto |
| MC-028 | Card de carrossel, leitor de tela | {nome}, {preço}, item {n} de {total} |
| MC-029 | Contador, leitor de tela | A oferta termina em {horas} horas, {minutos} minutos e {segundos} |
| MC-030 | Ponto do hero | Slide {n} de {total} |
| MC-031 | Ponto ativo | Slide {n} de {total}, atual |

MC-024 e MC-032 valem juntos. O toque não abre a sacola. MC-033 é o nome acessível da aba quando o número é maior que zero. Com uma peça, a fala usa "1 peça".

## Acessibilidade

Checklist deste corte, alinhado a WCAG 2.2 AA. O alvo deste produto é 48 dp, acima do piso de 24 px CSS do critério 2.5.8. Aparelho de aceite: telefone Android, em retrato, com TalkBack, texto em 200% e redução de movimento.

- [ ] **1.4.3 Contraste.** Texto `#1C1C1C` sobre `#FFFFFF` e sobre o aviso `#F3EFE4`. Preço, nome, abas, "Ver tudo", "Tentar de novo" e "Adicionar à sacola" com pelo menos 4,5:1. Texto secundário `#5C5C5C` com pelo menos 4,5:1. O percentual `#8E1B2C` sobre `#FFFFFF` com pelo menos 4,5:1. O designer pode trocar o hexadecimal se a razão se mantiver.
- [ ] **1.4.11 Contraste não textual.** Anel de foco `#1C1C1C` de 2 dp, ponto ativo do hero e borda do aviso de offline com pelo menos 3:1 contra a superfície adjacente.
- [ ] **1.4.1 Uso de cor.** Desconto usa risco e `−20%`, além da cor. Erro e offline usam ícone e frase. Aba ativa usa o estado selecionado, peso do rótulo e indicador, além da cor. Ponto ativo do hero é pílula; os demais são círculos. Favorito marcado muda o contorno para preenchido e o nome acessível. O contador da Sacola é um número, não só uma cor.
- [ ] **1.1.1 e 4.1.2 Nome acessível.** Busca se chama "Busca". Cada aba se chama pelo rótulo visível. Card é um botão cujo nome junta MC-028 e, com desconto, MC-027. A imagem do card não é um foco separado. Banner e slide expõem o texto alternativo publicado. Favorito se chama "Favoritar {nome}" ou "Desmarcar favorito {nome}". "Ver tudo", "Anterior", "Próximo", "Voltar" e "Tentar de novo" têm esses nomes. Ícone decorativo do placeholder não tem nome.
- [ ] **1.3.2 e 2.4.3 Ordem.** A ordem de foco segue a ordem visual descrita em cada wireframe. Dentro do card, o foco vai primeiro ao botão da peça e depois ao favorito, mesmo com o coração sobre a foto, para a ação principal vir na frente. Os dois ficam no mesmo grupo.
- [ ] **2.4.6 Rótulos.** O título da PLP descreve a coleção ou a categoria. O nome da peça é o título da PDP. "Fashion Retail App" é o título da home.
- [ ] **2.4.7 e 2.4.11 Foco.** O anel de foco tem 2 dp e offset de 2 dp. Com a barra inferior e o header grudado, o item focado rola para a área livre entre os dois. O header oculto não prende foco. A faixa, ao expirar com o foco nela, manda o foco para o header.
- [ ] **2.1.1 Teclado.** Cada alvo de toque é alcançável por foco linear. Não há armadilha de foco no carrossel, no placeholder, na PLP ou na PDP.
- [ ] **2.2.2 Pausar.** O hero automático pausa no toque, no arrasto e no foco, e não avança sozinho com leitor de tela ou redução de movimento. O contador atualiza o número e não pisca. O leitor de tela recebe MC-029 no máximo uma vez por minuto, e de novo quando o foco entra na faixa. Não anuncia cada segundo.
- [ ] **2.3.3 Animação.** Com redução de movimento, o hero não avança sozinho e o skeleton fica estático. A faixa expirada sai sem animação nos dois modos.
- [ ] **2.5.7 Arrastar.** Hero: cada ponto troca o slide com um toque. Demais carrosséis: "Anterior" e "Próximo" trocam o card com um toque, e cada card também é um alvo de toque. Puxar para atualizar tem alternativa: fechar e abrir o app de novo, que também busca o layout.
- [ ] **2.5.8 Alvo.** Busca, Voltar, favorito, pontos do hero, "Ver tudo", "Anterior", "Próximo", "Tentar de novo", "Adicionar à sacola" e cada aba têm alvo de pelo menos 48 por 48 dp. O card inteiro é maior que isso. Alvos vizinhos não sobrepõem a área de toque.
- [ ] **1.4.4 e 1.4.10 Texto.** Com a fonte do sistema em 200%, "Adicionar à sacola", "Tentar de novo" e "Ver tudo" aparecem por inteiro, crescendo na vertical se precisar. O preço não trunca. O nome no card pode ir a três linhas e depois ellipsis. A grade permanece em duas colunas. A home rola na vertical.
- [ ] **1.3.4 Orientação.** A interface deste corte é retrato. Paisagem e tablet ficam fora.
- [ ] **3.2.2 Ao entrar.** Receber foco num card traz o card inteiro à vista e não abre a PDP. A abertura é no toque.
- [ ] **3.3.1 Erro.** Este corte não tem formulário. O erro de rede aponta a frase e o botão na própria região: home inteira, um módulo, PLP ou PDP.
- [ ] **3.3.7 Redigitar.** Este corte não pede dado. Nada é pedido de novo.
- [ ] **3.3.8 Autenticação.** Este corte não tem entrada em conta.
- [ ] **4.1.3 Status.** "Carregando a home", "Atualizando a home…", o aviso de offline, "Em breve" da aba, "Adicionado à sacola" e o erro de atualização são anunciados sem mover o foco para longe do que a pessoa está fazendo. O aviso de offline permanece enquanto a condição for verdadeira. O aviso da sacola é anunciado uma vez por toque.

## Heurísticas de Nielsen

- [ ] **1. Visibilidade do status.** Skeleton no formato do módulo, "Carregando a home", "Atualizando a home…", aviso de offline persistente, aba Início marcada, ponto ativo do hero em pílula, coração preenchido quando marcado, aviso "Adicionado à sacola" e o número na aba Sacola.
- [ ] **2. Mundo real.** "Peça", "coleção", "favorito", "sacola", "conta". Preço em reais. Sem `module_id`, nome de tipo ou TTL na tela.
- [ ] **3. Controle e liberdade.** Voltar da PDP, da PLP e do placeholder. Desmarcar favorito. O header volta ao subir. A aba inativa não leva a pessoa para outra tela.
- [ ] **4. Consistência.** "Sacola" no botão e na aba. "Favoritar" e "Desmarcar favorito" no card e na PDP. "Ver tudo" na vitrine. "Tentar de novo" em todo erro de rede. "Em breve" na busca e nas abas inativas.
- [ ] **5. Prevenção de erro.** Item sem preço não vira card. Módulo vazio não vira buraco nem bloco falso. Destino inválido não é clicável. "Ver tudo" só aparece com destino. Contador expirado não mostra zero.
- [ ] **6. Reconhecimento.** Rótulos visíveis nas abas. Tamanho, cor e código de peça não precisam ser lembrados: este corte não pede. O card mostra nome e preço.
- [ ] **7. Flexibilidade.** "Anterior" e "Próximo" somam um caminho por toque ao arrasto. Não substituem o card. Não há atalho que esconda a home.
- [ ] **8. Estética minimalista.** A home tem uma ação primária por bloco: abrir o destino daquele bloco. A PDP tem um botão primário, "Adicionar à sacola". A PLP tem a grade.
- [ ] **9. Recuperar erro.** Offline sem cache, fonte quebrada, PLP e PDP explicam o que houve e oferecem "Tentar de novo". A atualização que falha conserva a home. A imagem quebrada conserva o alvo.
- [ ] **10. Ajuda.** Este corte não inclui ajuda de entrega, troca ou conta. A aba Conta não abre tela. Busca de entrega ficaria fora da spec de produto.

## Tracking

A ferramenta que recebe os eventos fica para a spec técnica. Os identificadores abaixo são o contrato para o teste. A pessoa não vê esses eventos na interface.

Uma visita começa quando a pessoa abre a home, ou quando volta a interagir depois de 30 minutos sem toque, rolagem ou movimento de foco. Ir à PDP, à PLP ou ao placeholder e voltar continua a mesma visita, e a impressão não dispara de novo. Fechar e abrir o app, ou puxar para atualizar, também continuam a mesma visita se os 30 minutos ainda não passaram. O tempo conta com o app em segundo plano. Depois dos 30 minutos, a próxima interação abre outra visita e as impressões podem disparar de novo.

Impressão só conta conteúdo resolvido. Skeleton não dispara impressão.

| Evento | Quando dispara | Propriedades |
| --- | --- | --- |
| `home_module_impression` | Pelo menos metade da área do módulo fica visível por 1 segundo contínuo. Uma vez por visualização. | `module_id`, `type`, `position`. Na vitrine, `layout` com `grid` ou `carousel`. |
| `home_module_click` | Toque num item ou num CTA do módulo. | `module_id`, `type`, `position`. Se o alvo é item, `item_position` começando em 1 e `product_id` do catálogo de exemplo. Na vitrine, `layout`. |
| `home_item_impression` | Pelo menos metade de um card do carrossel da vitrine fica visível por 1 segundo. Uma vez por card por visualização. | `module_id`, `layout`, `item_position`, `product_id` do catálogo de exemplo. |
| `home_hero_impression` | Pelo menos metade do slide visível fica na tela por 1 segundo. Uma vez por slide por visita. | `area` = `hero`, `slide_id`, `slide_position` começando em 1. |
| `home_hero_click` | Toque num slide com destino válido. | `area` = `hero`, `slide_id`, `slide_position`. |
| `home_promo_impression` | Pelo menos metade da faixa fica visível por 1 segundo. Uma vez por visita. | `area` = `promo_strip`. |
| `home_promo_click` | Toque na faixa com destino válido. | `area` = `promo_strip`. |
| `home_search_impression` | Pelo menos metade do botão Busca fica visível por 1 segundo. Uma vez por visita. | `area` = `search`. |
| `home_search_click` | Toque em Busca, quando o placeholder abre. | `area` = `search`. |
| `home_module_omitted` | Módulo de um tipo que esta versão não implementa. | `module_id`, `type`, `reason` = `unknown_type`. |
| `home_config_warning` | `layout` da vitrine com valor que não é `grid` nem `carousel`. | `module_id`, campo, valor recebido, valor usado (`grid`). |
| `home_destination_error` | Destino inválido. | `module_id` quando houver, referência de destino publicada, `reason` = `invalid_destination`. |

`position` dos módulos é a ordem visível de cima para baixo, depois dos filtros, começando em 1. Não é o número de ordem do JSON. Hero, faixa e Busca não entram nessa contagem. Eles usam `area`, e o hero também usa a posição do slide.

`product_id` é o identificador da peça no catálogo de exemplo. O clique no card e a impressão do card no carrossel levam o mesmo valor. "Ver tudo", banner, atalho, faixa, slide e Busca não levam `product_id`. Destino inválido não dispara clique; segue em `home_destination_error`.

O relógio de 1 segundo zera se a área visível cai abaixo da metade. A metade é a interseção do módulo, ou do card, com a viewport livre, descontando a barra inferior e o header quando ele está por cima.

## Critérios de aceite visuais

Estes critérios cobrem o Must e o Should da spec de produto. Faixa informativa e destaque de coleção não entram nesta lista.

1. **Given** a home acabou de abrir no topo, **When** a pessoa olha a ordem, **Then** a ordem visível é faixa promocional (se ativa), header com "Fashion Retail App" e Busca, hero, módulos e a barra Início, Categorias, Favoritos, Sacola, Conta, com Início ativo.
2. **Given** a pessoa desce mais de 8 dp, **When** o gesto termina, **Then** o header fica fora da tela e da árvore de acessibilidade. **When** ela sobe mais de 8 dp, **Then** o header volta por cima do conteúdo, sem pular a rolagem. No topo da página o header está visível, abaixo da faixa.
3. **Given** os dados de um módulo ainda não chegaram, **When** a home abre, **Then** esse módulo mostra skeleton no formato do tipo, sem preço. Um módulo que resolve não empurra o que está acima nem pula o trecho que está na tela.
4. **Given** uma vitrine `grid`, **When** ela resolve, **Then** os cards ficam em duas colunas, no máximo 6, cada um com imagem 3:4, nome, preço no formato `R$ 199,90` e favorito, sem "Adicionar à sacola".
5. **Given** uma vitrine `carousel` com dois ou mais itens, **When** ela resolve, **Then** o primeiro card alinha na margem de 16 dp, o próximo mostra 20% da própria largura, o último não tem peek depois, e não há pontos nem setas. "Anterior" e "Próximo" estão na linha do título quando a linha transborda.
6. **Given** a vitrine pede carrossel e a fonte devolve um item, **When** ela resolve, **Then** aparece um card de grade na primeira coluna, sem linha horizontal.
7. **Given** a fonte de um módulo volta vazia, **When** a home resolve, **Then** o módulo e o título ficam de fora, sem bloco de vazio.
8. **Given** a imagem de um card, atalho, slide, banner ou PDP falha, **When** a região resolve, **Then** um retângulo neutro ocupa a proporção e o destino válido continua abrindo.
9. **Given** o item traz desconto, **When** o card aparece, **Then** o preço original está riscado e o percentual aparece como texto `−20%`.
10. **Given** a faixa está ativa, **When** um segundo passa no relógio da config, **Then** o contador muda. **When** o instante final chega, **Then** a faixa sai sem texto no lugar e sem recarregar a home. **When** o instante já passou na abertura, **Then** a faixa não é pintada.
11. **Given** o hero tem dois ou mais slides, redução de movimento desligada e leitor de tela inativo, **When** ninguém interage, **Then** o slide troca a cada 5 segundos e os pontos indicam a posição. **When** a pessoa toca, arrasta ou foca o hero, **Then** o avanço pausa e só retoma 8 segundos depois, nas mesmas condições. Com leitor de tela ou redução de movimento, o hero não avança sozinho.
12. **Given** a pessoa toca um card com destino válido, **When** o toque acontece, **Then** a PDP simples mostra imagem, nome, preço, favorito, "Adicionar à sacola" e a barra inferior. **Given** ela toca "Adicionar à sacola", **When** o toque acontece, **Then** a PDP permanece, aparece "Adicionado à sacola" e a aba Sacola mostra um número uma unidade maior. **Given** ela toca um atalho, slide, banner, faixa ou "Ver tudo" com destino válido, **When** o toque acontece, **Then** a PLP simples mostra o título e a grade, sem filtro.
13. **Given** a pessoa marcou um favorito, **When** ela fecha o app e abre de novo, **Then** o coração continua marcado na home, na PLP e na PDP. **Given** ela tocou em "Adicionar à sacola", **When** ela volta à home sem fechar o fluxo, **Then** a aba Sacola mostra o número somado e a tela da sacola não abre.
14. **Given** a pessoa rolou a home e moveu um carrossel, **When** ela abre um destino e volta pelo app ou pelo Android, **Then** a rolagem vertical e a posição horizontal daquele `module_id` estão iguais.
15. **Given** o aparelho está offline e há conteúdo salvo, **When** a home abre, **Then** o conteúdo aparece com MC-007. **Given** não há conteúdo salvo, **When** a home abre, **Then** aparecem MC-008, MC-009 e "Tentar de novo".
16. **Given** a fonte do sistema está em 200% e o TalkBack está ativo, **When** a pessoa percorre um card do carrossel, **Then** o anúncio inclui posição, nome e preço, o foco não fica atrás do header nem da barra, e "Próximo" leva ao card seguinte com um toque. Todo alvo citado no critério 2.5.8 mede pelo menos 48 dp. O aviso "Adicionado à sacola" é falado, e a aba Sacola anuncia o número.

## Perguntas em aberto

Nenhuma. As sete perguntas deste desenho foram respondidas abaixo.

## Decisões (aprovadas por Tiago em 24/11/2026)

- **D1.** O toque em "Adicionar à sacola" na PDP simples mostra o aviso "Adicionado à sacola" e soma 1 ao contador da aba Sacola. A tela não muda.
  Justificativa: a aba Sacola não abre neste corte, e a pessoa precisa ver que a peça entrou.
- **D2.** O favorito fica gravado no aparelho e continua marcado depois de fechar o app. Desmarcar também fica gravado.
  Justificativa: a aba Favoritos não abre, e o coração é o lugar em que a escolha aparece.
- **D3.** Ir até uma peça e voltar é a mesma visita. Uma visita nova só começa depois de 30 minutos sem toque, rolagem ou movimento de foco.
  Justificativa: a volta com a rolagem preservada é a mesma visita. O intervalo de 30 minutos separa uma pausa de uma visita nova.
- **D4.** O clique na peça leva `product_id`, além da posição. `product_id` é o identificador da peça no catálogo de exemplo.
  Justificativa: a posição sozinha não identifica a peça.
- **D5.** Hero, faixa de oferta e busca entram na medição neste corte. A busca medida é o toque que abre o placeholder.
  Justificativa: a campanha do topo e a busca também são caminhos da home.
- **D6.** O tom direto das frases fica mantido.
  Justificativa: as frases já escritas dizem o que houve e o que fazer agora.
- **D7.** No próximo corte, o destaque de coleção com uma única imagem aparece por inteiro. O contador desse bloco some ao chegar a zero, sem texto no lugar, como a faixa de oferta. O restante do bloco permanece. Esta decisão não entra no aceite desta issue.
  Justificativa: uma imagem ainda apresenta a coleção, e o zero do contador não fica na tela.

## Handoff para o designer

Etapa opcional. O desenho em texto já segue sem Figma.

- **Status do designer:** pendente
- **Figma:**
- **O que revisar:** ordem faixa, header e hero; header que some e volta; peek de 20%; proporções 3:4, 4:5, 1:1 e 16:9; alvos de 48 dp; ordem de foco e os botões "Anterior" e "Próximo"; estados de skeleton, offline, erro, vazio da PLP, imagem quebrada e contador expirado; o aviso "Adicionado à sacola" e o número na aba Sacola; o coração que continua marcado depois de fechar o app. O tom direto já está aprovado. Há um protótipo não clicável em https://www.figma.com/design/KVkG2hp0TrNc1bgN5bmZ4M com as telas Home topo, Home rolada, PLP, PDP, loading, erro offline e PLP vazia. Este desenho não leu esse arquivo. O link não é layout aprovado e não entra no campo Figma enquanto uma pessoa não colar o que o designer revisar.
- **Quem libera a implementação:** a pessoa product owner, com o rótulo `ready-to-implement`, depois da revisão de um modelo de outro provedor. Status `aprovado` ou `dispensado` fica registrado aqui antes desse rótulo.

## Fontes

- **Usadas:** `specs/2-home-modular/spec.md`, inclusive as decisões de produto aprovadas por Tiago em 24/11/2026; as sete respostas de UX aprovadas por Tiago em 24/11/2026, registradas na seção Decisões deste arquivo; `.specify/memory/constitution.md`; `.specify/templates/ux-spec-template.md`; `docs/adr/0001-stack-react-native-expo.md` só para saber que a superfície é um app em React Native com Expo; a issue #2, com o rótulo `ready-for-ux`; comportamento observável publicamente em apps de varejo de moda, descrito sem marca.
- **Olhada só como formato, sem tratar como aprovada:** `docs/backlog/001-vitrine-ux-spec.md`.
- **Não usadas:** código, catálogo, imagem ou documento interno de terceiros. O protótipo em https://www.figma.com/design/KVkG2hp0TrNc1bgN5bmZ4M não foi lido. Nenhum nome de varejista entra nesta spec.
