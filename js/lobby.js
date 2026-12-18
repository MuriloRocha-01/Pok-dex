import { $, criar } from "./dom.js";
import { CONFIG, GERACOES, ORDENACOES, TIPOS } from "./config.js";
import { buscarIdsDaGeracao, buscarIdsDoTipo, buscarTipos, listarPokemon } from "./api.js";
import {
    dadosDoTipo,
    filtrarPokemon,
    formatarNumeroPokedex,
    formatarSlug,
    intersecao,
    ordenarPokemon,
    paginasVisiveis,
    RETICENCIAS,
} from "./utils.js";

const POR_PAGINA = 24;
const ITENS_POR_FAIXA = 18;
const ATRASO_BUSCA_MS = 200;

const ui = {
    total: $("total"),
    faixas: [$("faixa-1"), $("faixa-2")],
    controles: $("controles"),
    busca: $("busca"),
    geracao: $("geracao"),
    ordem: $("ordem"),
    filtroTipos: $("filtro-tipos"),
    resumo: $("resumo"),
    grade: $("grade"),
    vazio: $("vazio"),
    limpar: $("limpar"),
    erro: $("erro"),
    tentarDeNovo: $("tentar-de-novo"),
    paginacao: $("paginacao"),
    voltarTopo: $("voltar-topo"),
    aleatorio: $("aleatorio"),
    ano: $("ano"),
};

const estado = {
    todos: [],
    filtrados: [],
    pagina: 1,
    versao: 0,
    filtros: { busca: "", tipo: "", geracao: "", ordem: ORDENACOES.NUMERO_CRESCENTE },
};

const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function criarIconeTipo(tipo) {
    const { id, nome } = dadosDoTipo(tipo);
    return criar("img", {
        classe: "icone-tipo",
        atributos: { src: CONFIG.iconeTipoUrl(id), alt: nome, title: nome, loading: "lazy" },
    });
}

function criarEtiquetaTipo(tipo) {
    const { nome, cor } = dadosDoTipo(tipo);
    const etiqueta = criar("span", { classe: "etiqueta", texto: nome });
    etiqueta.style.setProperty("--cor-tipo", cor);
    return etiqueta;
}

function criarCartao({ id, nome }, posicao) {
    const nomeFormatado = formatarSlug(nome);
    const item = criar("li", { classe: "cartao carregando" });
    item.style.setProperty("--atraso", `${posicao * 35}ms`);

    const link = criar("a", {
        classe: "cartao-link",
        atributos: { href: `./pokemon.html#${nome}`, "aria-label": `${nomeFormatado}, ${formatarNumeroPokedex(id)}` },
    });

    const cabecalho = criar("div", { classe: "cartao-topo" });
    cabecalho.append(criar("span", { classe: "numero", texto: formatarNumeroPokedex(id) }), criar("span", { classe: "icones" }));

    const palco = criar("div", { classe: "palco" });
    const imagem = criar("img", {
        classe: "arte",
        atributos: { src: CONFIG.arteUrl(id), alt: "", loading: "lazy", decoding: "async", width: "200", height: "200" },
    });
    imagem.addEventListener("load", () => imagem.classList.add("pronta"), { once: true });
    imagem.addEventListener("error", () => { imagem.src = CONFIG.spriteUrl(id); }, { once: true });
    palco.append(criar("span", { classe: "anel", atributos: { "aria-hidden": "true" } }), imagem);

    const rodape = criar("div", { classe: "cartao-rodape" });
    rodape.append(criar("h2", { classe: "nome", texto: nomeFormatado }), criar("div", { classe: "etiquetas" }));

    link.append(cabecalho, palco, rodape);
    item.append(link);
    preencherTipos(item, id);
    return item;
}

async function preencherTipos(cartao, id) {
    try {
        const tipos = await buscarTipos(id);
        cartao.style.setProperty("--cor", dadosDoTipo(tipos[0]).cor);
        if (tipos[1]) cartao.style.setProperty("--cor-2", dadosDoTipo(tipos[1]).cor);
        cartao.querySelector(".icones").replaceChildren(...tipos.map(criarIconeTipo));
        cartao.querySelector(".etiquetas").replaceChildren(...tipos.map(criarEtiquetaTipo));
    } catch {
        cartao.querySelector(".etiquetas").replaceChildren();
    } finally {
        cartao.classList.remove("carregando");
    }
}

const totalDePaginas = () => Math.ceil(estado.filtrados.length / POR_PAGINA);

function mostrarPagina(pagina) {
    estado.pagina = Math.min(Math.max(1, pagina), Math.max(1, totalDePaginas()));
    const inicio = (estado.pagina - 1) * POR_PAGINA;
    const itens = estado.filtrados.slice(inicio, inicio + POR_PAGINA);
    ui.grade.replaceChildren(...itens.map(criarCartao));
    montarPaginacao();
}

function criarBotaoPagina(texto, pagina, { rotulo, atual = false, desativado = false } = {}) {
    const botao = criar("button", {
        classe: atual ? "pagina atual" : "pagina",
        texto,
        atributos: { type: "button", "data-pagina": String(pagina), "aria-label": rotulo ?? `Página ${pagina}` },
    });
    if (atual) botao.setAttribute("aria-current", "page");
    botao.disabled = desativado;
    return botao;
}

function montarPaginacao() {
    const total = totalDePaginas();
    ui.paginacao.hidden = total <= 1;
    if (total <= 1) return;

    const { pagina } = estado;
    ui.paginacao.replaceChildren(
        criarBotaoPagina("‹", pagina - 1, { rotulo: "Página anterior", desativado: pagina === 1 }),
        ...paginasVisiveis(pagina, total).map((item) => (item === RETICENCIAS
            ? criar("span", { classe: "reticencias", texto: RETICENCIAS, atributos: { "aria-hidden": "true" } })
            : criarBotaoPagina(String(item), item, { atual: item === pagina }))),
        criarBotaoPagina("›", pagina + 1, { rotulo: "Próxima página", desativado: pagina === total }),
    );
}

function irParaPagina(pagina) {
    mostrarPagina(pagina);
    ui.resumo.scrollIntoView({ behavior: movimentoReduzido ? "auto" : "smooth", block: "start" });
}

function atualizarResumo() {
    const total = estado.filtrados.length;
    const filtrando = estado.filtros.busca || estado.filtros.tipo || estado.filtros.geracao;
    ui.resumo.textContent = filtrando
        ? `${total} ${total === 1 ? "Pokémon encontrado" : "Pokémon encontrados"}`
        : `Mostrando todos os ${total} Pokémon`;
}

async function idsPermitidos({ tipo, geracao }) {
    const [doTipo, daGeracao] = await Promise.all([
        tipo ? buscarIdsDoTipo(tipo) : null,
        geracao ? buscarIdsDaGeracao(geracao) : null,
    ]);
    return intersecao(doTipo, daGeracao);
}

async function aplicarFiltros() {
    const versao = ++estado.versao;
    ui.grade.setAttribute("aria-busy", "true");

    try {
        const permitidos = await idsPermitidos(estado.filtros);
        if (versao !== estado.versao) return;

        const filtrados = filtrarPokemon(estado.todos, { busca: estado.filtros.busca, idsPermitidos: permitidos });
        estado.filtrados = ordenarPokemon(filtrados, estado.filtros.ordem);
        ui.vazio.hidden = estado.filtrados.length > 0;
        ui.erro.hidden = true;
        atualizarResumo();
        mostrarPagina(1);
    } catch {
        if (versao === estado.versao) ui.erro.hidden = false;
    } finally {
        if (versao === estado.versao) ui.grade.setAttribute("aria-busy", "false");
    }
}

function montarFiltroTipos() {
    const criarBotao = (valor, nome, cor, icone) => {
        const botao = criar("button", {
            classe: "chip-tipo",
            atributos: { type: "button", "data-tipo": valor, "aria-pressed": String(valor === "") },
        });
        if (cor) botao.style.setProperty("--cor-tipo", cor);
        if (icone) botao.append(criar("img", { atributos: { src: icone, alt: "", loading: "lazy" } }));
        botao.append(criar("span", { texto: nome }));
        return botao;
    };

    ui.filtroTipos.replaceChildren(
        criarBotao("", "Todos"),
        ...Object.entries(TIPOS).map(([tipo, { id, nome, cor }]) => criarBotao(tipo, nome, cor, CONFIG.iconeTipoUrl(id))),
    );
}

function montarGeracoes() {
    ui.geracao.append(...GERACOES.map(({ id, nome, regiao }) => criar("option", {
        texto: `${nome} · ${regiao}`,
        atributos: { value: String(id) },
    })));
}

function montarVitrine() {
    const sortear = () => 1 + Math.floor(Math.random() * CONFIG.MAX_ID);
    ui.faixas.forEach((faixa) => {
        const ids = Array.from({ length: ITENS_POR_FAIXA }, sortear);
        const itens = [...ids, ...ids].map((id) => {
            const bolha = criar("span", { classe: "bolha" });
            bolha.append(criar("img", { atributos: { src: CONFIG.arteUrl(id), alt: "", loading: "lazy", decoding: "async" } }));
            return bolha;
        });
        faixa.replaceChildren(...itens);
    });
}

function ativarInclinacao() {
    if (movimentoReduzido || !window.matchMedia("(hover: hover)").matches) return;

    ui.grade.addEventListener("pointermove", (evento) => {
        const cartao = evento.target.closest(".cartao");
        if (!cartao) return;
        const { left, top, width, height } = cartao.getBoundingClientRect();
        const x = (evento.clientX - left) / width - 0.5;
        const y = (evento.clientY - top) / height - 0.5;
        cartao.style.setProperty("--giro-x", `${(-y * 10).toFixed(2)}deg`);
        cartao.style.setProperty("--giro-y", `${(x * 12).toFixed(2)}deg`);
        cartao.style.setProperty("--brilho-x", `${((x + 0.5) * 100).toFixed(1)}%`);
        cartao.style.setProperty("--brilho-y", `${((y + 0.5) * 100).toFixed(1)}%`);
    });

    ui.grade.addEventListener("pointerout", (evento) => {
        const cartao = evento.target.closest(".cartao");
        if (cartao && !cartao.contains(evento.relatedTarget)) {
            cartao.style.removeProperty("--giro-x");
            cartao.style.removeProperty("--giro-y");
        }
    });
}

function selecionarTipo(tipo) {
    estado.filtros.tipo = tipo;
    ui.filtroTipos.querySelectorAll(".chip-tipo").forEach((botao) => {
        botao.setAttribute("aria-pressed", String(botao.dataset.tipo === tipo));
    });
    aplicarFiltros();
}

function limparFiltros() {
    ui.controles.reset();
    estado.filtros = { busca: "", tipo: "", geracao: "", ordem: ORDENACOES.NUMERO_CRESCENTE };
    selecionarTipo("");
}

function registrarEventos() {
    let temporizador;
    ui.busca.addEventListener("input", () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(() => {
            estado.filtros.busca = ui.busca.value;
            aplicarFiltros();
        }, ATRASO_BUSCA_MS);
    });

    ui.controles.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const [primeiro] = estado.filtrados;
        if (primeiro) location.href = `./pokemon.html#${primeiro.nome}`;
    });

    ui.geracao.addEventListener("change", () => {
        estado.filtros.geracao = ui.geracao.value;
        aplicarFiltros();
    });

    ui.ordem.addEventListener("change", () => {
        estado.filtros.ordem = ui.ordem.value;
        aplicarFiltros();
    });

    ui.filtroTipos.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".chip-tipo");
        if (botao) selecionarTipo(botao.dataset.tipo);
    });

    ui.limpar.addEventListener("click", limparFiltros);
    ui.tentarDeNovo.addEventListener("click", iniciarLista);
    ui.paginacao.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".pagina");
        if (botao && !botao.disabled) irParaPagina(Number(botao.dataset.pagina));
    });

    window.addEventListener("scroll", () => {
        ui.voltarTopo.classList.toggle("visivel", window.scrollY > 800);
    }, { passive: true });
    ui.aleatorio.addEventListener("click", () => {
        const pokemon = estado.todos[Math.floor(Math.random() * estado.todos.length)];
        if (pokemon) location.href = `./pokemon.html#${pokemon.nome}`;
    });

    ui.voltarTopo.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: movimentoReduzido ? "auto" : "smooth" });
    });
}

async function iniciarLista() {
    ui.erro.hidden = true;
    try {
        estado.todos = await listarPokemon();
        ui.total.textContent = estado.todos.length;
        await aplicarFiltros();
    } catch {
        ui.erro.hidden = false;
    }
}

function iniciar() {
    ui.ano.textContent = new Date().getFullYear();
    montarGeracoes();
    montarFiltroTipos();
    montarVitrine();
    ativarInclinacao();
    registrarEventos();
    iniciarLista();
}

iniciar();
