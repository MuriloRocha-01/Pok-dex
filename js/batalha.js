export const NIVEL = 50;
export const TAMANHO_EQUIPE = 4;
export const GOLPES_POR_POKEMON = 4;

const CLASSES_DE_DANO = new Set(["physical", "special"]);

export function statsNoNivel(base, nivel = NIVEL) {
    const calcular = (valor) => Math.floor(((2 * valor + 31) * nivel) / 100);
    return {
        hp: calcular(base.hp) + nivel + 10,
        ataque: calcular(base.ataque) + 5,
        defesa: calcular(base.defesa) + 5,
        ataqueEspecial: calcular(base.ataqueEspecial) + 5,
        defesaEspecial: calcular(base.defesaEspecial) + 5,
        velocidade: calcular(base.velocidade) + 5,
    };
}

export function criarLutador({ id, nome, tipos, base, golpes, sprites }) {
    const stats = statsNoNivel(base);
    return { id, nome, tipos, stats, golpes, sprites, hp: stats.hp, hpMaximo: stats.hp };
}

export const estaDerrotado = (lutador) => lutador.hp <= 0;

export const proximoDisponivel = (equipe) => equipe.findIndex((lutador) => !estaDerrotado(lutador));

export const equipeDerrotada = (equipe) => equipe.every(estaDerrotado);

export function escolherGolpes(candidatos, tiposDoPokemon, limite = GOLPES_POR_POKEMON) {
    const ofensivos = candidatos
        .filter((golpe) => golpe.poder > 0 && CLASSES_DE_DANO.has(golpe.classe))
        .sort((a, b) => b.poder - a.poder);

    const escolhidos = [];
    const adicionar = (golpe) => {
        if (golpe && escolhidos.length < limite && !escolhidos.includes(golpe)) escolhidos.push(golpe);
    };

    tiposDoPokemon.forEach((tipo) => adicionar(ofensivos.find((golpe) => golpe.tipo === tipo)));

    const tiposUsados = () => new Set(escolhidos.map((golpe) => golpe.tipo));
    ofensivos.filter((golpe) => !tiposUsados().has(golpe.tipo)).forEach(adicionar);
    ofensivos.forEach(adicionar);

    return escolhidos;
}

export function multiplicadorDeTipo(tipoDoGolpe, tiposDoDefensor, defesasPorTipo) {
    return tiposDoDefensor.reduce((total, tipo) => {
        const defesa = defesasPorTipo[tipo];
        if (!defesa) return total;
        if (defesa.imune.includes(tipoDoGolpe)) return 0;
        if (defesa.dobro.includes(tipoDoGolpe)) return total * 2;
        if (defesa.metade.includes(tipoDoGolpe)) return total * 0.5;
        return total;
    }, 1);
}

export function calcularDano(atacante, defensor, golpe, defesasPorTipo, aleatorio = Math.random) {
    const especial = golpe.classe === "special";
    const ataque = especial ? atacante.stats.ataqueEspecial : atacante.stats.ataque;
    const defesa = especial ? defensor.stats.defesaEspecial : defensor.stats.defesa;

    const efetividade = multiplicadorDeTipo(golpe.tipo, defensor.tipos, defesasPorTipo);
    const mesmoTipo = atacante.tipos.includes(golpe.tipo) ? 1.5 : 1;
    const variacao = 0.85 + aleatorio() * 0.15;

    const danoBase = Math.floor(Math.floor((Math.floor((2 * NIVEL) / 5 + 2) * golpe.poder * ataque) / defesa) / 50) + 2;
    const dano = efetividade === 0 ? 0 : Math.max(1, Math.floor(danoBase * mesmoTipo * efetividade * variacao));

    return { dano, efetividade };
}

export const acertou = (golpe, aleatorio = Math.random) => golpe.precisao == null || aleatorio() * 100 < golpe.precisao;

export function jogadorAgePrimeiro(jogador, inimigo, aleatorio = Math.random) {
    if (jogador.stats.velocidade !== inimigo.stats.velocidade) {
        return jogador.stats.velocidade > inimigo.stats.velocidade;
    }
    return aleatorio() < 0.5;
}

export function escolherGolpeDoInimigo(inimigo, alvo, defesasPorTipo, aleatorio = Math.random) {
    if (aleatorio() < 0.2) return inimigo.golpes[Math.floor(aleatorio() * inimigo.golpes.length)];

    const pontuar = (golpe) => golpe.poder
        * multiplicadorDeTipo(golpe.tipo, alvo.tipos, defesasPorTipo)
        * (inimigo.tipos.includes(golpe.tipo) ? 1.5 : 1)
        * ((golpe.precisao ?? 100) / 100);

    return inimigo.golpes.reduce((melhor, golpe) => (pontuar(golpe) > pontuar(melhor) ? golpe : melhor));
}

export function descreverEfetividade(efetividade) {
    if (efetividade === 0) return "Não teve efeito…";
    if (efetividade > 1) return "É super efetivo!";
    if (efetividade < 1) return "Não é muito efetivo…";
    return "";
}

export function aplicarDano(lutador, dano) {
    lutador.hp = Math.max(0, lutador.hp - dano);
    return lutador.hp;
}

export function alternarSelecao(selecionados, id, limite = TAMANHO_EQUIPE) {
    if (selecionados.includes(id)) return selecionados.filter((item) => item !== id);
    if (selecionados.length >= limite) return selecionados;
    return [...selecionados, id];
}
