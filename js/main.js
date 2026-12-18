import { CONFIG } from "./config.js";
import { CodigoErro, codigoDoErro } from "./erros.js";
import { buscarFraquezas, buscarLinhaEvolutiva, buscarPokemon, listarNomes } from "./api.js";
import { favoritos, preferencias } from "./armazenamento.js";
import { traduzirParaPortugues } from "./traducao.js";
import { idVizinho, normalizarBusca, textoNoIdioma } from "./utils.js";
import * as tela from "./render.js";

const { ui } = tela;

const estado = {
    pokemon: null,
    buscando: false,
};

const idAtual = () => estado.pokemon?.id ?? 0;
const aindaExibindo = (id) => idAtual() === id;

async function carregarDescricao(id, especie) {
    const original = textoNoIdioma(especie?.flavor_text_entries, "flavor_text");
    tela.mostrarDescricao(original, { traduzindo: Boolean(original) });
    if (!original) return;

    try {
        const traducao = await traduzirParaPortugues(original);
        if (aindaExibindo(id)) tela.mostrarDescricao(traducao);
    } catch {
        if (aindaExibindo(id)) tela.mostrarDescricao(original, { idioma: "en" });
    }
}

async function carregarExtras(id, pokemon, especie) {
    const tipos = pokemon.types.map(({ type }) => type.name);
    const [fraquezas, linhaEvolutiva] = await Promise.all([
        buscarFraquezas(tipos).catch(() => null),
        buscarLinhaEvolutiva(especie).catch(() => null),
    ]);
    if (!aindaExibindo(id)) return;

    tela.mostrarFraquezas(fraquezas);
    tela.mostrarEvolucoes(linhaEvolutiva, id);
}

function exibir(dados) {
    const { pokemon, especie } = dados;
    estado.pokemon = pokemon;

    tela.mostrarPokemon(dados);
    tela.mostrarImagem(pokemon.sprites, preferencias.imagemAnimada);
    tela.mostrarBotaoFavorito(favoritos.contem(pokemon.id));
    tela.limparMensagem();
    history.replaceState(null, "", `#${pokemon.name}`);

    carregarDescricao(pokemon.id, especie);
    carregarExtras(pokemon.id, pokemon, especie);
}

async function buscar(entrada) {
    if (estado.buscando) return;
    estado.buscando = true;
    tela.mostrarCarregando(true);

    try {
        const dados = await buscarPokemon(normalizarBusca(entrada));
        exibir(dados);
    } catch (erro) {
        const codigo = codigoDoErro(erro);
        tela.mostrarErro(codigo, { temPokemonNaTela: Boolean(estado.pokemon) });
        if (codigo === CodigoErro.DESCONHECIDO) console.error(erro);
    } finally {
        estado.buscando = false;
        tela.mostrarCarregando(false);
    }
}

function navegar(passo) {
    if (estado.pokemon) buscar(idVizinho(idAtual(), passo));
}

function alternarFavorito() {
    if (!estado.pokemon) return;
    favoritos.alternar(estado.pokemon.id, estado.pokemon.name);
    tela.mostrarBotaoFavorito(favoritos.contem(estado.pokemon.id));
    tela.mostrarListaFavoritos(favoritos.lista);
}

function alternarModoImagem() {
    preferencias.imagemAnimada = !preferencias.imagemAnimada;
    if (estado.pokemon) tela.mostrarImagem(estado.pokemon.sprites, preferencias.imagemAnimada);
}

function abrirPeloAtributoId(seletor) {
    return (evento) => {
        const alvo = evento.target.closest(seletor);
        if (!alvo || Number(alvo.dataset.id) === idAtual()) return;
        window.scrollTo({ top: 0 });
        buscar(alvo.dataset.id);
    };
}

function registrarEventos() {
    ui.form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        buscar(ui.busca.value);
    });
    ui.busca.addEventListener("input", () => ui.busca.removeAttribute("aria-invalid"));
    ui.aleatorio.addEventListener("click", () => buscar(1 + Math.floor(Math.random() * CONFIG.MAX_ID)));
    ui.anterior.addEventListener("click", () => navegar(-1));
    ui.proximo.addEventListener("click", () => navegar(1));
    ui.modoImagem.addEventListener("click", alternarModoImagem);
    ui.favorito.addEventListener("click", alternarFavorito);
    ui.evolucoes.addEventListener("click", abrirPeloAtributoId(".evo-cartao"));
    ui.favoritos.addEventListener("click", abrirPeloAtributoId(".chip"));
    ui.imagem.addEventListener("error", tela.mostrarImagemReserva);

    document.addEventListener("keydown", (evento) => {
        if (evento.target instanceof HTMLInputElement) return;
        if (evento.key === "ArrowLeft") navegar(-1);
        if (evento.key === "ArrowRight") navegar(1);
    });

    window.addEventListener("offline", () => {
        tela.mostrarErro(CodigoErro.SEM_INTERNET, { temPokemonNaTela: Boolean(estado.pokemon) });
    });
    window.addEventListener("online", () => {
        tela.limparMensagem();
        if (!estado.pokemon) buscar(CONFIG.POKEMON_INICIAL);
    });
}

function iniciar() {
    registrarEventos();
    favoritos.carregar();
    tela.mostrarListaFavoritos(favoritos.lista);
    listarNomes().then(tela.mostrarSugestoes).catch(() => {});

    const pokemonDoLink = decodeURIComponent(location.hash.slice(1));
    buscar(pokemonDoLink || CONFIG.POKEMON_INICIAL);
}

iniciar();
