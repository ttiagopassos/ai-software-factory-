# UX spec: [FEATURE NAME]

**Produto**: [nome genérico]

**Codinome**: [codinome, se houver]

**Spec de produto**: [link para spec.md]

**Issue**: [número]

**Created**: [DATE]

**Status**: Draft

<!--
Desenho da experiência. Preencha em português.
Não invente decisão de produto: use NEEDS CLARIFICATION.
Não cite marca, código, dado ou documento interno de terceiros.
Referência permitida: comportamento observável publicamente em apps de varejo de moda.
-->

## Personas e jobs-to-be-done

Marque como hipótese o que não veio de pesquisa com gente de verdade.

### [Nome da persona] *(hipótese | pesquisa)*

- **Situação:** [quando essa pessoa abre o app]
- **Job:** Quando [situação], quero [ação], para [resultado].
- **O que atrapalha hoje:** [uma frase]

## Pesquisa de referência

Padrões vistos em material público, sem nome de empresa e sem cópia de layout.

- [Padrão]: [o que a pessoa vê e por que isto entra ou não entra neste corte]

## Fluxos

### Fluxo principal

```mermaid
flowchart TD
  start[Inicio] --> next[Proximo passo]
```

### Fluxos de erro

```mermaid
flowchart TD
  action[Acao] --> fail{Deu certo?}
  fail -->|Nao| recover[Como a pessoa se recupera]
```

## Inventário de telas e estados

| Tela | Vazio | Carregando | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| [nome] | [o que aparece] | [o que aparece] | [o que aparece] | [o que aparece] |

## Wireframes

Uma subseção por tela. ASCII ou descrição estruturada. Em seguida, a ordem do que a pessoa lê.

### [Nome da tela]

```text
[wireframe]
```

**Hierarquia:** 1. [bloco mais importante] 2. [próximo] 3. [resto]

**Microcopy desta tela**

| Elemento | Texto |
| --- | --- |
| [botão, título, vazio, erro] | [frase em pt-BR] |

## Microcopy

Tabela única para quem for revisar o tom. Repita aqui o que já está nas telas.

| ID | Onde | Texto |
| --- | --- | --- |
| MC-001 | [tela / elemento] | [frase] |

## Acessibilidade

Checklist desta entrega, alinhado a WCAG 2.2 nível AA. Marque o que a tela precisa cumprir. Não transforme o critério em slogan.

- [ ] **1.4.3 Contraste.** Texto comum pelo menos 4.5:1. Texto grande pelo menos 3:1.
- [ ] **1.4.1 Uso de cor.** Cor não é o único sinal de tamanho esgotado, erro ou sucesso.
- [ ] **1.1.1 e 4.1.2 Nome acessível.** Botão de ícone e imagem de produto têm nome que uma tecnologia assistiva lê.
- [ ] **2.5.8 Alvo.** Alvo de toque com pelo menos 24 por 24 px CSS, ou espaçamento equivalente.
- [ ] **2.5.7 Arrastar.** Ação essencial tem alternativa sem gesto de arrastar.
- [ ] **2.4.7 e 2.4.11 Foco.** Foco visível e não escondido atrás de barra fixa.
- [ ] **1.4.4 e 1.4.10 Texto.** Texto cresce sem cortar o botão principal.
- [ ] **3.3.1 Erro.** Formulário explica o erro em texto, no campo certo.
- [ ] **3.3.7 Redigitar.** Dado que a pessoa já informou nesta jornada não é pedido de novo.
- [ ] **3.3.8 Autenticação.** Entrar na conta não depende só de um enigma visual.

## Heurísticas de Nielsen

- [ ] **1. Visibilidade do status.** A pessoa sabe se a sacola atualizou, se o pagamento está em curso e se deu certo.
- [ ] **2. Mundo real.** Palavras de roupa, tamanho e entrega, não de sistema.
- [ ] **3. Controle e liberdade.** Dá para tirar item da sacola, voltar um passo e desfazer a última escolha de tamanho.
- [ ] **4. Consistência.** O mesmo nome para a mesma ação em todas as telas.
- [ ] **5. Prevenção de erro.** Tamanho obrigatório é pedido antes de adicionar à sacola.
- [ ] **6. Reconhecimento.** Filtros e tamanhos aparecem na tela. A pessoa não precisa lembrar o código da peça.
- [ ] **7. Flexibilidade.** Atalho só entra se não esconder o caminho simples.
- [ ] **8. Estética minimalista.** Cada tela tem uma ação primária.
- [ ] **9. Recuperar erro.** Mensagem diz o que houve e o que fazer agora.
- [ ] **10. Ajuda.** Onde a pessoa acha entrega, troca e conta, se a spec de produto pedir isso.

## Perguntas em aberto

- [NEEDS CLARIFICATION: pergunta que uma pessoa precisa responder]

## Handoff para o designer

Etapa opcional. O desenho em texto já segue sem Figma.

- **Status do designer:** pendente
- **Figma:** 
- **O que revisar:** [lista curta]
- **Quem libera a implementação:** a pessoa product owner, com o rótulo `ready-to-implement`, depois da revisão de um modelo de outro provedor. Status `aprovado` ou `dispensado` fica registrado aqui antes desse rótulo.

## Fontes

- **Permitidas:** spec de produto, constituição, comportamento observável publicamente em apps de varejo de moda.
- **Proibidas:** código, dados, imagens e documentos internos de terceiros. Sem nome de marca na referência.
