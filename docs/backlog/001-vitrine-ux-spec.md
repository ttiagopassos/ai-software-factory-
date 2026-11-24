# UX spec: Fashion Retail App (vitrine) — discovery

**Produto**: Fashion Retail App

**Codinome**: vitrine

**Spec de produto**: ainda não existe. Este exemplo usa só o rascunho `docs/backlog/001-vitrine-discovery-product-spec.md`.

**Issue**: rascunho, ainda não aberta no GitHub

**Created**: 2026-11-23

**Status**: Exemplo. Não passou por spec de produto aprovada. Não autoriza spec técnica nem código.

Este arquivo mostra o formato que o agente de UX entrega. As seis perguntas do rascunho continuam abertas. Onde o desenho teria de escolher, está `NEEDS CLARIFICATION`.

## Personas e jobs-to-be-done

Hipóteses para a conversa. Ninguém entrevistou essas pessoas.

### Ana *(hipótese)*

- **Situação:** no celular, entre uma tarefa e outra, procura uma peça para usar em breve.
- **Job:** Quando preciso de uma roupa para um compromisso, quero filtrar por tamanho e ver a foto com clareza, para decidir sem ir a uma loja física.
- **O que atrapalha hoje:** catálogo que esconde tamanho e preço até o fim da página.

### Bruno *(hipótese)*

- **Situação:** escolhe um presente e precisa saber prazo e valor final antes de confirmar.
- **Job:** Quando já escolhi a peça, quero ver entrega e total antes de concluir, para não ter surpresa no último passo.
- **O que atrapalha hoje:** custo de entrega que só aparece depois do pagamento.

## Pesquisa de referência

Padrões recorrentes em apps públicos de varejo de moda. Sem nome de empresa e sem cópia de tela.

- **Grade de duas colunas** no celular, com foto, nome e preço no mesmo cartão. Cabe no catálogo deste corte.
- **Filtros numa folha** que sobe por cima da grade (tamanho, cor, faixa de preço, categoria) e um controle de ordenação ao lado. Entra como pergunta de escopo: a spec de produto ainda não lista filtros.
- **Página de produto** com foto grande, cor, tamanho, preço e um botão fixo de adicionar à sacola. Entra, porque o rascunho cita página de produto e sacola.
- **Sacola** com quantidade, remover e total sempre visíveis. Entra.
- **Checkout em passos curtos** (entrega, pagamento, revisão). A forma do último passo depende de a compra ser real ou simulada.
- **Conta** separada em entrada, pedidos e dados pessoais. Entra como área, com o detalhe em aberto se a compra exige conta.
- **Busca por texto** é comum e não está no rascunho. Fica de fora deste exemplo, salvo se a spec de produto pedir.

## Fluxos

O desenho assume, até você decidir o contrário, as cinco áreas do rascunho: catálogo, produto, sacola, checkout e conta. Isso é hipótese, não decisão. Ver perguntas 1 e 5.

### Fluxo principal

```mermaid
flowchart TD
  start[Abrir o app] --> catalog[Catalogo]
  catalog --> product[Pagina do produto]
  product --> size{Tamanho escolhido?}
  size -->|Nao| ask[Pedir o tamanho sem sair da pagina]
  ask --> product
  size -->|Sim| add[Adicionar a sacola]
  add --> bag[Sacola]
  bag --> account{Compra exige conta?}
  account -->|NEEDS CLARIFICATION| checkout[Checkout]
  checkout --> pay{Compra real ou simulada?}
  pay -->|NEEDS CLARIFICATION| done[Tela de confirmacao]
```

### Fluxos de erro

```mermaid
flowchart TD
  catalog[Catalogo] --> empty{Ha pecas?}
  empty -->|Nao| emptyState[Estado vazio com voltar aos filtros]
  product[Produto] --> stock{Ha estoque do tamanho?}
  stock -->|Nao| sold[Tamanho indisponivel e outros tamanhos seguem clicaveis]
  bag[Sacola] --> bagEmpty{Sacola vazia?}
  bagEmpty -->|Sim| bagEmptyState[Estado vazio com ir ao catalogo]
  checkout[Checkout] --> net{Rede e pagamento}
  net -->|Falhou| retry[Mensagem e tentar de novo sem perder o endereco]
```

## Inventário de telas e estados

| Tela | Vazio | Carregando | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| Catálogo | "Nenhuma peça com esses filtros" e ação para limpar | Grade de blocos cinza, sem preço inventado | "Não foi possível carregar" e "Tentar de novo" | Grade com foto, nome e preço |
| Produto | Não se aplica: sem produto, a pessoa não chega aqui | Foto e texto em bloco | "Não foi possível abrir esta peça" e voltar ao catálogo | Foto, preço, cor, tamanho e botão |
| Sacola | "Sua sacola está vazia" e "Ver peças" | Linhas fantasma | "Não foi possível atualizar a sacola" | Itens, quantidades e total |
| Checkout | Não se aplica com sacola vazia: a pessoa não entra | Botão principal em "Confirmando…" | "Não deu certo" e o que tentar, sem apagar o que já foi digitado | Confirmação com número de referência |
| Conta | "Você ainda não tem pedidos" quando a lista existe e está vazia | Campos desabilitados | "E-mail ou senha não conferem" sem dizer qual dos dois está errado por segurança, e erro de rede em separado | Entrada feita, ou dados salvos |

## Wireframes

Texto e ASCII no lugar de layout de uma marca. Foto é um retângulo: imagem final será original, licenciada ou placeholder.

### Catálogo

```text
+---------------------------+
| Fashion Retail App    (o) |
| [ Filtros ]   [ Ordenar ] |
| +-----------+ +---------+ |
| |   foto    | |  foto   | |
| | Nome      | | Nome    | |
| | R$ preço  | | R$ preço| |
| +-----------+ +---------+ |
+---------------------------+
```

**Hierarquia:** 1. grade de peças 2. filtros e ordenação 3. atalho de conta

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Título | Peças |
| Filtros | Filtros |
| Ordenar | Ordenar |
| Vazio | Nenhuma peça com esses filtros. |
| Ação do vazio | Limpar filtros |
| Erro | Não foi possível carregar as peças. |
| Ação do erro | Tentar de novo |

Filtros e ordenação estão desenhados porque são padrão público. A spec de produto ainda não os exige: `NEEDS CLARIFICATION`.

### Produto

```text
+---------------------------+
| <   Nome da peça          |
| +-----------------------+ |
| |                       | |
| |         foto          | |
| +-----------------------+ |
| Cor     (o) ( ) ( )       |
| Tamanho  P  M  G  GG      |
| R$ preço                  |
| [ Adicionar à sacola ]    |
| Entrega                   |
| Descrição                 |
+---------------------------+
```

**Hierarquia:** 1. foto 2. preço 3. cor e tamanho 4. adicionar à sacola 5. entrega e descrição

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Botão primário | Adicionar à sacola |
| Tamanho faltando | Escolha um tamanho para continuar. |
| Tamanho esgotado | Esgotado |
| Erro ao abrir | Não foi possível abrir esta peça. |
| Voltar do erro | Voltar às peças |

O botão não dispara enquanto o tamanho estiver vazio. Tamanho esgotado fica visível e não recebe o toque.

### Sacola

```text
+---------------------------+
| Sacola                    |
| Nome da peça              |
| Tamanho M    [ - 1 + ]    |
| R$ preço           Remover|
| ------------------------- |
| Total            R$ valor |
| [ Continuar ]             |
+---------------------------+
```

**Hierarquia:** 1. itens 2. total 3. continuar

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Título | Sacola |
| Remover | Remover |
| Vazio | Sua sacola está vazia. |
| Ação do vazio | Ver peças |
| Total | Total |
| Continuar | Continuar |
| Erro | Não foi possível atualizar a sacola. |

"Continuar" não diz "pagar" nem "simular". O verbo do checkout espera a pergunta 2.

### Checkout

```text
+---------------------------+
| Entrega                   |
| Nome                      |
| Endereço                  |
| [ Continuar ]             |
+---------------------------+
| Pagamento                 |
| NEEDS CLARIFICATION       |
| [ Continuar ]             |
+---------------------------+
| Revisão                   |
| Peças, entrega, total     |
| [ Confirmar ]             |
+---------------------------+
```

**Hierarquia:** 1. o passo atual 2. resumo do que já foi preenchido 3. uma ação primária

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Passo 1 | Entrega |
| Passo 2 | Pagamento |
| Passo 3 | Revisão |
| Confirmar, se a compra for simulada | Registrar pedido |
| Confirmar, se a compra for real | Confirmar pagamento |
| Em curso | Confirmando… |
| Erro | Não deu certo. Seus dados continuam aqui. |
| Ação do erro | Tentar de novo |

Qual frase de confirmar vale é `NEEDS CLARIFICATION` (pergunta 2). O desenho não escolhe meio de pagamento.

Se a compra não exigir conta, o checkout começa direto. Se exigir, a conta entra antes da entrega. Os dois caminhos estão no fluxo. `NEEDS CLARIFICATION` (pergunta 3).

### Confirmação

```text
+---------------------------+
| Pedido registrado         |
| Referência  #0000         |
| [ Ver pedidos ]           |
| [ Voltar às peças ]       |
+---------------------------+
```

**Hierarquia:** 1. o que aconteceu 2. referência 3. próximo passo

O título "Pedido registrado" serve para compra simulada. Se o pagamento for real e aprovado, o título vira "Pagamento aprovado". `NEEDS CLARIFICATION`.

### Conta

```text
+---------------------------+
| Conta                     |
| Entrar                    |
| E-mail                    |
| Senha                     |
| [ Entrar ]                |
| Criar conta               |
| ------------------------- |
| Pedidos                   |
| Dados pessoais            |
+---------------------------+
```

**Hierarquia:** 1. entrar ou o nome de quem já entrou 2. pedidos 3. dados

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| Título | Conta |
| Entrar | Entrar |
| Criar | Criar conta |
| Erro de credencial | Não foi possível entrar. Confira e-mail e senha. |
| Erro de rede | Sem conexão. Tente de novo. |
| Pedidos vazios | Você ainda não tem pedidos. |
| Salvo | Dados salvos. |

Idioma da interface: as frases deste arquivo estão em pt-BR. Se você escolher outro idioma, esta tabela se reescreve. `NEEDS CLARIFICATION` (pergunta 4).

## Microcopy

| ID | Onde | Texto |
| --- | --- | --- |
| MC-001 | Catálogo / vazio | Nenhuma peça com esses filtros. |
| MC-002 | Catálogo / erro | Não foi possível carregar as peças. |
| MC-003 | Produto / botão | Adicionar à sacola |
| MC-004 | Produto / tamanho | Escolha um tamanho para continuar. |
| MC-005 | Produto / esgotado | Esgotado |
| MC-006 | Sacola / vazio | Sua sacola está vazia. |
| MC-007 | Sacola / total | Total |
| MC-008 | Checkout / erro | Não deu certo. Seus dados continuam aqui. |
| MC-009 | Confirmação / simulada | Pedido registrado |
| MC-010 | Confirmação / real | Pagamento aprovado |
| MC-011 | Conta / credencial | Não foi possível entrar. Confira e-mail e senha. |

MC-009 e MC-010 não valem ao mesmo tempo. A spec de produto escolhe uma.

## Acessibilidade

Checklist deste corte, alinhado a WCAG 2.2 AA.

- [ ] **1.4.3** Preço, nome e botão primário com contraste de pelo menos 4.5:1.
- [ ] **1.4.1** Tamanho esgotado usa a palavra "Esgotado", não só a cor do chip.
- [ ] **1.1.1 e 4.1.2** Foto da peça tem nome (o nome da peça). Ícone de conta tem nome "Conta".
- [ ] **2.5.8** Chips de tamanho, remover e o botão da sacola com alvo de pelo menos 24 por 24 px CSS.
- [ ] **2.5.7** Quantidade da sacola muda por menos e mais. Arrastar o item não é o único jeito de remover.
- [ ] **2.4.7 e 2.4.11** Foco do teclado, se houver teclado, não fica atrás do botão fixo "Adicionar à sacola".
- [ ] **1.4.4 e 1.4.10** Com texto maior, o botão primário continua inteiro na tela.
- [ ] **3.3.1** Checkout aponta o campo com problema em texto.
- [ ] **3.3.7** Endereço digitado no checkout não é pedido de novo na conta na mesma jornada.
- [ ] **3.3.8** Entrar na conta não depende só de um enigma visual.

## Heurísticas de Nielsen

- [ ] **1. Visibilidade do status.** "Confirmando…" no checkout. A sacola mostra a quantidade no atalho depois de adicionar.
- [ ] **2. Mundo real.** "Peça", "tamanho", "sacola", "entrega". Sem código interno na tela.
- [ ] **3. Controle.** Remover item, voltar da página do produto, editar quantidade.
- [ ] **4. Consistência.** "Sacola" não vira "carrinho" no meio do fluxo. "Conta" não vira "perfil" no ícone.
- [ ] **5. Prevenção.** Sem tamanho, o botão explica em vez de adicionar um item incompleto.
- [ ] **6. Reconhecimento.** Tamanhos e cores estão na página. A pessoa não memoriza a escolha anterior para chegar ao total.
- [ ] **7. Flexibilidade.** Sem atalho escondido neste corte. O caminho é catálogo, produto, sacola, checkout.
- [ ] **8. Estética.** Uma ação primária por tela: abrir a peça, adicionar, continuar, confirmar.
- [ ] **9. Recuperar erro.** Erro de rede oferece "Tentar de novo" e não apaga endereço nem sacola.
- [ ] **10. Ajuda.** Conta mostra pedidos. Troca e frete só entram se a spec de produto pedir. Hoje não pediu.

## Perguntas em aberto

- NEEDS CLARIFICATION: a primeira versão é só aplicativo, ou também um site? Este desenho é de tela estreita, no celular.
- NEEDS CLARIFICATION: o checkout conclui uma compra ou simula o pedido? MC-009 e MC-010 esperam essa resposta.
- NEEDS CLARIFICATION: dá para comprar sem criar conta?
- NEEDS CLARIFICATION: qual é o idioma da interface? O microcopy de exemplo está em pt-BR.
- NEEDS CLARIFICATION: as cinco áreas entram todas no primeiro corte?
- NEEDS CLARIFICATION: filtros, ordenação e busca por texto entram na spec de produto, ou só a grade?
- NEEDS CLARIFICATION: onde o código do app mora não muda este desenho. Continua pergunta de fábrica, não de UX.

## Handoff para o designer

Etapa opcional. Este exemplo já se lê sem Figma.

- **Status do designer:** pendente
- **Figma:**
- **O que revisar:** se as cinco áreas cabem no primeiro corte; se o tom das frases serve; se filtros entram agora; qual frase de confirmação sobrevive quando a compra for real ou simulada; se o fluxo sem conta fica claro.
- **Quem libera a implementação:** a pessoa product owner, com `ready-to-implement`, depois de uma spec de produto de verdade, desta ux-spec revista por um modelo de outro provedor, e do status `aprovado` ou `dispensado` neste handoff. Este arquivo de exemplo não chega nesse rótulo.

## Fontes

- **Usada:** `docs/backlog/001-vitrine-discovery-product-spec.md`, a constituição e padrões públicos de fluxo em apps de varejo de moda, descritos sem marca.
- **Não usada:** código, catálogo, imagem, dado ou documento interno de terceiros.
