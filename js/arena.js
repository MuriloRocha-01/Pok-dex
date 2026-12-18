import { $, criar } from "./dom.js";
import { ARENAS, CONFIG } from "./config.js";
import { buscarDefesasDosTipos, buscarLutador, buscarTipos } from "./api.js";
import { equipeSalva, favoritos, insignias } from "./armazenamento.js";
import { codigoDoErro, mensagemDoErro } from "./erros.js";
import {
    acertou,
    alternarSelecao,
    aplicarDano,
    calcularDano,
    criarLutador,
    descreverEfetividade,
    equipeDerrotada,
    escolherGolpeDoInimigo,
    escolherGolpes,
    estaDerrotado,
    jogadorAgePrimeiro,
    proximoDisponivel,
    TAMANHO_EQUIPE,
} from "./batalha.js";
import { dadosDoTipo, formatarNumeroPokedex, formatarSlug } from "./utils.js";

const PAUSA_MS = 900;

const ui = {
    telaEquipe: $("tela-equipe"),
    telaArenas: $("tela-arenas"),
    telaBatalha: $("tela-batalha"),
    contador: $("contador"),
    semFavoritos: $("sem-favoritos"),
    listaFavoritos: $("lista-favoritos"),
    irArenas: $("ir-arenas"),
    resumoEquipe: $("resumo-equipe"),
    listaArenas: $("lista-arenas"),
    totalInsignias: $("total-insignias"),
    voltarEquipe: $("voltar-equipe"),
    carregando: $("carregando-batalha"),
    campo: $("campo"),
    comandos: $("comandos"),
    painelInimigo: $("painel-inimigo"),
    painelJogador: $("painel-jogador"),
    spriteInimigo: $("sprite-inimigo"),
    spriteJogador: $("sprite-jogador"),
    mensagem: $("mensagem"),
    golpes: $("golpes"),
    trocas: $("trocas"),
    desistir: $("desistir"),
    resultado: $("resultado"),
    resultadoTitulo: $("resultado-titulo"),
    resultadoTexto: $("resultado-texto"),
    lutarDeNovo: $("lutar-de-novo"),
    voltarArenas: $("voltar-arenas"),
    erro: $("erro"),
    erroTexto: $("erro-texto"),
    erroVoltar: $("erro-voltar"),
};

const estado = {
    selecionados: [],
    arena: null,
    batalha: null,
};

const esperar = (ms) => new Promise((resolver) => { setTimeout(resolver, ms); });

function mostrarTela(tela) {
    [ui.telaEquipe, ui.telaArenas, ui.telaBatalha, ui.erro].forEach((secao) => { secao.hidden = secao !== tela; });
    window.scrollTo({ top: 0 });
}

function criarEtiquetas(tipos) {
    const etiquetas = criar("div", { classe: "etiquetas" });
    tipos.forEach((tipo) => {
        const { nome, cor } = dadosDoTipo(tipo);
        const etiqueta = criar("span", { classe: "etiqueta", texto: nome });
        etiqueta.style.setProperty("--cor-tipo", cor);
        etiquetas.append(etiqueta);
    });
    return etiquetas;
}

function atualizarSelecao() {
    const total = estado.selecionados.length;
    ui.contador.textContent = `${total} de ${TAMANHO_EQUIPE} escolhidos`;
    ui.irArenas.disabled = total !== TAMANHO_EQUIPE;

    ui.listaFavoritos.querySelectorAll(".favorito").forEach((botao) => {
        const id = Number(botao.dataset.id);
        const marcado = estado.selecionados.includes(id);
        botao.setAttribute("aria-pressed", String(marcado));
        botao.disabled = !marcado && total >= TAMANHO_EQUIPE;
        botao.querySelector(".ordem").textContent = marcado ? estado.selecionados.indexOf(id) + 1 : "";
    });
}

function criarFavorito({ id, nome }) {
    const item = criar("li");
    const botao = criar("button", {
        classe: "favorito",
        atributos: { type: "button", "data-id": String(id), "aria-pressed": "false" },
    });
    const imagem = criar("img", { atributos: { src: CONFIG.arteUrl(id), alt: "", loading: "lazy", width: "120", height: "120" } });
    const etiquetas = criar("div", { classe: "etiquetas" });

    botao.append(
        criar("span", { classe: "ordem", atributos: { "aria-hidden": "true" } }),
        criar("span", { classe: "numero", texto: formatarNumeroPokedex(id) }),
        imagem,
        criar("span", { classe: "nome", texto: formatarSlug(nome) }),
        etiquetas,
    );
    item.append(botao);

    buscarTipos(id)
        .then((tipos) => {
            etiquetas.replaceWith(criarEtiquetas(tipos));
            botao.style.setProperty("--cor", dadosDoTipo(tipos[0]).cor);
        })
        .catch(() => {});

    return item;
}

function montarFavoritos() {
    favoritos.carregar();
    const ids = new Set(favoritos.lista.map(({ id }) => id));
    estado.selecionados = equipeSalva.obter().filter((id) => ids.has(id)).slice(0, TAMANHO_EQUIPE);

    ui.semFavoritos.hidden = favoritos.lista.length > 0;
    ui.listaFavoritos.replaceChildren(...favoritos.lista.map(criarFavorito));
    atualizarSelecao();
}

function montarResumoEquipe() {
    const nomes = new Map(favoritos.lista.map(({ id, nome }) => [id, nome]));
    ui.resumoEquipe.replaceChildren(...estado.selecionados.map((id) => {
        const item = criar("li", { atributos: { title: formatarSlug(nomes.get(id) ?? "") } });
        item.append(criar("img", { atributos: { src: CONFIG.arteUrl(id), alt: formatarSlug(nomes.get(id) ?? ""), width: "56", height: "56" } }));
        return item;
    }));
}

function montarArenas() {
    const conquistadas = insignias.obter();
    ui.totalInsignias.textContent = `${conquistadas.size} de ${ARENAS.length} insígnias`;

    ui.listaArenas.replaceChildren(...ARENAS.map((arena) => {
        const { nome: nomeDoTipo, cor, id: idDoTipo } = dadosDoTipo(arena.tipo);
        const venceu = conquistadas.has(arena.id);
        const item = criar("li");
        const botao = criar("button", { classe: venceu ? "arena vencida" : "arena", atributos: { type: "button", "data-arena": arena.id } });
        botao.style.setProperty("--cor", cor);

        const cabecalho = criar("div", { classe: "arena-topo" });
        cabecalho.append(
            criar("img", { classe: "icone-tipo", atributos: { src: CONFIG.iconeTipoUrl(idDoTipo), alt: "" } }),
            criar("span", { classe: "arena-tipo", texto: nomeDoTipo }),
            criar("span", { classe: "insignia", texto: venceu ? "🏅 Conquistada" : "" }),
        );

        const equipe = criar("div", { classe: "arena-equipe" });
        arena.equipe.forEach((id) => equipe.append(criar("img", { atributos: { src: CONFIG.arteUrl(id), alt: "", loading: "lazy", width: "64", height: "64" } })));

        botao.append(
            cabecalho,
            criar("strong", { classe: "arena-nome", texto: arena.nome }),
            criar("span", { classe: "arena-lider", texto: `Líder ${arena.lider}` }),
            equipe,
        );
        item.append(botao);
        return item;
    }));
}

function irParaArenas() {
    equipeSalva.guardar(estado.selecionados);
    montarResumoEquipe();
    montarArenas();
    mostrarTela(ui.telaArenas);
}

const ativo = (lado) => lado.equipe[lado.atual];

function montarPainel(painel, lutador) {
    const porcentagem = (lutador.hp / lutador.hpMaximo) * 100;
    const nivel = porcentagem > 50 ? "alta" : porcentagem > 20 ? "media" : "baixa";

    const topo = criar("div", { classe: "painel-topo" });
    topo.append(criar("strong", { texto: formatarSlug(lutador.nome) }), criar("span", { texto: "Nv. 50" }));

    const barra = criar("div", {
        classe: "barra-vida",
        atributos: { role: "meter", "aria-label": "Vida", "aria-valuemin": "0", "aria-valuemax": String(lutador.hpMaximo), "aria-valuenow": String(lutador.hp) },
    });
    const preenchimento = criar("span", { classe: `vida ${nivel}` });
    preenchimento.style.width = `${porcentagem}%`;
    barra.append(preenchimento);

    painel.replaceChildren(topo, criarEtiquetas(lutador.tipos), barra, criar("span", { classe: "hp-texto", texto: `${lutador.hp} / ${lutador.hpMaximo}` }));
}

function atualizarCampo() {
    const { jogador, inimigo } = estado.batalha;
    const lutadorJogador = ativo(jogador);
    const lutadorInimigo = ativo(inimigo);

    montarPainel(ui.painelJogador, lutadorJogador);
    montarPainel(ui.painelInimigo, lutadorInimigo);

    if (ui.spriteJogador.dataset.id !== String(lutadorJogador.id)) {
        ui.spriteJogador.src = lutadorJogador.sprites.costas;
        ui.spriteJogador.alt = formatarSlug(lutadorJogador.nome);
        ui.spriteJogador.dataset.id = lutadorJogador.id;
    }
    if (ui.spriteInimigo.dataset.id !== String(lutadorInimigo.id)) {
        ui.spriteInimigo.src = lutadorInimigo.sprites.frente;
        ui.spriteInimigo.alt = formatarSlug(lutadorInimigo.nome);
        ui.spriteInimigo.dataset.id = lutadorInimigo.id;
    }
    ui.spriteJogador.classList.toggle("derrotado", estaDerrotado(lutadorJogador));
    ui.spriteInimigo.classList.toggle("derrotado", estaDerrotado(lutadorInimigo));
}

function montarComandos() {
    const { jogador, ocupado } = estado.batalha;
    const lutador = ativo(jogador);
    const precisaTrocar = estaDerrotado(lutador);

    ui.golpes.replaceChildren(...lutador.golpes.map((golpe, indice) => {
        const { nome, cor } = dadosDoTipo(golpe.tipo);
        const botao = criar("button", { classe: "golpe", atributos: { type: "button", "data-golpe": String(indice) } });
        botao.style.setProperty("--cor-tipo", cor);
        botao.disabled = ocupado || precisaTrocar;
        botao.append(
            criar("strong", { texto: formatarSlug(golpe.nome) }),
            criar("span", { texto: `${nome} · Poder ${golpe.poder} · ${golpe.classe === "special" ? "Especial" : "Físico"}` }),
        );
        return botao;
    }));

    ui.trocas.replaceChildren(...jogador.equipe.map((membro, indice) => {
        const botao = criar("button", {
            classe: indice === jogador.atual ? "troca atual" : "troca",
            atributos: { type: "button", "data-troca": String(indice), "aria-label": `Trocar para ${formatarSlug(membro.nome)}` },
        });
        botao.disabled = ocupado || indice === jogador.atual || estaDerrotado(membro);
        const vida = criar("span", { classe: "mini-vida" });
        vida.style.setProperty("--vida", `${(membro.hp / membro.hpMaximo) * 100}%`);
        botao.append(criar("img", { atributos: { src: CONFIG.spriteUrl(membro.id), alt: "", width: "48", height: "48" } }), vida);
        return botao;
    }));

    ui.trocas.classList.toggle("destaque", precisaTrocar && !ocupado);
}

async function narrar(texto) {
    if (!texto) return;
    ui.mensagem.textContent = texto;
    await esperar(PAUSA_MS);
}

function animarAtaque(sprite) {
    sprite.classList.remove("atacando");
    void sprite.offsetWidth;
    sprite.classList.add("atacando");
}

function animarDano(sprite) {
    sprite.classList.remove("tremendo");
    void sprite.offsetWidth;
    sprite.classList.add("tremendo");
}

function torcidaVibra() {
    ui.campo.classList.remove("vibrando");
    void ui.campo.offsetWidth;
    ui.campo.classList.add("vibrando");
    setTimeout(() => ui.campo.classList.remove("vibrando"), 1500);
}

async function executarGolpe(atacanteLado, defensorLado, golpe, ehJogador) {
    const atacante = ativo(atacanteLado);
    const defensor = ativo(defensorLado);
    const dono = ehJogador ? "" : " inimigo";

    await narrar(`${formatarSlug(atacante.nome)}${dono} usou ${formatarSlug(golpe.nome)}!`);
    animarAtaque(ehJogador ? ui.spriteJogador : ui.spriteInimigo);

    if (!acertou(golpe)) {
        await narrar("Mas errou!");
        return;
    }

    const { dano, efetividade } = calcularDano(atacante, defensor, golpe, estado.batalha.defesas);
    aplicarDano(defensor, dano);
    animarDano(ehJogador ? ui.spriteInimigo : ui.spriteJogador);
    atualizarCampo();
    if (efetividade > 1 || estaDerrotado(defensor)) torcidaVibra();
    await narrar(descreverEfetividade(efetividade));

    if (estaDerrotado(defensor)) {
        await narrar(`${formatarSlug(defensor.nome)}${ehJogador ? " inimigo" : ""} foi derrotado!`);
    }
}

async function inimigoEntraSeNecessario() {
    const { inimigo } = estado.batalha;
    if (!estaDerrotado(ativo(inimigo))) return;
    const proximo = proximoDisponivel(inimigo.equipe);
    if (proximo < 0) return;
    inimigo.atual = proximo;
    atualizarCampo();
    await narrar(`${estado.arena.lider} enviou ${formatarSlug(ativo(inimigo).nome)}!`);
}

async function verificarFim() {
    const { jogador, inimigo } = estado.batalha;
    if (equipeDerrotada(inimigo.equipe)) {
        insignias.conquistar(estado.arena.id);
        torcidaVibra();
        finalizar(true);
        return true;
    }
    if (equipeDerrotada(jogador.equipe)) {
        finalizar(false);
        return true;
    }
    return false;
}

async function turno(acaoDoJogador) {
    const batalha = estado.batalha;
    batalha.ocupado = true;
    montarComandos();

    const { jogador, inimigo } = batalha;
    const golpeDoInimigo = () => escolherGolpeDoInimigo(ativo(inimigo), ativo(jogador), batalha.defesas);

    if (acaoDoJogador.tipo === "troca") {
        jogador.atual = acaoDoJogador.indice;
        atualizarCampo();
        await narrar(`Vai, ${formatarSlug(ativo(jogador).nome)}!`);
        await executarGolpe(inimigo, jogador, golpeDoInimigo(), false);
    } else {
        const golpe = ativo(jogador).golpes[acaoDoJogador.indice];
        const ordem = jogadorAgePrimeiro(ativo(jogador), ativo(inimigo))
            ? [[jogador, inimigo, () => golpe, true], [inimigo, jogador, golpeDoInimigo, false]]
            : [[inimigo, jogador, golpeDoInimigo, false], [jogador, inimigo, () => golpe, true]];

        for (const [atacante, defensor, escolher, ehJogador] of ordem) {
            if (estaDerrotado(ativo(atacante)) || estaDerrotado(ativo(defensor))) break;
            await executarGolpe(atacante, defensor, escolher(), ehJogador);
        }
    }

    if (await verificarFim()) return;
    await inimigoEntraSeNecessario();

    batalha.ocupado = false;
    ui.mensagem.textContent = estaDerrotado(ativo(jogador))
        ? "Escolha o próximo Pokémon."
        : `O que ${formatarSlug(ativo(jogador).nome)} vai fazer?`;
    montarComandos();
}

async function trocarAposDerrota(indice) {
    const { jogador } = estado.batalha;
    jogador.atual = indice;
    atualizarCampo();
    await narrar(`Vai, ${formatarSlug(ativo(jogador).nome)}!`);
    ui.mensagem.textContent = `O que ${formatarSlug(ativo(jogador).nome)} vai fazer?`;
    montarComandos();
}

function finalizar(venceu) {
    estado.batalha.ocupado = true;
    montarComandos();
    ui.comandos.hidden = true;
    ui.resultado.hidden = false;
    ui.resultado.classList.toggle("vitoria", venceu);
    ui.resultadoTitulo.textContent = venceu ? "Vitória!" : "Derrota";
    ui.resultadoTexto.textContent = venceu
        ? `Você venceu ${estado.arena.lider} e conquistou a insígnia da ${estado.arena.nome}!`
        : `${estado.arena.lider} venceu desta vez. Ajuste sua equipe e tente de novo.`;
    ui.lutarDeNovo.focus();
}

function mostrarErro(erro) {
    ui.erroTexto.textContent = mensagemDoErro(codigoDoErro(erro));
    mostrarTela(ui.erro);
}

async function iniciarBatalha(idDaArena) {
    estado.arena = ARENAS.find(({ id }) => id === idDaArena);
    if (!estado.arena) return;

    mostrarTela(ui.telaBatalha);
    ui.telaBatalha.style.setProperty("--cor-arena", dadosDoTipo(estado.arena.tipo).cor);
    ui.carregando.hidden = false;
    ui.campo.hidden = true;
    ui.comandos.hidden = true;
    ui.resultado.hidden = true;
    ui.spriteJogador.dataset.id = "";
    ui.spriteInimigo.dataset.id = "";

    try {
        const carregar = (ids) => Promise.all(ids.map((id) => buscarLutador(id, escolherGolpes)));
        const [dadosJogador, dadosInimigo] = await Promise.all([carregar(estado.selecionados), carregar(estado.arena.equipe)]);

        const tiposEnvolvidos = new Set([...dadosJogador, ...dadosInimigo].flatMap(({ tipos }) => tipos));
        const defesas = await buscarDefesasDosTipos([...tiposEnvolvidos]);

        estado.batalha = {
            defesas,
            ocupado: false,
            jogador: { equipe: dadosJogador.map(criarLutador), atual: 0 },
            inimigo: { equipe: dadosInimigo.map(criarLutador), atual: 0 },
        };
    } catch (erro) {
        mostrarErro(erro);
        return;
    }

    ui.carregando.hidden = true;
    ui.campo.hidden = false;
    ui.comandos.hidden = false;
    atualizarCampo();
    montarComandos();
    estado.batalha.ocupado = true;
    montarComandos();
    await narrar(`${estado.arena.lider} da ${estado.arena.nome} quer lutar!`);
    await narrar(`${estado.arena.lider} enviou ${formatarSlug(ativo(estado.batalha.inimigo).nome)}!`);
    estado.batalha.ocupado = false;
    ui.mensagem.textContent = `O que ${formatarSlug(ativo(estado.batalha.jogador).nome)} vai fazer?`;
    montarComandos();
}

function registrarEventos() {
    ui.listaFavoritos.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".favorito");
        if (!botao) return;
        estado.selecionados = alternarSelecao(estado.selecionados, Number(botao.dataset.id));
        atualizarSelecao();
    });

    ui.irArenas.addEventListener("click", irParaArenas);
    ui.voltarEquipe.addEventListener("click", () => mostrarTela(ui.telaEquipe));

    ui.listaArenas.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".arena");
        if (botao) iniciarBatalha(botao.dataset.arena);
    });

    ui.golpes.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".golpe");
        if (botao && !botao.disabled) turno({ tipo: "golpe", indice: Number(botao.dataset.golpe) });
    });

    ui.trocas.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".troca");
        if (!botao || botao.disabled) return;
        const indice = Number(botao.dataset.troca);
        if (estaDerrotado(ativo(estado.batalha.jogador))) trocarAposDerrota(indice);
        else turno({ tipo: "troca", indice });
    });

    ui.desistir.addEventListener("click", () => {
        if (window.confirm("Desistir desta batalha?")) finalizar(false);
    });

    ui.lutarDeNovo.addEventListener("click", () => iniciarBatalha(estado.arena.id));

    const voltar = () => {
        montarArenas();
        mostrarTela(ui.telaArenas);
    };
    ui.voltarArenas.addEventListener("click", voltar);
    ui.erroVoltar.addEventListener("click", voltar);
}

montarFavoritos();
registrarEventos();
