import { CONFIG } from "./config.js";
import { CodigoErro, ErroPokedex } from "./erros.js";
import { calcularFraquezas, descreverCondicao, idDaUrl } from "./utils.js";

const cache = new Map();

export async function buscarJson(url) {
    if (cache.has(url)) return cache.get(url);
    if (!navigator.onLine) throw new ErroPokedex(CodigoErro.SEM_INTERNET);

    try {
        const resposta = await fetch(url, { signal: AbortSignal.timeout(CONFIG.TEMPO_LIMITE_MS) });
        if (resposta.status === 404) throw new ErroPokedex(CodigoErro.NAO_ENCONTRADO);
        if (!resposta.ok) throw new ErroPokedex(CodigoErro.SERVIDOR);

        const dados = await resposta.json();
        cache.set(url, dados);
        return dados;
    } catch (erro) {
        if (erro instanceof ErroPokedex) throw erro;
        if (erro.name === "TimeoutError" || erro.name === "AbortError") {
            throw new ErroPokedex(CodigoErro.TEMPO_ESGOTADO, erro);
        }
        throw new ErroPokedex(navigator.onLine ? CodigoErro.SERVIDOR : CodigoErro.SEM_INTERNET, erro);
    }
}

const ignorarFalha = (promessa) => promessa.catch(() => null);

export async function buscarPokemon(termo) {
    const pokemon = await buscarJson(`${CONFIG.API_URL}/pokemon/${encodeURIComponent(termo)}`);
    const urlHabilidade = pokemon.abilities[0]?.ability.url;

    const [especie, habilidade] = await Promise.all([
        ignorarFalha(buscarJson(pokemon.species.url)),
        urlHabilidade ? ignorarFalha(buscarJson(urlHabilidade)) : null,
    ]);

    return { pokemon, especie, habilidade };
}

export async function buscarFraquezas(tipos) {
    const respostas = await Promise.all(tipos.map((tipo) => buscarJson(`${CONFIG.API_URL}/type/${tipo}`)));
    return calcularFraquezas(respostas.map((resposta) => resposta.damage_relations));
}

async function montarEstagio(no) {
    const id = idDaUrl(no.species.url);
    const [pokemon, evolucoes] = await Promise.all([
        ignorarFalha(buscarJson(`${CONFIG.API_URL}/pokemon/${id}`)),
        Promise.all(no.evolves_to.map(montarEstagio)),
    ]);

    return {
        id,
        nome: no.species.name,
        tipos: pokemon?.types.map(({ type }) => type.name) ?? [],
        sprite: pokemon?.sprites.front_default ?? CONFIG.spriteUrl(id),
        condicao: descreverCondicao(no.evolution_details[0]),
        evolucoes,
    };
}

export async function buscarLinhaEvolutiva(especie) {
    const url = especie?.evolution_chain?.url;
    if (!url) return null;
    const { chain } = await buscarJson(url);
    return montarEstagio(chain);
}

export async function listarNomes() {
    const { results } = await buscarJson(`${CONFIG.API_URL}/pokemon?limit=${CONFIG.MAX_ID}`);
    return results.map(({ name }) => name);
}

export async function listarPokemon() {
    const { results } = await buscarJson(`${CONFIG.API_URL}/pokemon?limit=${CONFIG.MAX_ID}`);
    return results.map(({ name, url }) => ({ id: idDaUrl(url), nome: name }));
}

const idsValidos = (urls) => new Set(urls.map(idDaUrl).filter((id) => id <= CONFIG.MAX_ID));

export async function buscarIdsDoTipo(tipo) {
    const { pokemon } = await buscarJson(`${CONFIG.API_URL}/type/${tipo}`);
    return idsValidos(pokemon.map(({ pokemon: item }) => item.url));
}

export async function buscarIdsDaGeracao(geracao) {
    const { pokemon_species: especies } = await buscarJson(`${CONFIG.API_URL}/generation/${geracao}`);
    return idsValidos(especies.map(({ url }) => url));
}

export async function buscarTipos(id) {
    const { types } = await buscarJson(`${CONFIG.API_URL}/pokemon/${id}`);
    return types.map(({ type }) => type.name);
}
