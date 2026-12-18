const SPRITES_URL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites";

export const CONFIG = Object.freeze({
    API_URL: "https://pokeapi.co/api/v2",
    TRADUCAO_URL: "https://api.mymemory.translated.net/get",
    MAX_ID: 1025,
    TEMPO_LIMITE_MS: 8000,
    POKEMON_INICIAL: "charizard",
    IMAGEM_RESERVA: `${SPRITES_URL}/items/poke-ball.png`,
    spriteUrl: (id) => `${SPRITES_URL}/pokemon/${id}.png`,
    arteUrl: (id) => `${SPRITES_URL}/pokemon/other/official-artwork/${id}.png`,
    iconeTipoUrl: (id) => `${SPRITES_URL}/types/generation-viii/sword-shield/small/${id}.png`,
});

export const CHAVES_ARMAZENAMENTO = Object.freeze({
    FAVORITOS: "pokedex-favoritos",
    TRADUCOES: "pokedex-traducoes",
    IMAGEM_ANIMADA: "pokedex-imagem-animada",
    EQUIPE: "pokedex-equipe",
    INSIGNIAS: "pokedex-insignias",
});

export const COR_PADRAO = "#888";

export const TIPOS = Object.freeze({
    normal: { id: 1, nome: "Normal", cor: "#a8a77a" },
    fire: { id: 10, nome: "Fogo", cor: "#ff9c54" },
    water: { id: 11, nome: "Água", cor: "#5a9ce8" },
    electric: { id: 13, nome: "Elétrico", cor: "#f4d23c" },
    grass: { id: 12, nome: "Grama", cor: "#63bc5a" },
    ice: { id: 15, nome: "Gelo", cor: "#73cec0" },
    fighting: { id: 2, nome: "Lutador", cor: "#ce416b" },
    poison: { id: 4, nome: "Venenoso", cor: "#ab6ac8" },
    ground: { id: 5, nome: "Terra", cor: "#d97845" },
    flying: { id: 3, nome: "Voador", cor: "#89aae3" },
    psychic: { id: 14, nome: "Psíquico", cor: "#fa7179" },
    bug: { id: 7, nome: "Inseto", cor: "#91c12f" },
    rock: { id: 6, nome: "Pedra", cor: "#c5b78c" },
    ghost: { id: 8, nome: "Fantasma", cor: "#5269ad" },
    dragon: { id: 16, nome: "Dragão", cor: "#0b6dc3" },
    dark: { id: 17, nome: "Sombrio", cor: "#5a5465" },
    steel: { id: 9, nome: "Aço", cor: "#5a8ea2" },
    fairy: { id: 18, nome: "Fada", cor: "#ec8fe6" },
});

export const RARIDADES = Object.freeze({
    mitico: { nome: "Mítico", icone: "✨" },
    lendario: { nome: "Lendário", icone: "👑" },
    bebe: { nome: "Bebê", icone: "🍼" },
    comum: { nome: "Comum", icone: "●" },
});

export const GERACOES = Object.freeze([
    { id: 1, nome: "Geração I", regiao: "Kanto" },
    { id: 2, nome: "Geração II", regiao: "Johto" },
    { id: 3, nome: "Geração III", regiao: "Hoenn" },
    { id: 4, nome: "Geração IV", regiao: "Sinnoh" },
    { id: 5, nome: "Geração V", regiao: "Unova" },
    { id: 6, nome: "Geração VI", regiao: "Kalos" },
    { id: 7, nome: "Geração VII", regiao: "Alola" },
    { id: 8, nome: "Geração VIII", regiao: "Galar" },
    { id: 9, nome: "Geração IX", regiao: "Paldea" },
]);

export const ORDENACOES = Object.freeze({
    NUMERO_CRESCENTE: "numero-crescente",
    NUMERO_DECRESCENTE: "numero-decrescente",
    NOME_A_Z: "nome-a-z",
    NOME_Z_A: "nome-z-a",
});

export const NOMES_STATS = Object.freeze({
    hp: "HP",
    attack: "Ataque",
    defense: "Defesa",
    "special-attack": "Atq. Esp.",
    "special-defense": "Def. Esp.",
    speed: "Velocidade",
});

export const ITENS_EVOLUCAO = Object.freeze({
    "fire-stone": "Pedra do Fogo",
    "water-stone": "Pedra da Água",
    "thunder-stone": "Pedra do Trovão",
    "leaf-stone": "Pedra da Folha",
    "moon-stone": "Pedra da Lua",
    "sun-stone": "Pedra do Sol",
    "shiny-stone": "Pedra Brilhante",
    "dusk-stone": "Pedra do Anoitecer",
    "dawn-stone": "Pedra do Alvorecer",
    "ice-stone": "Pedra de Gelo",
    "oval-stone": "Pedra Oval",
    "kings-rock": "Pedra do Rei",
    "metal-coat": "Revestimento Metálico",
    "dragon-scale": "Escama de Dragão",
    "upgrade": "Melhoria",
    "dubious-disc": "Disco Duvidoso",
    "protector": "Protetor",
    "electirizer": "Eletrizador",
    "magmarizer": "Magmarizador",
    "reaper-cloth": "Pano Ceifador",
    "razor-claw": "Garra Afiada",
    "razor-fang": "Presa Afiada",
    "deep-sea-tooth": "Dente Abissal",
    "deep-sea-scale": "Escama Abissal",
    "prism-scale": "Escama Prismática",
    "sachet": "Sachê",
    "whipped-dream": "Creme Batido",
});

export const ARENAS = Object.freeze([
    { id: "brasa", nome: "Arena Brasa", lider: "Ignis", tipo: "fire", equipe: [59, 38, 126, 78] },
    { id: "mare", nome: "Arena Maré", lider: "Marina", tipo: "water", equipe: [130, 134, 121, 9] },
    { id: "raiz", nome: "Arena Raiz", lider: "Silvana", tipo: "grass", equipe: [3, 103, 71, 114] },
    { id: "voltagem", nome: "Arena Voltagem", lider: "Volt", tipo: "electric", equipe: [135, 26, 125, 82] },
    { id: "rocha", nome: "Arena Rocha", lider: "Pedro", tipo: "rock", equipe: [76, 95, 112, 142] },
    { id: "mente", nome: "Arena Mente", lider: "Sofia", tipo: "psychic", equipe: [65, 97, 122, 196] },
    { id: "geada", nome: "Arena Geada", lider: "Inverna", tipo: "ice", equipe: [87, 91, 124, 471] },
    { id: "dragao", nome: "Arena Dragão", lider: "Draco", tipo: "dragon", equipe: [149, 373, 445, 230] },
]);
