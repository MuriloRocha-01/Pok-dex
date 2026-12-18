"use strict";

const CONFIG = Object.freeze({
    API_URL: "https://pokeapi.co/api/v2",
    MAX_ID: 1025,
    TEMPO_LIMITE_MS: 8000,
    POKEMON_INICIAL: "charizard",
    CHAVE_FAVORITOS: "pokedex-favoritos",
    IMAGEM_RESERVA: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png",
    SPRITE_URL: (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
});

const TIPOS = Object.freeze({
    normal: ["Normal", "#a8a77a"], fire: ["Fogo", "#ff9c54"], water: ["Água", "#5a9ce8"],
    electric: ["Elétrico", "#f4d23c"], grass: ["Grama", "#63bc5a"], ice: ["Gelo", "#73cec0"],
    fighting: ["Lutador", "#ce416b"], poison: ["Venenoso", "#ab6ac8"], ground: ["Terra", "#d97845"],
    flying: ["Voador", "#89aae3"], psychic: ["Psíquico", "#fa7179"], bug: ["Inseto", "#91c12f"],
    rock: ["Pedra", "#c5b78c"], ghost: ["Fantasma", "#5269ad"], dragon: ["Dragão", "#0b6dc3"],
    dark: ["Sombrio", "#5a5465"], steel: ["Aço", "#5a8ea2"], fairy: ["Fada", "#ec8fe6"],
});

const NOMES_STATS = Object.freeze({
    hp: "HP", attack: "Ataque", defense: "Defesa",
    "special-attack": "Atq. Esp.", "special-defense": "Def. Esp.", speed: "Velocidade",
});
const CodigoErro = Object.freeze({
    VAZIO: "VAZIO",
    INVALIDO: "INVALIDO",
    FORA_DO_INTERVALO: "FORA_DO_INTERVALO",
    NAO_ENCONTRADO: "NAO_ENCONTRADO",
    SEM_INTERNET: "SEM_INTERNET",
    TEMPO_ESGOTADO: "TEMPO_ESGOTADO",
    SERVIDOR: "SERVIDOR",
    DESCONHECIDO: "DESCONHECIDO",
});

const MENSAGENS_ERRO = Object.freeze({
    [CodigoErro.VAZIO]: ["Digite o nome ou número de um Pokémon ☝️", "Ex.: pikachu, bulbasaur ou 25."],
    [CodigoErro.INVALIDO]: ["Nome inválido 🤔", "Use apenas letras, números e hífen (ex.: mr-mime)."],
    [CodigoErro.FORA_DO_INTERVALO]: ["Número fora do intervalo 🔢", `Os números vão de 1 a ${CONFIG.MAX_ID}.`],
    [CodigoErro.NAO_ENCONTRADO]: ["Pokémon não encontrado ❌", "Confira a grafia e tente de novo."],
    [CodigoErro.SEM_INTERNET]: ["Sem conexão com a internet 📡", "Verifique sua rede e tente de novo."],
    [CodigoErro.TEMPO_ESGOTADO]: ["A busca demorou demais ⏱️", "A PokeAPI não respondeu a tempo. Tente de novo."],
    [CodigoErro.SERVIDOR]: ["A PokeAPI está com problemas 🛠️", "Tente novamente em alguns instantes."],
    [CodigoErro.DESCONHECIDO]: ["Algo deu errado 😕", "Tente novamente."],
});

class ErroPokedex extends Error {
    constructor(codigo, causa) {
        super(codigo, { cause: causa });
        this.name = "ErroPokedex";
        this.codigo = codigo;
    }
}

function normalizarBusca(entrada) {
    const termo = String(entrada ?? "").trim().toLowerCase();
    if (!termo) throw new ErroPokedex(CodigoErro.VAZIO);

    if (/^\d+$/.test(termo)) {
        const id = Number(termo);
        if (id < 1 || id > CONFIG.MAX_ID) throw new ErroPokedex(CodigoErro.FORA_DO_INTERVALO);
        return String(id);
    }

    if (!/^[a-zà-ú0-9.'♀♂ -]+$/.test(termo)) throw new ErroPokedex(CodigoErro.INVALIDO);

    return termo
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/♀/g, "-f").replace(/♂/g, "-m")
        .replace(/[.']/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}
const PokeApi = {
    cache: new Map(),

        async get(url) {
        if (this.cache.has(url)) return this.cache.get(url);
        if (!navigator.onLine) throw new ErroPokedex(CodigoErro.SEM_INTERNET);

        const controle = new AbortController();
        const timer = setTimeout(() => controle.abort(), CONFIG.TEMPO_LIMITE_MS);
        try {
            const resposta = await fetch(url, { signal: controle.signal });
            if (resposta.status === 404) throw new ErroPokedex(CodigoErro.NAO_ENCONTRADO);
            if (!resposta.ok) throw new ErroPokedex(CodigoErro.SERVIDOR);
            const dados = await resposta.json();
            this.cache.set(url, dados);
            return dados;
        } catch (erro) {
            if (erro instanceof ErroPokedex) throw erro;
            if (erro.name === "AbortError") throw new ErroPokedex(CodigoErro.TEMPO_ESGOTADO, erro);
            throw new ErroPokedex(navigator.onLine ? CodigoErro.SERVIDOR : CodigoErro.SEM_INTERNET, erro);
        } finally {
            clearTimeout(timer);
        }
    },

        async buscarPokemon(termo) {
        const pokemon = await this.get(`${CONFIG.API_URL}/pokemon/${encodeURIComponent(termo)}`);
        const urlHabilidade = pokemon.abilities[0]?.ability.url;

        const [especie, habilidade] = await Promise.all([
            this.get(pokemon.species.url).catch(() => null),
            urlHabilidade ? this.get(urlHabilidade).catch(() => null) : null,
        ]);
        return { pokemon, especie, habilidade };
    },

    async listarNomes() {
        const dados = await this.get(`${CONFIG.API_URL}/pokemon?limit=${CONFIG.MAX_ID}`);
        return dados.results.map((p) => p.name);
    },
};
const Favoritos = {
    lista: [],

    carregar() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CONFIG.CHAVE_FAVORITOS) || "[]");
            this.lista = Array.isArray(salvo) ? salvo.filter((f) => Number.isInteger(f?.id)) : [];
        } catch {
            this.lista = [];
        }
    },

    salvar() {
        try {
            localStorage.setItem(CONFIG.CHAVE_FAVORITOS, JSON.stringify(this.lista));
        } catch {
        }
    },

    contem(id) { return this.lista.some((f) => f.id === id); },

    alternar(id, nome) {
        this.lista = this.contem(id)
            ? this.lista.filter((f) => f.id !== id)
            : [...this.lista, { id, nome }];
        this.salvar();
    },
};
const $ = (id) => document.getElementById(id);

const ui = {
    form: $("form-busca"), busca: $("name-search"), listaNomes: $("lista-nomes"),
    botoesForm: document.querySelectorAll("#form-busca button"),
    aleatorio: $("btn-aleatorio"), anterior: $("btn-anterior"), proximo: $("btn-proximo"), modoImagem: $("btn-modo-imagem"),
    favorito: $("btn-favorito"), card: $("card"), imagem: $("imagepoke"), status: $("status"),
    nome: $("name"), numero: $("order"), tipos: $("tipos"), descricao: $("descricao"),
    peso: $("peso"), altura: $("altura"), categoria: $("categoria"), habilidade: $("habilidade"),
    barraGenero: $("barra-genero"), barraMacho: $("barra-macho"),
    pctMacho: $("pct-macho"), pctFemea: $("pct-femea"),
    stats: $("stats"), favoritos: $("favoritos"),
};

const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const formatarNumero = (n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

function criar(tag, { classe, texto, atributos = {} } = {}) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto != null) elemento.textContent = texto;
    Object.entries(atributos).forEach(([k, v]) => elemento.setAttribute(k, v));
    return elemento;
}

function textoNoIdioma(entradas = [], campo) {
    const pt = entradas.find((e) => ["pt-br", "pt"].includes(e.language.name));
    const en = [...entradas].reverse().find((e) => e.language.name === "en");
    return ((pt || en)?.[campo] ?? "").replace(/[\f\n\r\u00ad]+/g, " ").trim();
}

function imagemArte(sprites) {
    return sprites.other?.["official-artwork"]?.front_default || sprites.front_default || null;
}

function imagemAnimada(sprites) {
    return sprites.versions?.["generation-v"]?.["black-white"]?.animated?.front_default
        || sprites.other?.showdown?.front_default
        || null;
}

function escolherImagem(sprites, preferirAnimada) {
    const arte = imagemArte(sprites);
    const animada = imagemAnimada(sprites);
    const url = (preferirAnimada ? animada || arte : arte || animada) || CONFIG.IMAGEM_RESERVA;
    return { url, animada: url === animada, temAnimada: Boolean(animada) };
}

const Preferencias = {
    chave: "pokedex-imagem-animada",
    get animada() {
        try { return localStorage.getItem(this.chave) !== "false"; } catch { return true; }
    },
    set animada(valor) {
        try { localStorage.setItem(this.chave, String(valor)); } catch {}
    },
};

const Render = {
    carregando(ativo) {
        ui.card.classList.toggle("carregando", ativo);
        ui.card.setAttribute("aria-busy", String(ativo));
        ui.botoesForm.forEach((b) => { b.disabled = ativo; });
        if (ativo) this.mensagem("info", "Buscando…");
    },

    mensagem(tipo, titulo, dica = "") {
        ui.status.replaceChildren();
        ui.status.className = `status ${tipo}`;
        ui.status.append(criar("strong", { texto: titulo }));
        if (dica) ui.status.append(criar("span", { texto: dica }));
    },

    limparMensagem() {
        ui.status.replaceChildren();
        ui.status.className = "status";
    },

    erro(codigo, temPokemonNaTela) {
        const [titulo, dica] = MENSAGENS_ERRO[codigo] ?? MENSAGENS_ERRO[CodigoErro.DESCONHECIDO];
        this.mensagem("erro", titulo, dica);
        ui.busca.setAttribute("aria-invalid", "true");
        ui.busca.focus();
        ui.busca.select();
        if (!temPokemonNaTela) {
            ui.card.classList.add("vazio");
            ui.nome.textContent = "???";
            ui.numero.textContent = "Nº---";
        }
    },

    pokemon({ pokemon, especie, habilidade }) {
        const tipos = pokemon.types.map((t) => t.type.name);
        const [, corPrincipal] = TIPOS[tipos[0]] ?? ["", "#888"];

        ui.busca.removeAttribute("aria-invalid");
        ui.card.classList.remove("vazio");
        document.body.style.setProperty("--cor", corPrincipal);

        estado.sprites = pokemon.sprites;
        this.imagem(pokemon.sprites);
        ui.imagem.alt = `Imagem de ${capitalizar(pokemon.name)}`;
        ui.nome.textContent = capitalizar(pokemon.name);
        ui.numero.textContent = `Nº${String(pokemon.id).padStart(3, "0")}`;

        ui.tipos.replaceChildren(...tipos.map((tipo) => {
            const [nome, cor] = TIPOS[tipo] ?? [capitalizar(tipo), "#888"];
            const pill = criar("span", { classe: "tipo", texto: nome });
            pill.style.background = cor;
            return pill;
        }));

        ui.descricao.textContent = especie ? textoNoIdioma(especie.flavor_text_entries, "flavor_text") : "";
        ui.peso.textContent = `${formatarNumero(pokemon.weight / 10)} kg`;
        ui.altura.textContent = `${formatarNumero(pokemon.height / 10)} m`;
        ui.categoria.textContent = (especie && textoNoIdioma(especie.genera, "genus").replace(/\s*Pokémon$/, "")) || "–";
        ui.habilidade.textContent = (habilidade && textoNoIdioma(habilidade.names, "name"))
            || capitalizar(pokemon.abilities[0]?.ability.name ?? "–");

        this.genero(especie?.gender_rate ?? -1);
        this.stats(pokemon.stats);
        this.botaoFavorito(pokemon.id);
    },

        imagem(sprites) {
        const { url, animada, temAnimada } = escolherImagem(sprites, Preferencias.animada);
        ui.imagem.src = url;
        ui.imagem.classList.toggle("animada", animada);
        ui.modoImagem.hidden = !temAnimada;
        ui.modoImagem.textContent = Preferencias.animada ? "🖼" : "▶";
        ui.modoImagem.setAttribute("aria-label", Preferencias.animada ? "Mostrar arte oficial" : "Mostrar sprite animado");
        ui.modoImagem.setAttribute("aria-pressed", String(Preferencias.animada));
    },

    genero(taxa) {
        const semGenero = taxa < 0;
        ui.barraGenero.classList.toggle("sem-genero", semGenero);
        if (semGenero) {
            ui.pctMacho.textContent = "Sem gênero";
            ui.pctFemea.textContent = "";
            ui.barraGenero.setAttribute("aria-label", "Sem gênero");
            return;
        }
        const femea = (taxa / 8) * 100;
        const macho = 100 - femea;
        ui.barraMacho.style.width = `${macho}%`;
        ui.pctMacho.textContent = `♂ ${formatarNumero(macho)}%`;
        ui.pctFemea.textContent = `♀ ${formatarNumero(femea)}%`;
        ui.barraGenero.setAttribute("aria-label", `${formatarNumero(macho)}% macho, ${formatarNumero(femea)}% fêmea`);
    },

    stats(stats) {
        ui.stats.replaceChildren(...stats.map(({ stat, base_stat: valor }) => {
            const linha = criar("div", { classe: "stat" });
            const trilho = criar("div", {
                classe: "trilho",
                atributos: { role: "meter", "aria-valuemin": "0", "aria-valuemax": "255", "aria-valuenow": String(valor) },
            });
            const preenchimento = criar("i");
            preenchimento.style.width = `${Math.min(100, (valor / 180) * 100)}%`;
            trilho.append(preenchimento);
            linha.append(criar("span", { texto: NOMES_STATS[stat.name] ?? stat.name }), criar("b", { texto: valor }), trilho);
            return linha;
        }));
    },

    botaoFavorito(id) {
        const ativo = Favoritos.contem(id);
        ui.favorito.textContent = ativo ? "♥" : "♡";
        ui.favorito.classList.toggle("ativo", ativo);
        ui.favorito.setAttribute("aria-pressed", String(ativo));
        ui.favorito.setAttribute("aria-label", ativo ? "Remover dos favoritos" : "Adicionar aos favoritos");
    },

    listaFavoritos() {
        ui.favoritos.replaceChildren(...Favoritos.lista.map(({ id, nome }) => {
            const botao = criar("button", {
                classe: "chip",
                atributos: { type: "button", title: capitalizar(nome), "aria-label": `Abrir ${capitalizar(nome)}`, "data-id": id },
            });
            botao.append(criar("img", { atributos: { src: CONFIG.SPRITE_URL(id), alt: "", loading: "lazy" } }));
            return botao;
        }));
    },

    sugestoes(nomes) {
        ui.listaNomes.replaceChildren(...nomes.map((nome) => criar("option", { atributos: { value: nome } })));
    },
};
const estado = { idAtual: 0, nomeAtual: "", buscando: false, sprites: null };

async function buscar(entrada) {
    if (estado.buscando) return;
    estado.buscando = true;
    Render.carregando(true);
    try {
        const termo = normalizarBusca(entrada);
        const dados = await PokeApi.buscarPokemon(termo);
        estado.idAtual = dados.pokemon.id;
        estado.nomeAtual = dados.pokemon.name;
        Render.pokemon(dados);
        Render.limparMensagem();
        ui.busca.value = "";
        history.replaceState(null, "", `#${dados.pokemon.name}`);
    } catch (erro) {
        const codigo = erro instanceof ErroPokedex ? erro.codigo : CodigoErro.DESCONHECIDO;
        Render.erro(codigo, estado.idAtual > 0);
        if (codigo === CodigoErro.DESCONHECIDO) console.error(erro);
    } finally {
        estado.buscando = false;
        Render.carregando(false);
    }
}

const idVizinho = (passo) => ((estado.idAtual - 1 + passo + CONFIG.MAX_ID) % CONFIG.MAX_ID) + 1;

function registrarEventos() {
    ui.form.addEventListener("submit", (e) => {
        e.preventDefault();
        buscar(ui.busca.value);
    });
    ui.busca.addEventListener("input", () => ui.busca.removeAttribute("aria-invalid"));
    ui.aleatorio.addEventListener("click", () => buscar(1 + Math.floor(Math.random() * CONFIG.MAX_ID)));
    ui.anterior.addEventListener("click", () => estado.idAtual && buscar(idVizinho(-1)));
    ui.proximo.addEventListener("click", () => estado.idAtual && buscar(idVizinho(1)));

    ui.modoImagem.addEventListener("click", () => {
        Preferencias.animada = !Preferencias.animada;
        if (estado.sprites) Render.imagem(estado.sprites);
    });

    ui.favorito.addEventListener("click", () => {
        if (!estado.idAtual) return;
        Favoritos.alternar(estado.idAtual, estado.nomeAtual);
        Render.botaoFavorito(estado.idAtual);
        Render.listaFavoritos();
    });
    ui.favoritos.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (chip) buscar(chip.dataset.id);
    });

    document.addEventListener("keydown", (e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === "ArrowLeft") ui.anterior.click();
        if (e.key === "ArrowRight") ui.proximo.click();
    });
    ui.imagem.addEventListener("error", () => {
        if (ui.imagem.src !== CONFIG.IMAGEM_RESERVA) ui.imagem.src = CONFIG.IMAGEM_RESERVA;
    });

    window.addEventListener("offline", () => Render.erro(CodigoErro.SEM_INTERNET, estado.idAtual > 0));
    window.addEventListener("online", () => {
        Render.limparMensagem();
        if (!estado.idAtual) buscar(CONFIG.POKEMON_INICIAL);
    });
}

function iniciar() {
    registrarEventos();
    Favoritos.carregar();
    Render.listaFavoritos();
    PokeApi.listarNomes().then(Render.sugestoes).catch(() => {});
    buscar(decodeURIComponent(location.hash.slice(1)) || CONFIG.POKEMON_INICIAL);
}
if (typeof module !== "undefined" && module.exports) {
    module.exports = { normalizarBusca, ErroPokedex, CodigoErro, textoNoIdioma };
} else {
    iniciar();
}
