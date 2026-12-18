# 📘 Pokédex – Projeto de Estudo

Uma Pokédex criada com o objetivo de aprimorar meus conhecimentos em **JavaScript**, **HTML** e **CSS**.  
O projeto permite pesquisar qualquer Pokémon pelo nome e visualizar suas informações principais como imagem, ordem, tipo(s) e outras características.

---

## 🚀 Tecnologias Utilizadas

- **HTML5**
- **CSS3**
- **JavaScript (ES6+)**
- **PokeAPI** (para obter os dados dos Pokémon)
- **MyMemory** (para traduzir as descrições)

---

## 🧠 Objetivo do Projeto

Este projeto foi desenvolvido para **praticar e reforçar conceitos como:**
- Consumo de APIs com `fetch`
- Manipulação do DOM
- Tratamento de erros
- Estruturação de layouts responsivos
- Organização de código

---

## 🔍 Funcionalidades

### Lobby (página inicial)

- Grade com todos os 1025 Pokémon, 24 por página, com paginação numerada (1 2 … 43)
- Busca por nome ou número, filtro por tipo e por geração, e ordenação por número ou nome
- Faixa animada com Pokémon sorteados, cartões com efeito 3D ao passar o mouse e brilho na cor do tipo
- Footer com links de navegação, fontes de dados e autor
- Clicar num Pokémon abre a tela de detalhes, com transição suave entre as páginas

### Arena (`arena.html`)

- Favorite quantos Pokémon quiser e escolha 4 para formar a equipe
- 8 arenas com líderes e equipes de tipos diferentes
- Batalha por turnos: você escolhe o golpe ou troca de Pokémon a cada turno
- Golpes, status e vantagens de tipo vêm da PokeAPI (nível 50, bônus do mesmo tipo, precisão e velocidade)
- Insígnias conquistadas ficam salvas no navegador

### Tela de detalhes (`pokemon.html`)


- Buscar Pokémon pelo nome ou número, com sugestões enquanto digita
- Exibir nome, número, tipo(s), descrição, peso, altura, categoria, habilidade, proporção de gênero e atributos base
- Descrição traduzida para português com a API gratuita [MyMemory](https://mymemory.translated.net) (traduções ficam salvas no navegador; se o serviço falhar, mostra o texto original em inglês)
- Selo de raridade: Comum, Bebê, Lendário ou Mítico (campos is_baby, is_legendary e is_mythical da PokeAPI)
- Fraquezas calculadas pela combinação dos tipos (com destaque para fraqueza ×4)
- Linha evolutiva com condição de evolução (nível, pedra, amizade, troca...) e ramificações, como as do Eevee; clicar numa evolução abre o Pokémon
- Fundo e card mudam de cor conforme o tipo principal do Pokémon
- Navegar para o anterior/próximo (botões ‹ › ou setas do teclado) e Pokémon aleatório (🎲)
- Favoritos salvos no navegador (localStorage)
- Link direto para um Pokémon (ex.: `pokemon.html#pikachu`)

### ⚠️ Tratamento de erros

| Situação | Mensagem |
|---|---|
| Campo vazio | Digite o nome ou número de um Pokémon |
| Caracteres inválidos | Nome inválido |
| Número fora de 1–1025 | Número fora do intervalo |
| Pokémon inexistente (404) | Pokémon não encontrado |
| Sem internet | Sem conexão com a internet |
| API demorou mais de 8 s | A busca demorou demais |
| Erro na PokeAPI (5xx) | A PokeAPI está com problemas |
| Imagem não carrega | Mostra uma Poké Bola no lugar |

---

## 📸 Demonstração do Projeto

<img src="./image/print.lobby.png" width="710" alt="Lobby da Pokédex">

<a > <img src="./image/print.pokedex2.png" width="350"> </a> 
<a > <img src="./image/print.pokedex.png" width="350"> </a> 




## 🛠️ Como rodar localmente

O projeto usa módulos ES (`<script type="module">`), então precisa ser aberto por um servidor HTTP. Abrir o `index.html` direto do disco não funciona.

```bash
npm start      # sobe em http://localhost:8080
npm test       # roda os testes unitários (Node 20+)
```

Também funciona com a extensão **Live Server** do VS Code.

## 📁 Estrutura

```
├── index.html            # lobby
├── pokemon.html          # detalhes
├── arena.html            # arena de batalhas
├── css/lobby.css         # estilo do lobby
├── css/index.css         # estilo dos detalhes
├── css/arena.css         # estilo da arena
├── js/
│   ├── lobby.js          # lobby: lista, filtros e paginação
│   ├── main.js           # detalhes: estado, busca e eventos
│   ├── arena.js          # arena: equipe, arenas e tela de batalha
│   ├── batalha.js        # regras da batalha (dano, tipos, turnos)
│   ├── dom.js            # funções para criar elementos
│   ├── api.js            # chamadas à PokeAPI (timeout, cache e erros)
│   ├── render.js         # montagem da tela
│   ├── traducao.js       # tradução das descrições (MyMemory)
│   ├── armazenamento.js  # favoritos, preferências e cache no localStorage
│   ├── utils.js          # funções puras (validação, fraquezas, evoluções...)
│   ├── erros.js          # códigos e mensagens de erro
│   └── config.js         # constantes, tipos e traduções
└── tests/                # testes com node:test
```

---

## 🔗 Acesse o Projeto

Você pode acessar a Pokédex online através do link abaixo:

👉 https://pok-dex-sigma-three.vercel.app/


## 👤 Autor

**Murilo Rocha**  
Desenvolvedor em constante evolução 🚀