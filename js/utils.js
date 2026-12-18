import { CONFIG, COR_PADRAO, ITENS_EVOLUCAO, ORDENACOES, RARIDADES, TIPOS } from "./config.js";
import { CodigoErro, ErroPokedex } from "./erros.js";

export const capitalizar = (texto = "") => texto.charAt(0).toUpperCase() + texto.slice(1);

export const formatarSlug = (slug = "") => slug.split("-").map(capitalizar).join(" ");

export const formatarDecimal = (numero) => numero.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

export const formatarNumeroPokedex = (id) => `Nº${String(id).padStart(3, "0")}`;

export const dadosDoTipo = (tipo) => TIPOS[tipo] ?? { nome: capitalizar(tipo), cor: COR_PADRAO };

export const idDaUrl = (url) => Number(url.split("/").filter(Boolean).pop());

export const idVizinho = (idAtual, passo, total = CONFIG.MAX_ID) => ((idAtual - 1 + passo + total) % total) + 1;

export function normalizarBusca(entrada) {
    const termo = String(entrada ?? "").trim().toLowerCase();
    if (!termo) throw new ErroPokedex(CodigoErro.VAZIO);

    if (/^\d+$/.test(termo)) {
        const id = Number(termo);
        if (id < 1 || id > CONFIG.MAX_ID) throw new ErroPokedex(CodigoErro.FORA_DO_INTERVALO);
        return String(id);
    }

    if (!/^[a-zà-ú0-9.'♀♂ -]+$/.test(termo)) throw new ErroPokedex(CodigoErro.INVALIDO);

    return termo
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/♀/g, "-f")
        .replace(/♂/g, "-m")
        .replace(/[.']/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

export function textoNoIdioma(entradas = [], campo) {
    const emPortugues = entradas.find((entrada) => ["pt-br", "pt"].includes(entrada.language.name));
    const emIngles = [...entradas].reverse().find((entrada) => entrada.language.name === "en");
    return ((emPortugues ?? emIngles)?.[campo] ?? "").replace(/[\f\n\r\u00ad]+/g, " ").trim();
}

export function escolherImagem(sprites, preferirAnimada) {
    const arte = sprites.other?.["official-artwork"]?.front_default ?? sprites.front_default ?? null;
    const animada = sprites.versions?.["generation-v"]?.["black-white"]?.animated?.front_default
        ?? sprites.other?.showdown?.front_default
        ?? null;
    const url = (preferirAnimada ? animada ?? arte : arte ?? animada) ?? CONFIG.IMAGEM_RESERVA;
    return { url, animada: url === animada, temAnimada: animada !== null };
}

export function classificarRaridade(especie) {
    if (!especie) return null;
    const chave = (especie.is_mythical && "mitico")
        || (especie.is_legendary && "lendario")
        || (especie.is_baby && "bebe")
        || "comum";
    return { chave, ...RARIDADES[chave] };
}

export function proporcaoGenero(taxaFemea) {
    if (taxaFemea < 0) return null;
    const femea = (taxaFemea / 8) * 100;
    return { macho: 100 - femea, femea };
}

export function calcularFraquezas(relacoesDeDano) {
    const multiplicadores = {};
    const aplicar = (tipos, fator) => tipos.forEach(({ name }) => {
        multiplicadores[name] = (multiplicadores[name] ?? 1) * fator;
    });

    relacoesDeDano.forEach((dano) => {
        aplicar(dano.double_damage_from, 2);
        aplicar(dano.half_damage_from, 0.5);
        aplicar(dano.no_damage_from, 0);
    });

    return Object.entries(multiplicadores)
        .filter(([, fator]) => fator > 1)
        .sort(([, a], [, b]) => b - a)
        .map(([tipo, fator]) => ({ tipo, fator }));
}

const nomeItem = (slug) => ITENS_EVOLUCAO[slug] ?? formatarSlug(slug);

export function descreverCondicao(detalhe) {
    if (!detalhe) return "";

    const gatilho = detalhe.trigger?.name;
    const condicoes = [
        detalhe.min_level && `Nível ${detalhe.min_level}`,
        gatilho === "use-item" && detalhe.item && nomeItem(detalhe.item.name),
        gatilho === "trade" && "Troca",
        detalhe.held_item && `Segurando ${nomeItem(detalhe.held_item.name)}`,
        detalhe.min_happiness && "Amizade alta",
        detalhe.min_affection && "Afeto alto",
        detalhe.known_move && `Sabendo ${formatarSlug(detalhe.known_move.name)}`,
        detalhe.known_move_type && `Golpe tipo ${dadosDoTipo(detalhe.known_move_type.name).nome}`,
        detalhe.location && "Local específico",
        detalhe.time_of_day === "day" && "De dia",
        detalhe.time_of_day === "night" && "De noite",
        detalhe.gender === 1 && "Fêmea",
        detalhe.gender === 2 && "Macho",
    ].filter(Boolean);

    if (condicoes.length) return condicoes.join(" · ");
    return gatilho === "level-up" ? "Subir de nível" : "Condição especial";
}

export function filtrarPokemon(lista, { busca = "", idsPermitidos = null } = {}) {
    const termo = busca.trim().toLowerCase().replace(/^#?0*(?=\d)/, "");
    const porNumero = /^\d+$/.test(termo);

    return lista.filter(({ id, nome }) => {
        if (idsPermitidos && !idsPermitidos.has(id)) return false;
        if (!termo) return true;
        return porNumero ? String(id).startsWith(termo) : nome.includes(termo.replace(/\s+/g, "-"));
    });
}

const COMPARADORES = {
    [ORDENACOES.NUMERO_CRESCENTE]: (a, b) => a.id - b.id,
    [ORDENACOES.NUMERO_DECRESCENTE]: (a, b) => b.id - a.id,
    [ORDENACOES.NOME_A_Z]: (a, b) => a.nome.localeCompare(b.nome),
    [ORDENACOES.NOME_Z_A]: (a, b) => b.nome.localeCompare(a.nome),
};

export function ordenarPokemon(lista, ordem = ORDENACOES.NUMERO_CRESCENTE) {
    return [...lista].sort(COMPARADORES[ordem] ?? COMPARADORES[ORDENACOES.NUMERO_CRESCENTE]);
}

export function intersecao(...conjuntos) {
    const validos = conjuntos.filter(Boolean);
    if (!validos.length) return null;
    const [primeiro, ...resto] = validos;
    return new Set([...primeiro].filter((id) => resto.every((conjunto) => conjunto.has(id))));
}

export const RETICENCIAS = "…";

export function paginasVisiveis(atual, total, vizinhos = 1) {
    if (total <= 1) return total === 1 ? [1] : [];
    const inicio = Math.max(2, atual - vizinhos);
    const fim = Math.min(total - 1, atual + vizinhos);
    const meio = Array.from({ length: Math.max(0, fim - inicio + 1) }, (_, indice) => inicio + indice);

    return [
        1,
        ...(inicio > 2 ? [RETICENCIAS] : []),
        ...meio,
        ...(fim < total - 1 ? [RETICENCIAS] : []),
        total,
    ];
}
