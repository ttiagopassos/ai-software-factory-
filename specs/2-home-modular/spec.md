# Feature Specification: Home modular (MVP)

**Feature Branch**: `2-home-modular`

**Created**: 2026-11-24

**Status**: Aprovada em 24/11/2026

**Input**: User description: "Fashion Retail App (codinome vitrine), home modular. Header, faixa promocional com contador e hero em carrossel ficam fora da lista reordenável. Abaixo do hero, uma lista ordenada de módulos vem de um JSON versionado no repositório e validado no CI. Tipo desconhecido é ignorado. Se a config falhar, o app usa um layout padrão embutido. Módulos v1: faixa informativa, atalhos de categoria, destaque de coleção, vitrine de produtos (`grid` ou `carousel`) e banner editorial. Também entram card único com variantes, skeleton, módulo vazio oculto, offline, imagem quebrada, contador expirado oculto, scroll preservado ao voltar e tracking por módulo (`module_id`, tipo, posição, layout). Fora: backoffice, personalização, A/B, UGC, busca, modo escuro, tablet e paisagem. Dados: catálogo de exemplo público atrás de um adaptador."

<!--
Spec de produto. Títulos das seções em inglês para o Spec Kit.
A spec técnica (plan.md) não faz parte desta etapa.
-->

## User Scenarios & Testing *(mandatory)*

Quem usa esta home é a pessoa no celular, em retrato, e o time que publica o layout. O nome visível do produto nesta spec é **Fashion Retail App**. O codinome é `vitrine`.

A prioridade de cada história usa P1, P2 e P3 e o MoSCoW do pedido. Onde a issue e o canvas ligado a ela discordavam, a escolha fechada está na seção Decisões (aprovadas por Tiago em 24/11/2026). O aceite desta issue exige Must e Should. Os Could ficam para o próximo corte.

### User Story 1 - Abrir a home e ver que ela está carregando (Priority: P1 — Must)

A pessoa abre o app e vê na hora a estrutura fixa da home e um skeleton por módulo, no formato daquele tipo. Um módulo que já chegou aparece sem esperar os outros e sem empurrar o que está acima dele.

**Why this priority**: Sem esse estado, uma home configurável parece travada. É a base das outras histórias.

**Independent Test**: Abrir a home com a resposta dos módulos atrasada e conferir estrutura fixa, skeleton por tipo e aparição independente.

**Acceptance Scenarios**:

1. **Given** a home tem módulos de tipos conhecidos e os dados ainda não chegaram, **When** a pessoa abre a home, **Then** a área do header, a área da faixa promocional e a área do hero estão presentes, e cada módulo abaixo do hero mostra um skeleton no formato daquele tipo.
2. **Given** um módulo terminou de carregar e outro ainda não, **When** o primeiro resolve, **Then** ele aparece e o conteúdo acima dele permanece no lugar.
3. **Given** a home acabou de abrir, **When** a pessoa olha o topo, **Then** a ordem visível é faixa promocional, header e hero, e o header está visível.
4. **Given** a home está aberta, **When** a pessoa rola para baixo, **Then** o header some. **When** ela rola para cima, **Then** o header volta.
5. **Given** o header está visível, **When** a pessoa toca o ícone de busca, **Then** abre um placeholder com o texto "em breve" e nenhuma tela de busca.
6. **Given** a home está aberta, **When** a pessoa olha a barra inferior, **Then** vê as abas Início, Categorias, Favoritos, Sacola e Conta, com Início ativa. As outras quatro aparecem e não abrem tela neste corte.

---

### User Story 2 - Publicar a zona modular sem uma versão nova do app (Priority: P1 — Must)

O time muda a ordem, a presença e o conteúdo dos módulos abaixo do hero publicando um JSON de layout. O app desenha só os módulos que entende. Um tipo que ele não implementa some, e o resto da home continua. Se o documento publicado não puder ser usado, a home mostra o último layout válido visto; sem nenhum, mostra o layout padrão embutido.

**Why this priority**: É o problema que esta issue existe para resolver. Campanha de moda não pode depender de um release.

**Independent Test**: Publicar um JSON válido com a ordem trocada e um módulo de tipo desconhecido no meio; em seguida, abrir a home com um documento que o app não consegue usar.

**Acceptance Scenarios**:

1. **Given** os módulos abaixo do hero têm ordem 30, 10 e 20, **When** a home renderiza, **Then** a ordem visível é 10, depois 20, depois 30.
2. **Given** dois módulos têm a mesma ordem, **When** a home renderiza, **Then** o que aparece primeiro no documento fica na frente.
3. **Given** o documento traz um módulo de tipo que esta versão do app não implementa, **When** a home renderiza, **Then** esse módulo não ocupa espaço, os módulos conhecidos aparecem, e fica registrado o `module_id`, o tipo e o motivo `unknown_type`.
4. **Given** um módulo conhecido está sem identificador estável ou sem tipo, **When** a home renderiza, **Then** só esse módulo é omitido e o restante aparece.
5. **Given** o documento de layout não pode ser usado e o app já viu um layout válido, **When** a pessoa abre a home, **Then** ela vê esse último layout válido, não o padrão embutido.
6. **Given** o documento de layout não pode ser usado e o app nunca viu um layout válido, **When** a pessoa abre a home, **Then** ela vê o padrão embutido: hero com 3 slides, atalhos de categoria e carrossel de produtos.
7. **Given** um pull request altera o JSON de layout em `config/home-layout` e a validação do schema aceita o documento, **When** esse pull request é aceito, **Then** o app busca o JSON numa URL estática versionada, guarda cache local com TTL de 15 minutos e mostra a nova ordem sem instalação de uma versão nova. A troca não acontece no meio da navegação: entra ao reabrir o app ou no pull-to-refresh.
8. **Given** um pull request altera o JSON e o documento não obedece ao schema, ou traz um tipo fora do catálogo v1, **When** a validação roda, **Then** o merge dessa publicação é recusado e esse documento não vira o layout publicado.
9. **Given** um módulo está com visibilidade desligada, ou com versão mínima de app maior que a instalada, **When** a home renderiza, **Then** esse módulo não aparece e os outros continuam. A janela `starts_at`/`ends_at` está na história 9.

---

### User Story 3 - Ver vitrines de produtos em grade ou carrossel (Priority: P1 — Must)

A pessoa vê peças do catálogo de exemplo na home, em grade de duas colunas ou em uma linha horizontal, conforme o layout publicado. Dá para comparar imagem, nome e preço e abrir o destino da peça.

**Why this priority**: É o caminho principal da home para uma peça. A métrica de conversão depende dele.

**Independent Test**: Publicar duas vitrines, uma `grid` e uma `carousel`, com itens do catálogo de exemplo, e percorrer os cenários abaixo sem rede de uma marca real.

**Acceptance Scenarios**:

1. **Given** a vitrine tem `layout: grid` ou não tem `layout`, **When** ela aparece, **Then** os cards ficam em duas colunas.
2. **Given** a vitrine tem `layout: carousel`, **When** ela aparece, **Then** os cards ficam em uma única linha horizontal, o primeiro card alinha na margem da página, o card seguinte aparece com peek de 20%, e ao soltar o gesto a linha para com um card alinhado na margem. A UX pode ajustar essa fração.
3. **Given** a vitrine tem um valor de `layout` que não é `grid` nem `carousel`, **When** ela aparece, **Then** ela usa grade de duas colunas e fica registrado um aviso com `module_id`, o campo, o valor recebido e o valor usado (`grid`).
4. **Given** a fonte devolve mais itens que o limite, **When** a vitrine aparece, **Then** o carrossel mostra no máximo 10 cards e a grade no máximo 6, e o restante só existe no destino de ver o resto, se esse destino estiver configurado.
5. **Given** o carrossel está no último card, **When** a pessoa olha a borda, **Then** não há peek depois dele. Se ver tudo como último card estiver configurado, esse último card abre uma PLP simples da coleção.
6. **Given** a fonte devolve um único item e o layout pedido é carrossel, **When** a vitrine aparece, **Then** aparece um card único, no padrão da grade, sem carrossel.
7. **Given** a fonte devolve zero itens, **When** a home renderiza, **Then** a vitrine inteira, inclusive o título, não aparece.
8. **Given** um item do catálogo de exemplo não tem preço, **When** a vitrine é montada, **Then** esse item não vira card.
9. **Given** um card tem imagem, nome e preço, **When** a pessoa olha o card, **Then** os três estão visíveis, junto de um controle de favorito e sem adicionar à sacola. O preço está em BRL, no formato `R$ 199,90`. A variante usada na home é a compacta.
10. **Given** o catálogo de exemplo traz desconto no item, **When** o card aparece, **Then** o preço original fica riscado e o percentual de desconto aparece.
11. **Given** a imagem do card falha, **When** o card aparece, **Then** um placeholder neutro ocupa a proporção da imagem e o card continua abrindo o destino configurado.
12. **Given** a pessoa toca um card de produto, **When** o destino é válido, **Then** a home abre uma PDP simples. **Given** ela toca ver o resto, **When** o destino é válido, **Then** a home abre uma PLP simples.
13. **Given** a pessoa usa leitor de tela num card do carrossel, **When** o foco chega nele, **Then** o anúncio inclui a posição do item no conjunto, o nome e o preço, e dá para ir ao item seguinte e ao anterior sem gesto de arrastar.

---

### User Story 4 - Percorrer o hero (Priority: P1 — Must)

A pessoa vê as campanhas do momento num carrossel fixo, acima da zona modular. Com dois ou mais slides, ele avança sozinho a cada 5 segundos, pausa quando a pessoa interage e não avança sozinho com leitor de tela ou redução de movimento.

**Why this priority**: O hero faz parte da estrutura pedida para o primeiro corte e a pausa é condição de acessibilidade.

**Independent Test**: Abrir a home com dois slides e com a redução de animação ligada e desligada.

**Acceptance Scenarios**:

1. **Given** o hero tem dois ou mais slides, a redução de movimento está desligada e o leitor de tela não está ativo, **When** a pessoa não interage, **Then** o hero avança sozinho a cada 5 segundos e o indicador de posição são pontos.
2. **Given** o hero está avançando sozinho, **When** a pessoa toca, arrasta ou move o foco do leitor de tela para o carrossel, **Then** o avanço automático pausa e só retoma 8 segundos depois, se o leitor de tela não estiver ativo e a redução de movimento estiver desligada.
3. **Given** o leitor de tela está ativo ou a redução de movimento está ligada, **When** a home mostra o hero, **Then** o hero não avança sozinho.
4. **Given** a pessoa toca um slide com destino de coleção ou campanha válido, **When** o toque acontece, **Then** a home abre uma PLP simples.
5. **Given** o hero tem um único slide, **When** a home renderiza, **Then** esse slide aparece, sem avanço automático e sem indicador.
6. **Given** o hero não tem slides, **When** a home renderiza, **Then** a área do hero não aparece.

---

### User Story 5 - Usar atalhos de categoria (Priority: P1 — Must)

A pessoa percorre atalhos com imagem e rótulo numa linha horizontal e abre o destino da categoria.

**Why this priority**: É o caminho curto para uma categoria, pedido no corte v1.

**Independent Test**: Publicar o módulo de atalhos com pelo menos dois itens e tocar um deles.

**Acceptance Scenarios**:

1. **Given** o módulo de atalhos está visível e tem itens, **When** a pessoa rola na horizontal, **Then** ela vê cada atalho com imagem e rótulo, e o item seguinte aparece com peek de 20% no início da lista. A UX pode ajustar essa fração.
2. **Given** a pessoa toca um atalho com destino de categoria válido, **When** o toque acontece, **Then** a home abre uma PLP simples dessa categoria.
3. **Given** a lista de atalhos vem vazia, **When** a home renderiza, **Then** o módulo inteiro, inclusive o título, não aparece.

---

### User Story 6 - Medir impressão e clique por módulo (Priority: P1 — Must)

Quem olha o resultado da home consegue separar impressão e clique por módulo, com identificador, tipo, posição visível e, na vitrine, o layout resolvido.

**Why this priority**: Sem isso não há como ler CTR nem conversão. As metas desses dois ficam para depois das duas primeiras semanas.

**Independent Test**: Exibir um módulo até o critério de impressão, tocar um item e ler o registro dos dois eventos.

**Acceptance Scenarios**:

1. **Given** pelo menos metade de um módulo fica visível por 1 segundo, **When** isso ocorre na mesma visualização da home, **Then** é registrado um único evento de impressão com `module_id`, tipo e posição visível. Na vitrine, o evento também leva o layout resolvido (`grid` ou `carousel`).
2. **Given** a pessoa toca um item ou um CTA de um módulo, **When** o toque acontece, **Then** é registrado um evento de clique com `module_id`, tipo, posição visível e, se o alvo é um item, a posição do item. Na vitrine, o clique também leva o layout resolvido.
3. **Given** um card de carrossel da vitrine fica pelo menos metade visível por 1 segundo, **When** isso ocorre, **Then** é registrado um evento de impressão daquele item com `module_id`, layout, posição do item e identificador do item no catálogo de exemplo.
4. **Given** a posição é calculada, **When** o evento sai, **Then** a posição é a ordem do que a pessoa viu, de cima para baixo, depois dos filtros de visibilidade, vigência e versão. O primeiro módulo visível tem posição 1. A posição não é o número cru de ordem do JSON.

---

### User Story 7 - Abrir a home sem rede (Priority: P1 — Must)

A pessoa sem rede vê a última home que o app ainda pode mostrar, com um aviso de offline, ou um estado de erro com ação de tentar de novo.

**Why this priority**: A issue inclui offline no corte. Uma config remota que em offline deixa a tela em branco quebra a home.

**Independent Test**: Abrir a home uma vez com rede, cortar a rede e abrir de novo; repetir o corte de rede sem nunca ter carregado a home.

**Acceptance Scenarios**:

1. **Given** o aparelho está offline e o app ainda tem conteúdo de home para mostrar, **When** a pessoa abre a home, **Then** ela vê esse conteúdo e um aviso visível de que está offline.
2. **Given** o aparelho está offline e o app não tem conteúdo de home para mostrar, **When** a pessoa abre a home, **Then** ela vê um estado de erro com uma ação de tentar de novo.

Conteúdo ainda disponível é o cache entre sessões do último layout válido e do último conteúdo. Sem esse cache, vale o segundo cenário.

---

### User Story 8 - Voltar para o mesmo ponto da home (Priority: P2 — Should)

A pessoa abre um destino a partir da home e, ao voltar, encontra a mesma rolagem vertical e a mesma posição horizontal de cada carrossel.

**Why this priority**: O pedido inclui preservação de scroll. O canvas classifica como Should. Should entra no aceite desta issue.

**Independent Test**: Rolar a home, mover um carrossel, abrir um destino e voltar pelo controle do app e pelo voltar do Android.

**Acceptance Scenarios**:

1. **Given** a pessoa rolou a home até um módulo e abriu um destino, **When** ela volta pelo controle do app ou pelo gesto ou botão voltar do Android, **Then** a rolagem vertical está no mesmo ponto e cada carrossel está na posição horizontal associada ao `module_id`.
2. **Given** o layout publicado mudou enquanto a pessoa estava no destino, **When** ela volta, **Then** a home mantém o layout que estava na tela. O layout novo entra ao reabrir o app ou no pull-to-refresh.

---

### User Story 9 - Respeitar a vigência de um módulo (Priority: P2 — Should)

O time coloca início e fim num módulo. Fora dessa janela, o módulo não aparece, mesmo que o documento ainda o liste.

**Why this priority**: O canvas classifica o agendamento como Should. Should entra no aceite desta issue.

**Independent Test**: Publicar um módulo com início no futuro e outro com fim no passado e abrir a home.

**Acceptance Scenarios**:

1. **Given** um módulo tem `starts_at` no futuro, **When** a home carrega antes desse instante, **Then** o módulo não aparece.
2. **Given** um módulo tem `ends_at` no passado, **When** a home carrega, **Then** o módulo não aparece, mesmo que o documento ainda o contenha.
3. **Given** o instante atual está dentro da janela, **When** a home carrega, **Then** o módulo segue as regras normais de tipo, fonte e visibilidade.

---

### User Story 10 - Ver a faixa promocional com contador (Priority: P2 — Should)

A pessoa vê o texto da oferta e um contador que anda a cada segundo. No instante final, a faixa some sem recarregar a home.

**Why this priority**: A issue coloca a faixa na estrutura fixa. O canvas classifica como Should. Should entra no aceite desta issue. A faixa é só da home neste corte.

**Independent Test**: Abrir a home com a faixa ativa e com o instante final já alcançado.

**Acceptance Scenarios**:

1. **Given** a faixa está ativa e tem instante final no futuro, **When** a home está aberta, **Then** a pessoa vê o texto e o contador, e o contador muda a cada segundo pelo relógio da config, não pelo relógio do aparelho.
2. **Given** o instante final configurado é alcançado com a home aberta, **When** esse instante passa, **Then** a faixa some sem recarregar a home e sem texto no lugar.
3. **Given** o instante final já passou quando a home abre, **When** a home renderiza, **Then** a faixa não aparece.

---

### User Story 11 - Ver um banner editorial (Priority: P2 — Should)

A pessoa vê um banner de largura da página, com texto alternativo, e o banner inteiro abre o destino configurado.

**Why this priority**: O canvas classifica como Should. A issue lista o banner entre os módulos v1. Should entra no aceite desta issue.

**Independent Test**: Publicar um banner com imagem, texto alternativo e destino, e repetir com a imagem falhando.

**Acceptance Scenarios**:

1. **Given** o banner tem imagem, texto alternativo e destino válido, **When** ele aparece, **Then** a imagem ocupa a largura da página, o texto alternativo fica disponível para tecnologia assistiva e um toque em qualquer ponto do banner abre uma PLP simples.
2. **Given** a imagem do banner falha e o destino é válido, **When** o banner aparece, **Then** um placeholder na proporção configurada permanece e o banner continua abrindo uma PLP simples.
3. **Given** o banner está sem imagem utilizável e sem destino, **When** a home renderiza, **Then** o módulo não aparece.

---

### User Story 12 - Ver uma faixa informativa (Priority: P3 — Could)

A pessoa vê uma linha curta de texto. Se houver destino, o toque abre esse destino.

**Why this priority**: Módulo v1 na issue. Could no canvas. Could fica para o próximo corte e não entra no aceite desta issue.

**Independent Test**: Publicar a faixa com texto longo e com destino, e outra sem destino.

**Acceptance Scenarios**:

1. **Given** a faixa informativa tem texto maior que a linha, **When** ela aparece, **Then** o texto fica em uma linha e o excesso é truncado.
2. **Given** a faixa tem destino válido de coleção ou categoria, **When** a pessoa toca nela, **Then** a home abre uma PLP simples.
3. **Given** a faixa não tem texto, **When** a home renderiza, **Then** o módulo não aparece.

---

### User Story 13 - Ver um destaque de coleção (Priority: P3 — Could)

A pessoa vê um bloco com texto, um contador opcional, um CTA e um carrossel de imagens da coleção.

**Why this priority**: Módulo v1 na issue. Could no canvas, por ser o módulo mais composto. Could fica para o próximo corte e não entra no aceite desta issue.

**Independent Test**: Publicar o destaque com texto, CTA e de duas a seis imagens, e outro sem imagens.

**Acceptance Scenarios**:

1. **Given** o destaque tem texto, CTA com destino válido e de duas a seis imagens, **When** ele aparece, **Then** o bloco de texto e o carrossel de imagens estão visíveis, o carrossel usa peek de 20% sem pontos nem setas, e o CTA abre uma PLP simples.
2. **Given** há um contador configurado, **When** o destaque aparece, **Then** o contador está visível junto do texto.
3. **Given** não há imagens utilizáveis, **When** a home renderiza, **Then** o módulo inteiro, inclusive o título, não aparece.

---

### Edge Cases

- **Módulo vazio oculto.** Fonte sem itens, faixa sem texto, banner sem imagem utilizável e sem destino, atalhos sem itens, destaque sem imagens: o módulo inteiro fica oculto, inclusive o título. A home não mostra um bloco "nenhum produto".
- **Offline.** Conteúdo ainda disponível é o cache entre sessões do último layout e do último conteúdo. Com esse cache, a home aparece com aviso de offline. Sem ele, estado de erro com tentar de novo.
- **Imagem quebrada.** Card, banner, atalho e imagem do destaque trocam a imagem por um placeholder neutro na proporção prevista. O alvo continua abrindo o destino válido. Imagem de produto é original, licenciada para este uso, ou placeholder.
- **Contador expirado.** O relógio é a data da config. A faixa promocional some, com a home aberta ou ao abrir, sem reload e sem texto no lugar.
- **Tipo desconhecido.** O CI recusa o documento. Se uma versão do app ainda receber o tipo, omite o módulo, os outros renderizam, e o motivo `unknown_type` fica registrado. Um tipo de fase 2, como galeria social, conta como desconhecido nesta versão.
- **Config que não pode ser usada.** O último layout válido visto vence o padrão embutido. Sem nenhum layout válido visto, entra o padrão embutido. O JSON vem de URL estática versionada, com cache local e TTL de 15 minutos.
- **Scroll preservado ao voltar.** Rolagem vertical e posição horizontal dos carrosséis por `module_id` sobrevivem à volta. Um layout novo não troca no meio da navegação.
- **Preço ausente.** O item não entra na vitrine.
- **Um item em carrossel.** Vira card único, sem carrossel.
- **Layout de vitrine ilegível.** Cai para grade e gera aviso de configuração.
- **Destino ausente.** Não navega e não mostra mensagem.
- **Destino inválido.** Não é clicável e gera log ou evento de erro.
- **Hero com menos de dois slides.** Zero slides: a área não aparece. Um slide: sem avanço automático e sem indicador.
- **Leitor de tela ou redução de movimento.** O hero não avança sozinho.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O app MUST apresentar faixa promocional, header e hero, nessa ordem, como estrutura fixa da home, fora da lista reordenável da zona abaixo do hero. Ao rolar para baixo o header MUST sumir; ao rolar para cima MUST voltar.
- **FR-002**: O app MUST renderizar a zona abaixo do hero como a lista de módulos do layout publicado, em ordem crescente. Empate de ordem MUST ser resolvido pela posição no documento, o anterior primeiro.
- **FR-003**: O app MUST omitir um módulo cujo tipo esta versão não implementa, MUST manter os demais, e MUST registrar `module_id`, tipo e motivo `unknown_type`.
- **FR-004**: O app MUST omitir um módulo sem identificador estável ou sem tipo, e MUST manter os demais.
- **FR-005**: Quando a config falha e o app já viu um layout válido, o app MUST usar esse último layout válido, não o padrão embutido. Sem layout válido visto, o app MUST mostrar o padrão embutido: hero com 3 slides, atalhos de categoria e carrossel de produtos.
- **FR-006**: A publicação do layout MUST ser um documento JSON versionado, alterado por pull request. A validação de schema no CI MUST recusar o merge quando o documento não obedece ao schema, inclusive quando traz um tipo fora do catálogo v1. Documento que não é JSON, módulo sem identificador estável e módulo sem tipo MUST fazer parte do que o schema recusa. O arquivo do schema em si fica para a spec técnica.
- **FR-007**: Depois que um pull request de layout é aceito e a validação passa, a home MUST poder mostrar a mudança sem instalação de uma versão nova do app. O JSON MUST ser servido por URL estática versionada, com cache local e TTL de 15 minutos. O app vive em `apps/vitrine` e o layout em `config/home-layout`, neste repositório. A home MUST buscar de novo ao reabrir o app ou no pull-to-refresh. Um layout novo MUST NOT substituir o da tela no meio da navegação.
- **FR-008**: Enquanto os dados de um módulo não chegam, o app MUST mostrar um skeleton no formato daquele tipo. Um módulo MUST poder aparecer antes dos outros sem deslocar o conteúdo acima dele.
- **FR-009**: O app MUST ocultar por inteiro, inclusive o título, um módulo cuja fonte visível está vazia.
- **FR-010**: A vitrine MUST usar grade de duas colunas quando `layout` é `grid`, quando `layout` está ausente e quando `layout` não é um valor conhecido. No caso do valor desconhecido, o app MUST registrar aviso com `module_id`, campo, valor recebido e valor usado.
- **FR-011**: Com `layout: carousel` e mais de um item, a vitrine MUST ser uma linha horizontal com snap por card, primeiro card alinhado à margem e peek de 20% no card seguinte. No último card MUST NOT haver peek. A UX pode ajustar a fração. Esse carrossel MUST NOT mostrar pontos nem setas.
- **FR-012**: A vitrine em carrossel MUST mostrar no máximo 10 itens. A vitrine em grade MUST mostrar no máximo 6 itens. Itens além do limite só ficam acessíveis pelo destino de ver o resto, quando esse destino está configurado.
- **FR-013**: Com um único item e layout de carrossel, a vitrine MUST mostrar um card único no padrão da grade, sem carrossel.
- **FR-014**: O card da home MUST ser a variante compacta. A variante full fica só como contrato do mesmo componente e MUST NOT ser construída nesta issue. No compacto, imagem, nome, preço e favorito MUST estar visíveis quando o item entra na vitrine. Adicionar à sacola MUST NOT aparecer no compacto. Item sem preço MUST NOT entrar. O preço MUST estar em BRL, no formato `R$ 199,90`. Com desconto, o card MUST mostrar o preço original riscado e o percentual de desconto.
- **FR-015**: Com imagem quebrada, o app MUST mostrar um placeholder neutro na proporção da imagem e MUST manter o alvo acionável.
- **FR-016**: Um toque em card de produto com destino válido MUST abrir uma PDP simples, com imagem, nome, preço, favorito e adicionar à sacola. Um toque em categoria, coleção, banner, slide, faixa promocional, ver o resto ou CTA de coleção com destino válido MUST abrir uma PLP simples, com título e grade, sem filtro. Destino ausente MUST NOT navegar e MUST NOT mostrar mensagem. Destino inválido MUST NOT ser clicável e MUST gerar log ou evento de erro. O formato do identificador de destino fica para a spec técnica.
- **FR-017**: Com dois ou mais slides, sem leitor de tela ativo e sem redução de movimento, o hero MUST avançar sozinho a cada 5 segundos, MUST mostrar pontos como indicador e MUST pausar em toque, arrasto e foco. A retomada MUST ocorrer 8 segundos depois da interação, só se o leitor de tela não estiver ativo e a redução de movimento estiver desligada. Com leitor de tela ou redução de movimento, o hero MUST NOT avançar sozinho. Com um slide, o hero MUST NOT avançar sozinho e MUST NOT mostrar indicador. Com zero slides, a área do hero MUST NOT aparecer.
- **FR-018**: Os atalhos de categoria MUST ser uma linha horizontal de itens com imagem e rótulo, com peek de 20% no início da lista. A UX pode ajustar a fração. Esse carrossel MUST NOT mostrar pontos nem setas.
- **FR-019**: O app MUST registrar impressão de módulo uma vez por visualização da home quando pelo menos metade do módulo fica visível por 1 segundo, com `module_id`, tipo e posição visível. A vitrine MUST incluir o layout resolvido.
- **FR-020**: O app MUST registrar clique de módulo com `module_id`, tipo e posição visível, e a posição do item quando o alvo é um item. A vitrine MUST incluir o layout resolvido.
- **FR-021**: O app MUST registrar impressão de item de carrossel da vitrine quando pelo menos metade do card fica visível por 1 segundo, com `module_id`, layout, posição do item e identificador do item no catálogo de exemplo.
- **FR-022**: A posição do módulo nos eventos MUST ser a posição visível depois dos filtros, começando em 1 no primeiro módulo que a pessoa pode ver.
- **FR-023**: A ferramenta que recebe os eventos fica para a spec técnica. Os eventos desta spec MUST carregar as propriedades acima seja qual for a ferramenta escolhida depois.
- **FR-024**: Ao voltar de um destino pelo app ou pelo voltar do Android, o app MUST restaurar a rolagem vertical da home e a posição horizontal de cada carrossel pelo `module_id`. Um layout publicado no meio da navegação MUST NOT trocar o que está na tela.
- **FR-025**: Com a faixa promocional ativa, o app MUST mostrar o texto e um contador que atualiza a cada segundo pelo relógio da config. Ao alcançar o instante final, a faixa MUST sumir sem recarregar a home e sem texto no lugar. A faixa MUST ser só da home neste corte.
- **FR-026**: O app MUST omitir módulo com visibilidade desligada ou com versão mínima maior que a do app instalado.
- **FR-027**: Fora da janela `starts_at`/`ends_at` o app MUST omitir o módulo. Dentro da janela, o módulo segue as outras regras.
- **FR-028**: Offline, se houver cache entre sessões do último layout e do último conteúdo, o app MUST mostrá-lo com um aviso visível de offline. Sem esse cache, o app MUST mostrar erro e uma ação de tentar de novo.
- **FR-029**: O banner editorial MUST ocupar a largura da página, MUST ter texto alternativo quando há imagem, e MUST abrir uma PLP simples quando o destino é válido.
- **FR-030**: A faixa informativa não entra no aceite desta issue. Quando for construída, ela MUST ser uma linha, MUST truncar o excesso e, com destino válido, MUST abrir uma PLP simples.
- **FR-031**: O destaque de coleção não entra no aceite desta issue. Quando for construído, ele MUST mostrar texto, CTA e carrossel com peek de 20%, sem pontos nem setas, quando há de duas a seis imagens utilizáveis. O contador MUST aparecer quando está configurado. O CTA com destino válido MUST abrir uma PLP simples.
- **FR-032**: A interface MUST seguir WCAG 2.2 AA, com alvo de toque de 48 dp. Imagens configuráveis que aparecem MUST ter texto alternativo. Cards e CTAs MUST ter nome que tecnologia assistiva lê. Um carrossel MUST ser percorrível sem gesto de arrastar. Carrosséis que não são o hero MUST NOT mostrar pontos nem setas.
- **FR-033**: Os produtos, preços, coleções e imagens desta home MUST vir de um catálogo de exemplo público, atrás de uma camada adaptadora. O app MUST NOT usar nome, catálogo, imagem ou documento interno de um varejista real. Imagem MUST ser original, licenciada para este uso, ou placeholder.
- **FR-034**: O nome visível MUST ser Fashion Retail App. O nome provisório do protótipo fica descartado.
- **FR-035**: O idioma da interface MUST ser pt-BR.
- **FR-036**: O header MUST mostrar um ícone de busca. O toque MUST abrir um placeholder com o texto "em breve". Esta spec MUST NOT exigir tela de busca nem resultados.
- **FR-037**: Um tipo fora do catálogo v1 MUST fazer o CI recusar o documento. O app também MUST omitir esse módulo.
- **FR-038**: A home MUST mostrar uma tab bar com as abas Início, Categorias, Favoritos, Sacola e Conta, nessa ordem. Só Início MUST funcionar neste corte. As outras quatro MUST aparecer e MUST NOT abrir tela.

### MoSCoW

| Item | MoSCoW | Onde está |
| --- | --- | --- |
| Renderer da zona modular, ordem, tipo desconhecido omitido, schema no CI, layout padrão embutido | Must | Histórias 1 e 2, FR-002 a FR-007 |
| Skeleton e aparição independente dos módulos | Must | História 1, FR-008 |
| Vitrine em grade e em carrossel, limites 6 e 10, card compacto, módulo vazio oculto, imagem quebrada | Must | História 3, FR-009 a FR-015 |
| Hero com avanço automático, pausa e respeito à redução de animação | Must | História 4, FR-017 |
| Atalhos de categoria | Must | História 5, FR-018 |
| Tracking de impressão e clique por módulo, com layout na vitrine | Must | História 6, FR-019 a FR-023 |
| Offline com aviso ou erro acionável | Must | História 7, FR-028 |
| Volta com scroll preservado | Should | História 8, FR-024 |
| Vigência (`starts_at` / `ends_at`) | Should | História 9, FR-027 |
| Faixa promocional com contador que some ao expirar | Should | História 10, FR-025 |
| Visibilidade desligada e versão mínima | Must | História 2 cenário 9, FR-026 |
| Tab bar de cinco abas, só Início funcional | Must | História 1, FR-038 |
| Ícone de busca com placeholder | Must | História 1, FR-036 |
| Banner editorial | Should | História 11, FR-029 |
| Faixa informativa | Could | História 12, FR-030 |
| Destaque de coleção | Could | História 13, FR-031 |
| Galeria social / UGC, backoffice, personalização, A/B, busca, modo escuro, tablet, paisagem, iOS | Won't (nesta issue) | Fora desta spec |

O aceite desta issue exige os itens Must e Should. Faixa informativa e destaque de coleção continuam descritos e ficam para o próximo corte. A tabela registra a classificação.

### Key Entities *(include if feature involves data)*

- **Layout publicado**: documento versionado que descreve a faixa promocional, os slides do hero e a lista ordenada de módulos. Tem uma versão de layout e uma versão de schema. Não é uma tela desenhada à mão no app.
- **Módulo**: unidade da zona abaixo do hero. Tem identificador estável (`module_id`), tipo, ordem, título opcional, janela opcional de vigência, visibilidade, versão mínima de app opcional e destino opcional. Os tipos v1 são `info_strip`, `category_shortcuts`, `collection_split`, `product_grid` e `editorial_banner`.
- **Vitrine (`product_grid`)**: módulo de produtos com layout resolvido `grid` ou `carousel`, limite e destino opcional de ver o resto.
- **Card de produto**: representação de um item do catálogo de exemplo. A home usa a variante compacta, com imagem, nome, preço e favorito. A variante full existe só como contrato do mesmo componente. Adicionar à sacola fica na PDP simples.
- **Faixa promocional**: elemento fixo da home, com texto e instante final lido da config. Não entra na lista ordenada de módulos e não aparece em outras telas neste corte.
- **Hero**: elemento fixo, com slides. Cada slide tem identificador, imagem, texto alternativo e destino opcional.
- **Item de catálogo de exemplo**: produto, preço e coleção servidos pela camada adaptadora. O identificador usado no tracking é o identificador desse catálogo de exemplo.
- **Layout padrão embutido**: layout que viaja com o app. Contém hero com 3 slides, atalhos de categoria e carrossel de produtos. Entra só quando não há último layout válido visto.
- **Evento de home**: registro de impressão, clique, omissão de módulo, aviso de configuração, destino inválido ou impressão de item. Carrega as propriedades dos FR-019 a FR-021. A ferramenta que recebe o evento fica para a spec técnica.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma pessoa consegue alterar a ordem ou a presença de um módulo só com um pull request no JSON de layout que a validação de schema aceita, e a home mostra essa alteração sem instalação de uma versão nova do app. O JSON novo fica elegível no máximo no TTL de 15 minutos, ou antes, ao reabrir o app ou no pull-to-refresh. Não há meta numérica de tempo de publicação neste corte.
- **SC-002**: A partir dos eventos, dá para calcular impressões, cliques e a razão clique/impressão por `module_id`, tipo, posição visível e, na vitrine, layout. Dá para contar também a passagem da home para o destino aberto a partir de um módulo. Não há baseline. CTR, conversão e profundidade de scroll são medidos nas duas primeiras semanas; as metas desses números vêm depois. Referência inicial: tempo até o primeiro módulo abaixo de 2 segundos em 4G, e taxa de módulos ignorados abaixo de 1%.
- **SC-003**: Num layout com um módulo de tipo não implementado entre módulos válidos, os módulos válidos aparecem e o módulo desconhecido não ocupa espaço. Um documento com tipo desconhecido não passa no CI.
- **SC-004**: Com o layout publicado inutilizável, a pessoa vê o último layout válido visto ou, se nunca houve um, o padrão embutido. A tela não fica em branco.
- **SC-005**: Um módulo cuja fonte volta vazia não aparece, e o título desse módulo também não aparece.
- **SC-006**: Ao voltar de um destino, a rolagem vertical da home está no mesmo ponto em que estava antes da saída.
- **SC-007**: Com a home aberta, no instante final da faixa, a faixa deixa de ser visível sem recarregar a home e sem texto no lugar.
- **SC-008**: Um card cuja imagem falha continua com área acionável e abre o destino configurado.

## Assumptions

- O primeiro corte visível desta issue é a home num telefone Android, em retrato, em pt-BR. O pedido cita React Native e Material 3. A constituição deixa a escolha de stack para a spec técnica. Esta spec não escolhe biblioteca nem lista virtualizada. Os dois lugares do monorepo estão em FR-007.
- A posição visível usada no tracking começa em 1.
- Uma visualização da home, para o "uma vez" da impressão, vai da entrada na home até a saída. Uma nova entrada pode registrar de novo.
- Textos de exemplo nesta spec são ilustração. O microcopy fechado pertence à ux-spec.
- O catálogo de exemplo pode ter forma diferente de um catálogo real futuro. A camada adaptadora isola essa troca. O contrato dos campos nasce na spec técnica.
- `plan.md` não acompanha este arquivo. A spec técnica só começa depois da ux-spec aceita e do rótulo `ready-to-implement` aplicado por uma pessoa.
- Tiago aprovou esta spec de produto em 24/11/2026. O próximo passo é a ux-spec, depois do rótulo `ready-for-ux`. Quem escreveu esta spec não aplica `ready-for-ux` nem `ready-to-implement`.

## Sources and constraints *(mandatory for this factory)*

- **Fontes permitidas:** comportamento observável publicamente em apps de varejo de moda, sem nome de empresa; a issue #2 e a triagem no corpo dela; o canvas de produto ligado pela issue (lido); a constituição; `factory/config.yaml`; os rascunhos em `docs/backlog/` só como contexto de fábrica, não como comportamento já aceito.
- **Fontes proibidas:** código, dados, imagens e documentos internos de terceiros. Nenhum varejista real é nomeado nesta spec. O protótipo ligado na issue não foi lido: a chamada ao arquivo falhou por limite do plano, e a triagem já registrava que ele estava sem QA visual. O conteúdo dele não entra aqui. O post de Slack citado na issue foi lido só pela citação no corpo da issue. Não houve acesso ao Slack.
- **Fora desta spec:**
  - Backoffice visual para editar o layout.
  - Personalização por pessoa ou segmento.
  - Teste A/B de layout ou de ordem.
  - Galeria social e UGC, incluindo moderação e direito de imagem de terceiros.
  - Tela de busca e resultados de busca. O ícone do header só abre o placeholder "em breve".
  - Modo escuro.
  - Tablet, paisagem e iOS.
  - Vídeo no hero.
  - Painel próprio de performance dos módulos.
  - Pré-visualização do layout antes do pull request.
  - Regras dinâmicas de fonte, como "mais vendidos", que não sejam uma coleção já pronta no catálogo de exemplo.
  - Sacola, checkout, conta e pagamento. A PDP simples e a PLP simples entram só como destino.
  - Telas das abas Categorias, Favoritos, Sacola e Conta. A barra aparece; só Início funciona.
  - Faixa promocional fora da home.
  - Escolha de stack, biblioteca de interface, loja de apps, formato do identificador de destino e ferramenta de eventos. Isso fica para a spec técnica, depois da UX aceita.
  - Código do produto e `plan.md` neste pull request.

## Decisões (aprovadas por Tiago em 24/11/2026)

- **Q1.** Produto abre uma PDP simples; categoria, coleção e banner abrem a PLP.
  Justificativa: dois destinos bastam para medir a conversão da home sem construir a navegação completa.
- **Q2.** O header some ao rolar para baixo e volta ao subir.
  Justificativa: libera a vitrine no scroll e devolve a marca e a busca quando a pessoa sobe.
- **Q3.** A ordem visual é faixa promocional, depois header, depois hero.
  Justificativa: a oferta fica no topo e o hero continua sendo a porta da zona modular.
- **Q4.** O hero avança a cada 5 segundos, retoma 8 segundos depois da interação e pausa com leitor de tela ou redução de movimento.
  Justificativa: 5 segundos dão tempo de ler o slide, e a pausa de acessibilidade não é opcional.
- **Q5.** Com zero slides o hero não aparece; com um slide não há avanço automático nem indicador.
  Justificativa: um único slide é um banner, e uma área vazia no topo não deve ocupar a home.
- **Q6.** O nome visível é Fashion Retail App; o nome provisório ALVA fica descartado.
  Justificativa: o protótipo não passou por QA visual, e o nome da issue já serve para este corte.
- **Q7.** Não há baseline, porque o produto é novo. Mede-se nas duas primeiras semanas e as metas vêm depois. Referência inicial: tempo até o primeiro módulo abaixo de 2 segundos em 4G e taxa de módulos ignorados abaixo de 1%.
  Justificativa: fixar CTR ou conversão antes de ter tráfego inventa um alvo; as duas referências protegem velocidade e robustez.
- **Q8.** O JSON é servido por URL estática versionada, com cache local e TTL de 15 minutos. Se a config falhar, o último layout válido visto vence o padrão embutido.
  Justificativa: uma URL estática evita backend neste corte, e 15 minutos limitam campanha velha sem exigir release.
- **Q9.** Monorepo neste repositório: app em `apps/vitrine` e layout em `config/home-layout`.
  Justificativa: o JSON versionado e o CI ficam no mesmo pull request que o app.
- **Q10.** O padrão embutido tem hero com 3 slides, atalhos de categoria e carrossel de produtos.
  Justificativa: cobre a estrutura fixa e os dois caminhos Must quando não há config utilizável.
- **Q11.** O CI recusa tipo desconhecido; o app também omite o módulo.
  Justificativa: o CI impede publicar lixo, e a omissão protege uma versão do app que ainda não conhece o tipo.
- **Q12.** Peek de 20% em todos os carrosséis; a UX pode ajustar.
  Justificativa: um único valor fecha o MVP e a UX ainda pode calibrar o mesmo comportamento.
- **Q13.** O header tem ícone de busca que abre um placeholder "em breve"; a busca fica fora do escopo.
  Justificativa: o lugar na interface fica reservado sem construir resultados neste corte.
- **Q14.** O card compacto tem favorito e não tem adicionar à sacola; adicionar à sacola fica só na PDP.
  Justificativa: favorito é um toque na home; a sacola pede um passo que não cabe no card.
- **Q15.** Esta issue entrega a variante compacta e o contrato do card; a PLP entra só como destino simples.
  Justificativa: a variante full e uma PLP completa não são necessárias para a home funcionar.
- **Q16.** A home atualiza ao reabrir o app ou com pull-to-refresh; um layout novo não troca no meio da navegação.
  Justificativa: trocar o layout com a pessoa no destino quebra o scroll que ela espera na volta.
- **Q17.** O contador usa o relógio do servidor, a data da config; ao expirar a faixa some, sem texto.
  Justificativa: o relógio do aparelho mente, e um texto pós-fim é outro estado que este corte não precisa.
- **Q18.** Destino ausente não navega e não mostra mensagem; destino inválido não é clicável e gera log ou evento de erro.
  Justificativa: ausência pode ser intencional; inválido é falha de publicação e precisa de registro, sem destino padrão que a esconda.
- **Q19.** O idioma da interface é pt-BR.
  Justificativa: a issue, o canvas e o público deste primeiro corte estão em português.
- **Q20.** WCAG 2.2 AA, com alvo de toque de 48 dp.
  Justificativa: 48 dp é o alvo de toque do Android e cobre o mínimo deste aparelho.
- **Q21.** O aceite desta issue exige Must e Should; os Could ficam para o próximo corte.
  Justificativa: scroll, vigência, faixa e banner já estão no pedido operacional; faixa informativa e destaque podem esperar.
- **Q22.** O formato do identificador de destino e a ferramenta de eventos ficam para a spec técnica.
  Justificativa: esta spec fecha o que o evento carrega, não o cano por onde ele sai.
- **Q23.** O indicador de posição do hero são pontos.
  Justificativa: pontos cabem no slide sem competir com o texto da campanha.
- **Q24.** A faixa promocional é só da home neste corte.
  Justificativa: repetir a faixa em outras telas pede um componente global que não está neste corte.
- **Q25.** Quando há desconto, o card mostra o preço original riscado e o percentual de desconto.
  Justificativa: os dois sinais são o que a pessoa usa para reconhecer oferta na vitrine.
- **Q26.** O offline usa o cache entre sessões do último layout e do último conteúdo.
  Justificativa: a sessão atual some quando o app fecha, e a home offline precisa sobreviver a isso.
- **Q27.** A home mostra uma tab bar de cinco abas (Início, Categorias, Favoritos, Sacola, Conta); só Início funciona neste corte.
  Justificativa: a barra é a moldura do app, e as outras abas sem tela esperam o corte seguinte.
- **Q28.** Preços em BRL, no formato `R$ 199,90`.
  Justificativa: o catálogo de exemplo deste corte é em reais e o formato com vírgula é o de pt-BR.
- **Q29.** Carrosséis que não são o hero não mostram pontos nem setas, só o peek.
  Justificativa: o peek já indica que a linha continua, e pontos em cada módulo poluem a home.
