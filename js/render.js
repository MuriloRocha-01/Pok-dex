import { CONFIG, NOMES_STATS } from "./config.js";
import { mensagemDoErro } from "./erros.js";
import {
    capitalizar,
    classificarRaridade,
    dadosDoTipo,
    escolherImagem,
    formatarDecimal,
    formatarNumeroPokedex,
    proporcaoGenero,
    textoNoIdioma,
} from "./utils.js";

const $ = (id) => document.getElementById(id);

export const ui = {
    form: $("form-busca"),
    busca: $("name-search"),
    listaNomes: $("lista-nomes"),
    botoesForm: document.querySelectorAll("#form-busca button"),
    aleatorio: $("btn-aleatorio"),
    anterior: $("btn-anterior"),
    proximo: $("btn-proximo"),
    modoImagem: $("btn-modo-imagem"),
    favorito: $("btn-favorito"),
    card: $("card"),
    imagem: $("imagepoke"),
    status: $("status"),
    nome: $("name"),
    numero: $("order"),
    raridade: $("raridade"),
    tipos: $("tipos"),
    descricao: $("descricao"),
    peso: $("peso"),
    altura: $("altura"),
    categoria: $("categoria"),
    habilidade: $("habilidade"),
    barraGenero: $("barra-genero"),
    barraMacho: $("barra-macho"),
    pctMacho: $("pct-macho"),
    pctFemea: $("pct-femea"),
    stats: $("stats"),
    favoritos: $("favoritos"),
    secaoFraquezas: $("secao-fraquezas"),
    fraquezas: $("fraquezas"),
    secaoEvolucoes: $("secao-evolucoes"),
    evolucoes: $("evolucoes"),
};

function criar(tag, { classe, texto, atributos = {} } = {}) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto != null) elemento.textContent = texto;
    Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, valor));
    return elemento;
}

function criarEtiquetaTipo(tipo, { classe = "tipo", texto } = {}) {
    const { id, nome, cor } = dadosDoTipo(tipo);
    const etiqueta = criar("span", { classe });
    etiqueta.style.background = cor;
    if (id) {
        const icone = criar("img", { classe: "tipo-icone", atributos: { src: CONFIG.iconeTipoUrl(id), alt: "", loading: "lazy" } });
        icone.addEventListener("error", () => icone.remove(), { once: true });
        etiqueta.append(icone);
    }
    etiqueta.append(criar("span", { texto: texto ?? nome }));
    return etiqueta;
}

export function mostrarCarregando(ativo) {
    ui.card.classList.toggle("carregando", ativo);
    ui.card.setAttribute("aria-busy", String(ativo));
    ui.botoesForm.forEach((botao) => { botao.disabled = ativo; });
    if (ativo) mostrarMensagem("info", "Buscando…");
}

function mostrarMensagem(tipo, titulo, dica = "") {
    ui.status.className = `status ${tipo}`;
    ui.status.replaceChildren(criar("strong", { texto: titulo }));
    if (dica) ui.status.append(criar("span", { texto: dica }));
}

export function limparMensagem() {
    ui.status.replaceChildren();
    ui.status.className = "status";
}

export function mostrarErro(codigo, { temPokemonNaTela }) {
    const { titulo, dica } = mensagemDoErro(codigo);
    mostrarMensagem("erro", titulo, dica);
    ui.busca.setAttribute("aria-invalid", "true");
    ui.busca.focus();
    ui.busca.select();

    if (!temPokemonNaTela) {
        ui.card.classList.add("vazio");
        ui.nome.textContent = "???";
        ui.numero.textContent = "Nº---";
        ui.raridade.hidden = true;
    }
}

export function mostrarPokemon({ pokemon, especie, habilidade }) {
    const tipos = pokemon.types.map(({ type }) => type.name);
    const nome = capitalizar(pokemon.name);

    ui.busca.removeAttribute("aria-invalid");
    ui.busca.value = "";
    ui.card.classList.remove("vazio");
    document.body.style.setProperty("--cor", dadosDoTipo(tipos[0]).cor);

    ui.imagem.alt = `Imagem de ${nome}`;
    ui.nome.textContent = nome;
    ui.numero.textContent = formatarNumeroPokedex(pokemon.id);
    mostrarRaridade(classificarRaridade(especie));
    ui.tipos.replaceChildren(...tipos.map((tipo) => criarEtiquetaTipo(tipo)));

    ui.peso.textContent = `${formatarDecimal(pokemon.weight / 10)} kg`;
    ui.altura.textContent = `${formatarDecimal(pokemon.height / 10)} m`;
    ui.categoria.textContent = textoNoIdioma(especie?.genera, "genus").replace(/\s*Pokémon$/, "") || "–";
    ui.habilidade.textContent = textoNoIdioma(habilidade?.names, "name")
        || capitalizar(pokemon.abilities[0]?.ability.name ?? "–");

    mostrarGenero(especie?.gender_rate ?? -1);
    mostrarStats(pokemon.stats);
    limparSecoesExtras();
}

export function mostrarImagem(sprites, preferirAnimada) {
    const { url, animada, temAnimada } = escolherImagem(sprites, preferirAnimada);
    ui.imagem.src = url;
    ui.imagem.classList.toggle("animada", animada);
    ui.modoImagem.hidden = !temAnimada;
    ui.modoImagem.textContent = preferirAnimada ? "🖼" : "▶";
    ui.modoImagem.setAttribute("aria-label", preferirAnimada ? "Mostrar arte oficial" : "Mostrar sprite animado");
    ui.modoImagem.setAttribute("aria-pressed", String(preferirAnimada));
}

export function mostrarImagemReserva() {
    if (ui.imagem.src !== CONFIG.IMAGEM_RESERVA) ui.imagem.src = CONFIG.IMAGEM_RESERVA;
}

export function mostrarDescricao(texto, { traduzindo = false, idioma } = {}) {
    ui.descricao.textContent = texto;
    ui.descricao.classList.toggle("traduzindo", traduzindo);
    if (idioma) ui.descricao.setAttribute("lang", idioma);
    else ui.descricao.removeAttribute("lang");
}

function mostrarRaridade(raridade) {
    ui.raridade.hidden = !raridade;
    if (!raridade) return;
    ui.raridade.className = `raridade ${raridade.chave}`;
    ui.raridade.replaceChildren(
        criar("span", { texto: raridade.icone, atributos: { "aria-hidden": "true" } }),
        criar("span", { texto: raridade.nome }),
    );
    ui.raridade.setAttribute("aria-label", `Raridade: ${raridade.nome}`);
}

function mostrarGenero(taxaFemea) {
    const proporcao = proporcaoGenero(taxaFemea);
    ui.barraGenero.classList.toggle("sem-genero", !proporcao);

    if (!proporcao) {
        ui.pctMacho.textContent = "Sem gênero";
        ui.pctFemea.textContent = "";
        ui.barraGenero.setAttribute("aria-label", "Sem gênero");
        return;
    }

    const macho = formatarDecimal(proporcao.macho);
    const femea = formatarDecimal(proporcao.femea);
    ui.barraMacho.style.width = `${proporcao.macho}%`;
    ui.pctMacho.textContent = `♂ ${macho}%`;
    ui.pctFemea.textContent = `♀ ${femea}%`;
    ui.barraGenero.setAttribute("aria-label", `${macho}% macho, ${femea}% fêmea`);
}

function mostrarStats(stats) {
    const VALOR_CHEIO = 180;
    ui.stats.replaceChildren(...stats.map(({ stat, base_stat: valor }) => {
        const trilho = criar("div", {
            classe: "trilho",
            atributos: { role: "meter", "aria-valuemin": "0", "aria-valuemax": "255", "aria-valuenow": String(valor) },
        });
        const preenchimento = criar("i");
        preenchimento.style.width = `${Math.min(100, (valor / VALOR_CHEIO) * 100)}%`;
        trilho.append(preenchimento);

        const linha = criar("div", { classe: "stat" });
        linha.append(criar("span", { texto: NOMES_STATS[stat.name] ?? stat.name }), criar("b", { texto: valor }), trilho);
        return linha;
    }));
}

function limparSecoesExtras() {
    ui.fraquezas.replaceChildren();
    ui.evolucoes.replaceChildren();
    ui.secaoFraquezas.hidden = true;
    ui.secaoEvolucoes.hidden = true;
}

export function mostrarFraquezas(fraquezas) {
    if (!fraquezas?.length) return;
    ui.fraquezas.replaceChildren(...fraquezas.map(({ tipo, fator }) => {
        const { nome } = dadosDoTipo(tipo);
        return criarEtiquetaTipo(tipo, { texto: fator > 2 ? `${nome} ×${fator}` : nome });
    }));
    ui.secaoFraquezas.hidden = false;
}

export function mostrarEvolucoes(linhaEvolutiva, idAtual) {
    if (!linhaEvolutiva) return;
    ui.evolucoes.replaceChildren(criarEstagio(linhaEvolutiva, idAtual));
    if (!linhaEvolutiva.evolucoes.length) {
        ui.evolucoes.append(criar("p", { classe: "evo-aviso", texto: "Este Pokémon não evolui." }));
    }
    ui.secaoEvolucoes.hidden = false;
}

function criarEstagio(estagio, idAtual) {
    const grupo = criar("div", { classe: "evo-grupo" });
    grupo.append(criarCartaoEvolucao(estagio, idAtual));
    if (!estagio.evolucoes.length) return grupo;

    const temRamificacoes = estagio.evolucoes.length > 1;
    const ramos = criar("div", { classe: temRamificacoes ? "evo-ramos multiplos" : "evo-ramos" });
    if (temRamificacoes) {
        ramos.append(criar("p", { classe: "evo-aviso", texto: `Pode evoluir para ${estagio.evolucoes.length} formas:` }));
    }

    estagio.evolucoes.forEach((proximo) => {
        const ramo = criar("div", { classe: "evo-ramo" });
        const seta = temRamificacoes ? "↳" : "↓";
        ramo.append(
            criar("p", { classe: "evo-seta", texto: `${seta} ${proximo.condicao}` }),
            criarEstagio(proximo, idAtual),
        );
        ramos.append(ramo);
    });
    grupo.append(ramos);
    return grupo;
}

function criarCartaoEvolucao({ id, nome, tipos, sprite }, idAtual) {
    const nomeFormatado = capitalizar(nome);
    const cartao = criar("button", {
        classe: id === idAtual ? "evo-cartao atual" : "evo-cartao",
        atributos: { type: "button", "data-id": id, "aria-label": `Ver ${nomeFormatado}` },
    });
    cartao.style.setProperty("--cor-evo", dadosDoTipo(tipos[0]).cor);

    const foto = criar("span", { classe: "evo-foto" });
    foto.append(criar("img", { atributos: { src: sprite, alt: "", loading: "lazy" } }));

    const etiquetas = criar("span", { classe: "evo-tipos" });
    etiquetas.append(...tipos.map((tipo) => criarEtiquetaTipo(tipo, { classe: "tipo mini" })));

    const info = criar("span", { classe: "evo-info" });
    info.append(
        criar("strong", { texto: nomeFormatado }),
        criar("small", { texto: formatarNumeroPokedex(id) }),
        etiquetas,
    );

    cartao.append(foto, info);
    return cartao;
}

export function mostrarBotaoFavorito(ativo) {
    ui.favorito.textContent = ativo ? "♥" : "♡";
    ui.favorito.classList.toggle("ativo", ativo);
    ui.favorito.setAttribute("aria-pressed", String(ativo));
    ui.favorito.setAttribute("aria-label", ativo ? "Remover dos favoritos" : "Adicionar aos favoritos");
}

export function mostrarListaFavoritos(lista) {
    ui.favoritos.replaceChildren(...lista.map(({ id, nome }) => {
        const nomeFormatado = capitalizar(nome);
        const botao = criar("button", {
            classe: "chip",
            atributos: { type: "button", title: nomeFormatado, "aria-label": `Abrir ${nomeFormatado}`, "data-id": id },
        });
        botao.append(criar("img", { atributos: { src: CONFIG.spriteUrl(id), alt: "", loading: "lazy" } }));
        return botao;
    }));
}

export function mostrarSugestoes(nomes) {
    ui.listaNomes.replaceChildren(...nomes.map((nome) => criar("option", { atributos: { value: nome } })));
}
