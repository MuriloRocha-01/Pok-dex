const SPRITES_URL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites";

export const CONFIG = Object.freeze({
    API_URL: "https://pokeapi.co/api/v2",
    TRADUCAO_URL: "https://api.mymemory.translated.net/get",
    MAX_ID: 1025,
    TEMPO_LIMITE_MS: 8000,
    POKEMON_INICIAL: "charizard",
    IMAGEM_RESERVA: `${SPRITES_URL}/items/poke-ball.png`,
    spriteUrl: (id) => `${SPRITES_URL}/pokemon/${id}.png`,
});

export const CHAVES_ARMAZENAMENTO = Object.freeze({
    FAVORITOS: "pokedex-favoritos",
    TRADUCOES: "pokedex-traducoes",
    IMAGEM_ANIMADA: "pokedex-imagem-animada",
});

export const COR_PADRAO = "#888";

export const TIPOS = Object.freeze({
    normal: { nome: "Normal", cor: "#a8a77a" },
    fire: { nome: "Fogo", cor: "#ff9c54" },
    water: { nome: "Água", cor: "#5a9ce8" },
    electric: { nome: "Elétrico", cor: "#f4d23c" },
    grass: { nome: "Grama", cor: "#63bc5a" },
    ice: { nome: "Gelo", cor: "#73cec0" },
    fighting: { nome: "Lutador", cor: "#ce416b" },
    poison: { nome: "Venenoso", cor: "#ab6ac8" },
    ground: { nome: "Terra", cor: "#d97845" },
    flying: { nome: "Voador", cor: "#89aae3" },
    psychic: { nome: "Psíquico", cor: "#fa7179" },
    bug: { nome: "Inseto", cor: "#91c12f" },
    rock: { nome: "Pedra", cor: "#c5b78c" },
    ghost: { nome: "Fantasma", cor: "#5269ad" },
    dragon: { nome: "Dragão", cor: "#0b6dc3" },
    dark: { nome: "Sombrio", cor: "#5a5465" },
    steel: { nome: "Aço", cor: "#5a8ea2" },
    fairy: { nome: "Fada", cor: "#ec8fe6" },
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
