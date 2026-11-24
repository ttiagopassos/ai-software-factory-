# Feature Specification: Home modular (MVP)

**Feature Branch**: `2-home-modular`

**Created**: 2026-11-24

**Status**: Draft

**Input**: User description: "Fashion Retail App (codinome vitrine), home modular. Header, faixa promocional com contador e hero em carrossel ficam fora da lista reordenável. Abaixo do hero, uma lista ordenada de módulos vem de um JSON versionado no repositório e validado no CI. Tipo desconhecido é ignorado. Se a config falhar, o app usa um layout padrão embutido. Módulos v1: faixa informativa, atalhos de categoria, destaque de coleção, vitrine de produtos (`grid` ou `carousel`) e banner editorial. Também entram card único com variantes, skeleton, módulo vazio oculto, offline, imagem quebrada, contador expirado oculto, scroll preservado ao voltar e tracking por módulo (`module_id`, tipo, posição, layout). Fora: backoffice, personalização, A/B, UGC, busca, modo escuro, tablet e paisagem. Dados: catálogo de exemplo público atrás de um adaptador."

<!--
Spec de produto. Títulos das seções em inglês para o Spec Kit.
A spec técnica (plan.md) não faz parte desta etapa.
-->

## User Scenarios & Testing *(mandatory)*

Quem usa esta home é a pessoa no celular, em retrato, e o time que publica o layout. O nome visível do produto nesta spec é **Fashion Retail App**. O codinome é `vitrine`.

A prioridade de cada história usa P1, P2 e P3 e o MoSCoW do pedido. Onde a issue e o canvas ligado a ela discordam, a história não escolhe: aponta a pergunta em aberto.

### User Story 1 - Abrir a home e ver que ela está carregando (Priority: P1 — Must)

A pessoa abre o app e vê na hora a estrutura fixa da home e um skeleton por módulo, no formato daquele tipo. Um módulo que já chegou aparece sem esperar os outros e sem empurrar o que está acima dele.

**Why this priority**: Sem esse estado, uma home configurável parece travada. É a base das outras histórias.

**Independent Test**: Abrir a home com a resposta dos módulos atrasada e conferir estrutura fixa, skeleton por tipo e aparição independente.

**Acceptance Scenarios**:

1. **Given** a home tem módulos de tipos conhecidos e os dados ainda não chegaram, **When** a pessoa abre a home, **Then** a área do header, a área da faixa promocional e a área do hero estão presentes, e cada módulo abaixo do hero mostra um skeleton no formato daquele tipo.
2. **Given** um módulo terminou de carregar e outro ainda não, **When** o primeiro resolve, **Then** ele aparece e o conteúdo acima dele permanece no lugar.
3. **Given** a home acabou de abrir, **When** a pessoa olha o topo, **Then** o header está visível. O que acontece com o header depois que a pessoa rola está em aberto (Q2).

---

### User Story 2 - Publicar a zona modular sem uma versão nova do app (Priority: P1 — Must)

O time muda a ordem, a presença e o conteúdo dos módulos abaixo do hero publicando um JSON de layout. O app desenha só os módulos que entende. Um tipo que ele não implementa some, e o resto da home continua. Se o documento publicado não puder ser usado, a home mostra o layout padrão embutido.

**Why this priority**: É o problema que esta issue existe para resolver. Campanha de moda não pode depender de um release.

**Independent Test**: Publicar um JSON válido com a ordem trocada e um módulo de tipo desconhecido no meio; em seguida, abrir a home com um documento que o app não consegue usar.

**Acceptance Scenarios**:

1. **Given** os módulos abaixo do hero têm ordem 30, 10 e 20, **When** a home renderiza, **Then** a ordem visível é 10, depois 20, depois 30.
2. **Given** dois módulos têm a mesma ordem, **When** a home renderiza, **Then** o que aparece primeiro no documento fica na frente.
3. **Given** o documento traz um módulo de tipo que esta versão do app não implementa, **When** a home renderiza, **Then** esse módulo não ocupa espaço, os módulos conhecidos aparecem, e fica registrado o `module_id`, o tipo e o motivo `unknown_type`.
4. **Given** um módulo conhecido está sem identificador estável ou sem tipo, **When** a home renderiza, **Then** só esse módulo é omitido e o restante aparece.
5. **Given** o documento de layout não pode ser usado, **When** a pessoa abre a home, **Then** ela vê o layout padrão embutido, com tipos que o app conhece.
6. **Given** um pull request altera o JSON de layout e a validação do schema aceita o documento, **When** esse pull request é aceito, **Then** a home consegue mostrar a nova ordem sem instalação de uma versão nova do app. O caminho de runtime e o prazo estão em aberto (Q8, Q9).
7. **Given** um pull request altera o JSON e o documento não obedece ao schema, **When** a validação roda, **Then** o merge dessa publicação é recusado e esse documento não vira o layout publicado.
8. **Given** um módulo está com visibilidade desligada, ou com versão mínima de app maior que a instalada, **When** a home renderiza, **Then** esse módulo não aparece e os outros continuam. A janela `starts_at`/`ends_at` está na história 9.

---

### User Story 3 - Ver vitrines de produtos em grade ou carrossel (Priority: P1 — Must)

A pessoa vê peças do catálogo de exemplo na home, em grade de duas colunas ou em uma linha horizontal, conforme o layout publicado. Dá para comparar imagem, nome e preço e abrir o destino da peça.

**Why this priority**: É o caminho principal da home para uma peça. A métrica de conversão depende dele.

**Independent Test**: Publicar duas vitrines, uma `grid` e uma `carousel`, com itens do catálogo de exemplo, e percorrer os cenários abaixo sem rede de uma marca real.

**Acceptance Scenarios**:

1. **Given** a vitrine tem `layout: grid` ou não tem `layout`, **When** ela aparece, **Then** os cards ficam em duas colunas.
2. **Given** a vitrine tem `layout: carousel`, **When** ela aparece, **Then** os cards ficam em uma única linha horizontal, o primeiro card alinha na margem da página, o card seguinte aparece parcialmente na borda, e ao soltar o gesto a linha para com um card alinhado na margem.
3. **Given** a vitrine tem um valor de `layout` que não é `grid` nem `carousel`, **When** ela aparece, **Then** ela usa grade de duas colunas e fica registrado um aviso com `module_id`, o campo, o valor recebido e o valor usado (`grid`).
4. **Given** a fonte devolve mais itens que o limite, **When** a vitrine aparece, **Then** o carrossel mostra no máximo 10 cards e a grade no máximo 6, e o restante só existe no destino de ver o resto, se esse destino estiver configurado.
5. **Given** o carrossel está no último card, **When** a pessoa olha a borda, **Then** não há peek depois dele. Se ver tudo como último card estiver configurado, esse último card abre o destino da coleção.
6. **Given** a fonte devolve um único item e o layout pedido é carrossel, **When** a vitrine aparece, **Then** aparece um card único, no padrão da grade, sem carrossel.
7. **Given** a fonte devolve zero itens, **When** a home renderiza, **Then** a vitrine inteira, inclusive o título, não aparece.
8. **Given** um item do catálogo de exemplo não tem preço, **When** a vitrine é montada, **Then** esse item não vira card.
9. **Given** um card tem imagem, nome e preço, **When** a pessoa olha o card, **Then** os três estão visíveis. A variante usada na home é a compacta.
10. **Given** a imagem do card falha, **When** o card aparece, **Then** um placeholder neutro ocupa a proporção da imagem e o card continua abrindo o destino configurado.
11. **Given** a pessoa toca um card ou o controle de ver o resto, **When** o destino está configurado, **Then** a home abre esse destino. Qual tela é a PDP e qual é a PLP está em aberto (Q1).
12. **Given** a pessoa usa leitor de tela num card do carrossel, **When** o foco chega nele, **Then** o anúncio inclui a posição do item no conjunto, o nome e o preço, e dá para ir ao item seguinte e ao anterior sem gesto de arrastar.

---

### User Story 4 - Percorrer o hero (Priority: P1 — Must)

A pessoa vê as campanhas do momento num carrossel fixo, acima da zona modular. Com dois ou mais slides, ele avança sozinho, pausa quando a pessoa interage e não avança sozinho se o aparelho pede para reduzir animação.

**Why this priority**: O hero faz parte da estrutura pedida para o primeiro corte e a pausa é condição de acessibilidade.

**Independent Test**: Abrir a home com dois slides e com a redução de animação ligada e desligada.

**Acceptance Scenarios**:

1. **Given** o hero tem dois ou mais slides e a redução de animação do aparelho está desligada, **When** a pessoa não interage, **Then** o hero avança sozinho e mostra um indicador de posição.
2. **Given** o hero está avançando sozinho, **When** a pessoa toca, arrasta ou move o foco do leitor de tela para o carrossel, **Then** o avanço automático pausa e só retoma depois de um período sem interação.
3. **Given** a redução de animação do aparelho está ligada, **When** a home mostra o hero, **Then** o hero não avança sozinho.
4. **Given** a pessoa toca um slide com destino configurado, **When** o toque acontece, **Then** a home abre esse destino. A tela de destino está em aberto (Q1). O intervalo e o tempo de retomada estão em aberto (Q4). O hero com zero ou um slide está em aberto (Q5).

---

### User Story 5 - Usar atalhos de categoria (Priority: P1 — Must)

A pessoa percorre atalhos com imagem e rótulo numa linha horizontal e abre o destino da categoria.

**Why this priority**: É o caminho curto para uma categoria, pedido no corte v1.

**Independent Test**: Publicar o módulo de atalhos com pelo menos dois itens e tocar um deles.

**Acceptance Scenarios**:

1. **Given** o módulo de atalhos está visível e tem itens, **When** a pessoa rola na horizontal, **Then** ela vê cada atalho com imagem e rótulo, e o item seguinte aparece parcialmente na borda no início da lista.
2. **Given** a pessoa toca um atalho com destino configurado, **When** o toque acontece, **Then** a home abre esse destino. A tela e o filtro aplicados estão em aberto (Q1).
3. **Given** a lista de atalhos vem vazia, **When** a home renderiza, **Then** o módulo inteiro, inclusive o título, não aparece.

---

### User Story 6 - Medir impressão e clique por módulo (Priority: P1 — Must)

Quem olha o resultado da home consegue separar impressão e clique por módulo, com identificador, tipo, posição visível e, na vitrine, o layout resolvido.

**Why this priority**: Sem isso não há como ler CTR nem conversão, e a meta numérica fica sem base.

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

O que conta como conteúdo ainda disponível está em Q8 e Q26. Os dois cenários acima são o comportamento visível dos dois lados dessa pergunta.

---

### User Story 8 - Voltar para o mesmo ponto da home (Priority: P2 — Should)

A pessoa abre um destino a partir da home e, ao voltar, encontra a mesma rolagem vertical e a mesma posição horizontal de cada carrossel.

**Why this priority**: O pedido inclui preservação de scroll. O canvas classifica como Should. Entra nesta spec para não sumir, e o aceite obrigatório desta issue está em aberto (Q21).

**Independent Test**: Rolar a home, mover um carrossel, abrir um destino e voltar pelo controle do app e pelo voltar do Android.

**Acceptance Scenarios**:

1. **Given** a pessoa rolou a home até um módulo e abriu um destino, **When** ela volta pelo controle do app ou pelo gesto ou botão voltar do Android, **Then** a rolagem vertical está no mesmo ponto e cada carrossel está na posição horizontal associada ao `module_id`.
2. **Given** o layout publicado mudou enquanto a pessoa estava no destino, **When** ela volta, **Then** o comportamento (manter o layout que estava na tela, ou buscar o novo na hora) segue Q16.

---

### User Story 9 - Respeitar a vigência de um módulo (Priority: P2 — Should)

O time coloca início e fim num módulo. Fora dessa janela, o módulo não aparece, mesmo que o documento ainda o liste.

**Why this priority**: O canvas classifica o agendamento como Should. Dá para contornar, no início, publicando na hora em que a campanha começa. A issue não lista a vigência na frase curta do corte, e o canvas inclui a história. O aceite obrigatório está em Q21.

**Independent Test**: Publicar um módulo com início no futuro e outro com fim no passado e abrir a home.

**Acceptance Scenarios**:

1. **Given** um módulo tem `starts_at` no futuro, **When** a home carrega antes desse instante, **Then** o módulo não aparece.
2. **Given** um módulo tem `ends_at` no passado, **When** a home carrega, **Then** o módulo não aparece, mesmo que o documento ainda o contenha.
3. **Given** o instante atual está dentro da janela, **When** a home carrega, **Then** o módulo segue as regras normais de tipo, fonte e visibilidade.

---

### User Story 10 - Ver a faixa promocional com contador (Priority: P2 — Should)

A pessoa vê o texto da oferta e um contador que anda a cada segundo. No instante final, a faixa some sem recarregar a home.

**Why this priority**: A issue coloca a faixa na estrutura fixa. O canvas classifica como Should. O conflito de aceite está em Q21.

**Independent Test**: Abrir a home com a faixa ativa e com o instante final já alcançado.

**Acceptance Scenarios**:

1. **Given** a faixa está ativa e tem instante final no futuro, **When** a home está aberta, **Then** a pessoa vê o texto e o contador, e o contador muda a cada segundo.
2. **Given** o instante final configurado é alcançado com a home aberta, **When** esse instante passa, **Then** a faixa some sem recarregar a home.
3. **Given** o instante final já passou quando a home abre, **When** a home renderiza, **Then** a faixa não aparece.

---

### User Story 11 - Ver um banner editorial (Priority: P2 — Should)

A pessoa vê um banner de largura da página, com texto alternativo, e o banner inteiro abre o destino configurado.

**Why this priority**: O canvas classifica como Should. A issue lista o banner entre os módulos v1. Ver Q21.

**Independent Test**: Publicar um banner com imagem, texto alternativo e destino, e repetir com a imagem falhando.

**Acceptance Scenarios**:

1. **Given** o banner tem imagem, texto alternativo e destino, **When** ele aparece, **Then** a imagem ocupa a largura da página, o texto alternativo fica disponível para tecnologia assistiva e um toque em qualquer ponto do banner abre o destino.
2. **Given** a imagem do banner falha, **When** o banner aparece, **Then** um placeholder na proporção configurada permanece e o banner continua abrindo o destino.
3. **Given** o banner está sem imagem utilizável e sem destino, **When** a home renderiza, **Then** o módulo não aparece.

---

### User Story 12 - Ver uma faixa informativa (Priority: P3 — Could)

A pessoa vê uma linha curta de texto. Se houver destino, o toque abre esse destino.

**Why this priority**: Módulo v1 na issue. Could no canvas. Ver Q21.

**Independent Test**: Publicar a faixa com texto longo e com destino, e outra sem destino.

**Acceptance Scenarios**:

1. **Given** a faixa informativa tem texto maior que a linha, **When** ela aparece, **Then** o texto fica em uma linha e o excesso é truncado.
2. **Given** a faixa tem destino, **When** a pessoa toca nela, **Then** a home abre esse destino.
3. **Given** a faixa não tem texto, **When** a home renderiza, **Then** o módulo não aparece.

---

### User Story 13 - Ver um destaque de coleção (Priority: P3 — Could)

A pessoa vê um bloco com texto, um contador opcional, um CTA e um carrossel de imagens da coleção.

**Why this priority**: Módulo v1 na issue. Could no canvas, por ser o módulo mais composto. Ver Q21.

**Independent Test**: Publicar o destaque com texto, CTA e de duas a seis imagens, e outro sem imagens.

**Acceptance Scenarios**:

1. **Given** o destaque tem texto, CTA com destino e de duas a seis imagens, **When** ele aparece, **Then** o bloco de texto e o carrossel de imagens estão visíveis e o CTA abre o destino configurado.
2. **Given** há um contador configurado, **When** o destaque aparece, **Then** o contador está visível junto do texto.
3. **Given** não há imagens utilizáveis, **When** a home renderiza, **Then** o módulo inteiro, inclusive o título, não aparece.

---

### Edge Cases

- **Módulo vazio oculto.** Fonte sem itens, faixa sem texto, banner sem imagem utilizável e sem destino, atalhos sem itens, destaque sem imagens: o módulo inteiro fica oculto, inclusive o título. A home não mostra um bloco "nenhum produto".
- **Offline.** Com conteúdo de home ainda disponível, a home aparece com aviso de offline. Sem conteúdo, estado de erro com tentar de novo. O que é "ainda disponível" está em Q8 e Q26.
- **Imagem quebrada.** Card, banner, atalho e imagem do destaque trocam a imagem por um placeholder neutro na proporção prevista. O alvo continua abrindo o destino configurado. Imagem de produto é original, licenciada para este uso, ou placeholder.
- **Contador expirado.** A faixa promocional some, com a home aberta ou ao abrir, sem reload. Relógio e texto pós-fim estão em Q17.
- **Tipo desconhecido.** O módulo é ignorado, os outros renderizam, e o motivo `unknown_type` fica registrado. Um tipo de fase 2, como galeria social, conta como desconhecido nesta versão.
- **Config que não pode ser usada.** A home mostra o layout padrão embutido. Documento que fere o schema não passa no CI. Cache do último layout válido, TTL e transporte estão em Q8.
- **Scroll preservado ao voltar.** Rolagem vertical e posição horizontal dos carrosséis por `module_id` sobrevivem à volta. Atualização no meio da navegação está em Q16.
- **Preço ausente.** O item não entra na vitrine.
- **Um item em carrossel.** Vira card único, sem carrossel.
- **Layout de vitrine ilegível.** Cai para grade e gera aviso de configuração.
- **Destino ausente ou inválido.** Comportamento visível está em Q18.
- **Hero com menos de dois slides.** Está em Q5.
- **Redução de animação.** O hero não avança sozinho.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O app MUST apresentar header, faixa promocional e hero como estrutura fixa da home, fora da lista reordenável da zona abaixo do hero. A ordem visual entre eles está em aberto (Q3). O comportamento do header ao rolar está em aberto (Q2).
- **FR-002**: O app MUST renderizar a zona abaixo do hero como a lista de módulos do layout publicado, em ordem crescente. Empate de ordem MUST ser resolvido pela posição no documento, o anterior primeiro.
- **FR-003**: O app MUST omitir um módulo cujo tipo esta versão não implementa, MUST manter os demais, e MUST registrar `module_id`, tipo e motivo `unknown_type`.
- **FR-004**: O app MUST omitir um módulo sem identificador estável ou sem tipo, e MUST manter os demais.
- **FR-005**: Quando não houver layout utilizável, o app MUST mostrar um layout padrão embutido composto só de tipos que esta versão implementa. O conteúdo desse padrão está em aberto (Q10). Se um layout válido já visto conta como utilizável quando o documento novo falha, está em aberto (Q8). Até essa resposta, o fallback fechado é o padrão embutido.
- **FR-006**: A publicação do layout MUST ser um documento JSON versionado, alterado por pull request. A validação de schema no CI MUST recusar o merge quando o documento não obedece ao schema. Documento que não é JSON, módulo sem identificador estável e módulo sem tipo MUST fazer parte do que o schema recusa. O arquivo do schema em si fica para a spec técnica.
- **FR-007**: Depois que um pull request de layout é aceito e a validação passa, a home MUST poder mostrar a mudança sem instalação de uma versão nova do app. Como o JSON chega ao app em runtime, o cache e o TTL estão em aberto (Q8). Em qual repositório o JSON e o código do app vivem está em aberto (Q9).
- **FR-008**: Enquanto os dados de um módulo não chegam, o app MUST mostrar um skeleton no formato daquele tipo. Um módulo MUST poder aparecer antes dos outros sem deslocar o conteúdo acima dele.
- **FR-009**: O app MUST ocultar por inteiro, inclusive o título, um módulo cuja fonte visível está vazia.
- **FR-010**: A vitrine MUST usar grade de duas colunas quando `layout` é `grid`, quando `layout` está ausente e quando `layout` não é um valor conhecido. No caso do valor desconhecido, o app MUST registrar aviso com `module_id`, campo, valor recebido e valor usado.
- **FR-011**: Com `layout: carousel` e mais de um item, a vitrine MUST ser uma linha horizontal com snap por card, primeiro card alinhado à margem e o card seguinte parcialmente visível. No último card MUST NOT haver peek. A fração do peek está em aberto (Q12).
- **FR-012**: A vitrine em carrossel MUST mostrar no máximo 10 itens. A vitrine em grade MUST mostrar no máximo 6 itens. Itens além do limite só ficam acessíveis pelo destino de ver o resto, quando esse destino está configurado.
- **FR-013**: Com um único item e layout de carrossel, a vitrine MUST mostrar um card único no padrão da grade, sem carrossel.
- **FR-014**: O card da home MUST ser a variante compacta de um único componente de card, que também prevê uma variante full. No compacto, imagem, nome e preço MUST estar visíveis quando o item entra na vitrine. Item sem preço MUST NOT entrar. Quais ações a variante compacta mostra, e se a variante full é construída nesta issue, está em aberto (Q14, Q15). Preço original, sinal de desconto e o formato do preço estão em aberto (Q25, Q28).
- **FR-015**: Com imagem quebrada, o app MUST mostrar um placeholder neutro na proporção da imagem e MUST manter o alvo acionável.
- **FR-016**: Um toque em card, atalho, slide, faixa, banner ou CTA com destino configurado MUST abrir esse destino. O mapeamento entre destino e PDP ou PLP está em aberto (Q1). O formato do identificador de destino está em aberto (Q22).
- **FR-017**: Com dois ou mais slides e sem redução de animação, o hero MUST avançar sozinho, MUST mostrar indicador de posição, MUST pausar em toque, arrasto e foco de leitor de tela, e MUST retomar só depois de um período sem interação. Com redução de animação, o hero MUST NOT avançar sozinho. Os tempos estão em aberto (Q4). Zero ou um slide está em aberto (Q5). A forma do indicador está em aberto (Q23).
- **FR-018**: Os atalhos de categoria MUST ser uma linha horizontal de itens com imagem e rótulo, com o item seguinte parcialmente visível no início da lista. A fração está em aberto (Q12).
- **FR-019**: O app MUST registrar impressão de módulo uma vez por visualização da home quando pelo menos metade do módulo fica visível por 1 segundo, com `module_id`, tipo e posição visível. A vitrine MUST incluir o layout resolvido.
- **FR-020**: O app MUST registrar clique de módulo com `module_id`, tipo e posição visível, e a posição do item quando o alvo é um item. A vitrine MUST incluir o layout resolvido.
- **FR-021**: O app MUST registrar impressão de item de carrossel da vitrine quando pelo menos metade do card fica visível por 1 segundo, com `module_id`, layout, posição do item e identificador do item no catálogo de exemplo.
- **FR-022**: A posição do módulo nos eventos MUST ser a posição visível depois dos filtros, começando em 1 no primeiro módulo que a pessoa pode ver.
- **FR-023**: A ferramenta que recebe os eventos está em aberto (Q22). Os eventos desta spec MUST carregar as propriedades acima seja qual for a ferramenta escolhida depois.
- **FR-024**: Quando a preservação de scroll entrar no corte aceito (Q21), ao voltar de um destino pelo app ou pelo voltar do Android, o app MUST restaurar a rolagem vertical da home e a posição horizontal de cada carrossel pelo `module_id`. O que dispara a busca de um layout novo está em aberto (Q16).
- **FR-025**: Quando a faixa promocional entrar no corte aceito (Q21), com a faixa ativa o app MUST mostrar o texto e um contador que atualiza a cada segundo. Ao alcançar o instante final, a faixa MUST sumir sem recarregar a home. A fonte do relógio e um texto pós-fim estão em aberto (Q17).
- **FR-026**: O app MUST omitir módulo com visibilidade desligada ou com versão mínima maior que a do app instalado.
- **FR-027**: Quando a vigência entrar no corte aceito (Q21), fora da janela `starts_at`/`ends_at` o app MUST omitir o módulo. Dentro da janela, o módulo segue as outras regras.
- **FR-028**: Offline, se ainda houver conteúdo de home para mostrar, o app MUST mostrá-lo com um aviso visível de offline. Sem conteúdo, o app MUST mostrar erro e uma ação de tentar de novo. A persistência está em aberto (Q26).
- **FR-029**: Quando o banner editorial entrar no corte aceito (Q21), ele MUST ocupar a largura da página, MUST ter texto alternativo quando há imagem, e MUST ser acionável por inteiro quando há destino.
- **FR-030**: Quando a faixa informativa entrar no corte aceito (Q21), ela MUST ser uma linha e MUST truncar o excesso. Com destino, o toque MUST abrir esse destino.
- **FR-031**: Quando o destaque de coleção entrar no corte aceito (Q21), ele MUST mostrar texto, CTA e carrossel quando há de duas a seis imagens utilizáveis. O contador MUST aparecer quando está configurado.
- **FR-032**: Imagens configuráveis que aparecem MUST ter texto alternativo. Cards e CTAs MUST ter nome que tecnologia assistiva lê. Um carrossel MUST ser percorrível sem gesto de arrastar. O tamanho mínimo do alvo de toque e o nível de acessibilidade estão em aberto (Q20). Indicador extra (pontos ou setas) nos carrosséis que não são o hero está em aberto (Q29).
- **FR-033**: Os produtos, preços, coleções e imagens desta home MUST vir de um catálogo de exemplo público, atrás de uma camada adaptadora. O app MUST NOT usar nome, catálogo, imagem ou documento interno de um varejista real. Imagem MUST ser original, licenciada para este uso, ou placeholder.
- **FR-034**: O nome genérico visível até decisão contrária MUST ser Fashion Retail App. Adotar o nome provisório do protótipo está em aberto (Q6).
- **FR-035**: O idioma da interface está em aberto (Q19). Os exemplos deste arquivo estão em português por causa do idioma da fábrica, e não fecham o idioma do app.
- **FR-036**: Esta spec não exige tela de busca. Se o header leva um controle de busca, está em aberto (Q13).
- **FR-037**: Se um tipo fora do catálogo v1 é erro de schema ou só omissão em runtime, está em aberto (Q11). Até essa resposta, tipo não implementado é omitido em runtime (FR-003) e documento que fere o schema não passa no CI (FR-006).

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
| Visibilidade desligada e versão mínima | Must | História 2 cenário 8, FR-026 |
| Banner editorial | Should | História 11, FR-029 |
| Faixa informativa | Could | História 12, FR-030 |
| Destaque de coleção | Could | História 13, FR-031 |
| Galeria social / UGC, backoffice, personalização, A/B, busca, modo escuro, tablet, paisagem, iOS | Won't (nesta issue) | Fora desta spec |

Q21 pergunta se o aceite desta issue exige também os itens Should e Could. A tabela acima registra a classificação do canvas ligado na issue. A lista "Módulos v1" da issue nomeia os cinco módulos. Esta spec não rebaixa nenhum deles para fora do texto.

### Key Entities *(include if feature involves data)*

- **Layout publicado**: documento versionado que descreve a faixa promocional, os slides do hero e a lista ordenada de módulos. Tem uma versão de layout e uma versão de schema. Não é uma tela desenhada à mão no app.
- **Módulo**: unidade da zona abaixo do hero. Tem identificador estável (`module_id`), tipo, ordem, título opcional, janela opcional de vigência, visibilidade, versão mínima de app opcional e destino opcional. Os tipos v1 são `info_strip`, `category_shortcuts`, `collection_split`, `product_grid` e `editorial_banner`.
- **Vitrine (`product_grid`)**: módulo de produtos com layout resolvido `grid` ou `carousel`, limite e destino opcional de ver o resto.
- **Card de produto**: representação de um item do catálogo de exemplo. A home usa a variante compacta. A variante full existe como contrato do mesmo componente. Imagem, nome e preço são o mínimo para o item aparecer.
- **Faixa promocional**: elemento fixo, com texto e instante final. Não entra na lista ordenada de módulos.
- **Hero**: elemento fixo, com slides. Cada slide tem identificador, imagem, texto alternativo e destino opcional.
- **Item de catálogo de exemplo**: produto, preço e coleção servidos pela camada adaptadora. O identificador usado no tracking é o identificador desse catálogo de exemplo.
- **Layout padrão embutido**: layout que viaja com o app e só usa tipos v1. Entra quando o layout publicado não pode ser usado.
- **Evento de home**: registro de impressão, clique, omissão de módulo, aviso de configuração ou impressão de item. Carrega as propriedades dos FR-019 a FR-021. A ferramenta de destino do evento não é uma entidade desta spec (Q22).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma pessoa consegue alterar a ordem ou a presença de um módulo só com um pull request no JSON de layout que a validação de schema aceita, e a home mostra essa alteração sem instalação de uma versão nova do app. O prazo máximo entre o aceite do pull request e a home atualizada está em aberto (Q7, Q8). Sem esse prazo, o critério verificável nesta etapa é a ausência de um release de app.
- **SC-002**: A partir dos eventos, dá para calcular impressões, cliques e a razão clique/impressão por `module_id`, tipo, posição visível e, na vitrine, layout. Dá para contar também a passagem da home para o destino aberto a partir de um módulo. A meta numérica de CTR, de conversão e de profundidade de scroll está em aberto (Q7). Esta spec não fixa percentual.
- **SC-003**: Num layout com um módulo de tipo não implementado entre módulos válidos, os módulos válidos aparecem e o módulo desconhecido não ocupa espaço.
- **SC-004**: Com o layout publicado inutilizável, a pessoa vê o layout padrão embutido. A tela não fica em branco.
- **SC-005**: Um módulo cuja fonte volta vazia não aparece, e o título desse módulo também não aparece.
- **SC-006**: Quando Q21 incluir a preservação de scroll, ao voltar de um destino a rolagem vertical da home está no mesmo ponto em que estava antes da saída.
- **SC-007**: Quando Q21 incluir a faixa promocional, com a home aberta, no instante final da faixa, a faixa deixa de ser visível sem recarregar a home.
- **SC-008**: Um card cuja imagem falha continua com área acionável e abre o destino configurado.

## Assumptions

- O primeiro corte visível desta issue é a home num telefone Android, em retrato. O pedido cita React Native e Material 3. A constituição deixa a escolha de stack para a spec técnica. Esta spec não escolhe biblioteca, lista virtualizada nem estrutura de pastas.
- A posição visível usada no tracking começa em 1.
- Uma visualização da home, para o "uma vez" da impressão, vai da entrada na home até a saída. Uma nova entrada pode registrar de novo.
- Textos de exemplo nesta spec são ilustração. O microcopy fechado pertence à ux-spec.
- O catálogo de exemplo pode ter forma diferente de um catálogo real futuro. A camada adaptadora isola essa troca. O contrato dos campos nasce na spec técnica.
- `plan.md` não acompanha este arquivo. A spec técnica só começa depois da ux-spec aceita e do rótulo `ready-to-implement` aplicado por uma pessoa.
- Tiago aprova esta spec de produto antes de qualquer implementação. Quem escreveu esta spec não aplica `ready-for-ux` nem `ready-to-implement`.

## Sources and constraints *(mandatory for this factory)*

- **Fontes permitidas:** comportamento observável publicamente em apps de varejo de moda, sem nome de empresa; a issue #2 e a triagem no corpo dela; o canvas de produto ligado pela issue (lido); a constituição; `factory/config.yaml`; os rascunhos em `docs/backlog/` só como contexto de fábrica, não como comportamento já aceito.
- **Fontes proibidas:** código, dados, imagens e documentos internos de terceiros. Nenhum varejista real é nomeado nesta spec. O protótipo ligado na issue não foi lido: a chamada ao arquivo falhou por limite do plano, e a triagem já registrava que ele estava sem QA visual. O conteúdo dele não entra aqui. O post de Slack citado na issue foi lido só pela citação no corpo da issue. Não houve acesso ao Slack.
- **Fora desta spec:**
  - Backoffice visual para editar o layout.
  - Personalização por pessoa ou segmento.
  - Teste A/B de layout ou de ordem.
  - Galeria social e UGC, incluindo moderação e direito de imagem de terceiros.
  - Tela de busca e resultados de busca.
  - Modo escuro.
  - Tablet, paisagem e iOS.
  - Vídeo no hero.
  - Painel próprio de performance dos módulos.
  - Pré-visualização do layout antes do pull request.
  - Regras dinâmicas de fonte, como "mais vendidos", que não sejam uma coleção já pronta no catálogo de exemplo.
  - Sacola, checkout, conta, pagamento real ou simulado, e a construção completa de PLP e PDP. O handoff de navegação a partir da home fica em Q1 e Q15.
  - Barra inferior de navegação. O canvas assume cinco abas. Esta spec não exige isso (Q27).
  - Faixa promocional em outras telas que não a home (Q24).
  - Escolha de stack, biblioteca de interface, loja de apps e fornecedor de analytics. Isso fica para a spec técnica, depois da UX aceita.
  - Código do produto e `plan.md` neste pull request.
- **Decisões em aberto:**
  - **Q1.** NEEDS CLARIFICATION: qual toque abre PDP e qual abre PLP. A recomendação do PO é produto abrir uma PDP simples e o restante abrir uma PLP. Não está decidida. Afeta card, ver o resto, atalho, slide, faixa, banner e CTA.
  - **Q2.** NEEDS CLARIFICATION: o header some ao rolar e volta ao subir, ou permanece visível. A recomendação do PO é some e volta. Nesta spec, "ficam fixos" para header, faixa e hero significa que os três ficam fora da lista reordenável. A regra de rolagem continua aberta.
  - **Q3.** NEEDS CLARIFICATION: ordem visual entre faixa promocional, header e hero. A issue lista header, faixa e hero. O canvas recomenda a faixa acima do header.
  - **Q4.** NEEDS CLARIFICATION: intervalo do avanço automático do hero e tempo sem interação para retomar. A recomendação do PO é 5 segundos e 8 segundos.
  - **Q5.** NEEDS CLARIFICATION: hero com zero slides e hero com um slide. Com um slide, se o indicador aparece e se a área do hero some quando não há slides.
  - **Q6.** NEEDS CLARIFICATION: nome visível da marca. O protótipo usa o nome provisório ALVA. Esta spec não adota esse nome. O nome genérico permanece Fashion Retail App.
  - **Q7.** NEEDS CLARIFICATION: baseline e meta numérica de tempo para publicar, CTR por módulo, conversão home para PLP/PDP, profundidade de scroll, tempo até o primeiro módulo visível e taxa de módulos ignorados. Nenhum número de meta é definido aqui.
  - **Q8.** NEEDS CLARIFICATION: como uma versão nova do JSON chega ao app sem release. Fonte em runtime, cache, TTL e se, quando a config falha, um layout válido já visto tem prioridade sobre o layout padrão embutido. O comportamento fechado é o padrão embutido quando não há layout utilizável.
  - **Q9.** NEEDS CLARIFICATION: em qual repositório ficam o JSON de layout e o código do app. A constituição ainda deixa essa pergunta aberta. A issue diz que o JSON é versionado no repositório e validado no CI.
  - **Q10.** NEEDS CLARIFICATION: quais módulos e slides o layout padrão embutido contém.
  - **Q11.** NEEDS CLARIFICATION: um tipo que não está no catálogo v1 faz o CI recusar o documento, ou o CI aceita e o app omite o módulo.
  - **Q12.** NEEDS CLARIFICATION: fração de peek. A issue pede 25% nos atalhos de categoria e 20% no carrossel da vitrine. O canvas deixa o valor exato para a UX e sugere uma faixa de 15% a 25%. Também falta confirmar se o carrossel de imagens do destaque usa a mesma regra.
  - **Q13.** NEEDS CLARIFICATION: busca. A issue lista busca como fora. O canvas tem uma história de busca no header. Esta spec não exige tela de busca. Falta decidir se o header mostra um controle de busca.
  - **Q14.** NEEDS CLARIFICATION: o card compacto mostra favorito e adicionar à sacola. O canvas marca favorito como sim e adicionar à sacola como decisão de UX.
  - **Q15.** NEEDS CLARIFICATION: a variante full do card e a tela de PLP entram nesta issue ou só o contrato do componente e a variante compacta da home.
  - **Q16.** NEEDS CLARIFICATION: o que conta como atualização da home depois da volta (gesto de puxar, nova sessão ou outro) e se um layout publicado no meio da navegação só entra nessa atualização.
  - **Q17.** NEEDS CLARIFICATION: o contador usa o relógio do aparelho ou um instante de servidor. A issue manda a faixa sumir ao expirar. O canvas admite texto pós-fim se estiver configurado. Esta spec exige sumir, e deixa o texto pós-fim em aberto.
  - **Q18.** NEEDS CLARIFICATION: destino ausente ou inválido. O toque não tem efeito visível, abre um destino padrão, ou mostra mensagem.
  - **Q19.** NEEDS CLARIFICATION: idioma da interface. A constituição deixa a pergunta aberta.
  - **Q20.** NEEDS CLARIFICATION: nível de acessibilidade e alvo de toque. A constituição, ainda em rascunho, sugere WCAG 2.2 AA, cujo alvo mínimo citado no template de UX é 24 px CSS. O canvas pede 48 por 48 dp no Android.
  - **Q21.** NEEDS CLARIFICATION: o aceite desta issue exige os cinco módulos v1 e os estados listados na issue, ou só o Must da tabela. Faixa informativa e destaque estão como Could. Faixa promocional, banner, vigência e scroll estão como Should. A issue inclui os cinco módulos e esses estados no corte.
  - **Q22.** NEEDS CLARIFICATION: formato do identificador de destino e ferramenta que recebe os eventos. Registrado aqui para a spec técnica não tratar um silêncio desta spec como escolha já feita.
  - **Q23.** NEEDS CLARIFICATION: forma do indicador de posição do hero. A existência de um indicador, com dois ou mais slides, está em FR-017.
  - **Q24.** NEEDS CLARIFICATION: a faixa promocional é só da home neste corte, ou é um componente global que outras telas também mostram. Esta spec só exige a home.
  - **Q25.** NEEDS CLARIFICATION: o card mostra preço original e sinal de desconto quando o catálogo de exemplo traz desconto. O canvas pede os dois, com a mesma regra na variante full. Falta confirmar se este corte do catálogo de exemplo tem preço promocional.
  - **Q26.** NEEDS CLARIFICATION: no offline, "conteúdo ainda disponível" é o que esta sessão já mostrou ou uma cópia gravada entre sessões.
  - **Q27.** NEEDS CLARIFICATION: a home desta issue mostra barra inferior. O canvas assume cinco abas fixas, fora do layout. A constituição não fechou as telas da primeira versão. Esta spec não desenha essa barra.
  - **Q28.** NEEDS CLARIFICATION: moeda e formato do preço. O canvas usa exemplo em reais. A issue não fecha moeda.
  - **Q29.** NEEDS CLARIFICATION: carrosséis que não são o hero mostram pontos ou setas, além do peek. O canvas trata esse indicador como opcional e deixa para a UX. O peek em si está em FR-011 e FR-018, com a fração em Q12.
