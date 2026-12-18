import { describe, it } from "node:test";
import assert from "node:assert/strict";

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
    jogadorAgePrimeiro,
    multiplicadorDeTipo,
    proximoDisponivel,
    statsNoNivel,
} from "../js/batalha.js";

const defesas = {
    fire: { dobro: ["water", "rock"], metade: ["fire", "grass"], imune: [] },
    grass: { dobro: ["fire", "flying"], metade: ["water", "grass"], imune: [] },
    flying: { dobro: ["rock"], metade: ["grass"], imune: ["ground"] },
    water: { dobro: ["grass"], metade: ["fire", "water"], imune: [] },
};

const base = { hp: 78, ataque: 84, defesa: 78, ataqueEspecial: 109, defesaEspecial: 85, velocidade: 100 };
const golpe = (nome, tipo, poder, classe = "special", precisao = 100) => ({ nome, tipo, poder, classe, precisao });

const charizard = () => criarLutador({
    id: 6, nome: "charizard", tipos: ["fire", "flying"], base,
    golpes: [golpe("flamethrower", "fire", 90), golpe("air-slash", "flying", 75)],
});
const venusaur = () => criarLutador({
    id: 3, nome: "venusaur", tipos: ["grass"],
    base: { hp: 80, ataque: 82, defesa: 83, ataqueEspecial: 100, defesaEspecial: 100, velocidade: 80 },
    golpes: [golpe("giga-drain", "grass", 75), golpe("body-slam", "normal", 85, "physical")],
});

describe("statsNoNivel", () => {
    it("calcula os status no nível 50", () => {
        assert.deepEqual(statsNoNivel(base), {
            hp: 153, ataque: 104, defesa: 98, ataqueEspecial: 129, defesaEspecial: 105, velocidade: 120,
        });
    });
});

describe("escolherGolpes", () => {
    const candidatos = [
        golpe("ember", "fire", 40),
        golpe("flamethrower", "fire", 90),
        golpe("wing-attack", "flying", 60, "physical"),
        golpe("slash", "normal", 70, "physical"),
        golpe("dragon-claw", "dragon", 80, "physical"),
        golpe("growl", "normal", null, "status"),
        golpe("scratch", "normal", 40, "physical"),
    ];

    it("prioriza golpes do próprio tipo e varia os tipos", () => {
        assert.deepEqual(escolherGolpes(candidatos, ["fire", "flying"]).map(({ nome }) => nome),
            ["flamethrower", "wing-attack", "dragon-claw", "slash"]);
    });

    it("ignora golpes sem dano", () => {
        assert.ok(!escolherGolpes(candidatos, ["normal"]).some(({ nome }) => nome === "growl"));
    });
});

describe("multiplicadorDeTipo", () => {
    it("combina os dois tipos do defensor", () => {
        assert.equal(multiplicadorDeTipo("rock", ["fire", "flying"], defesas), 4);
        assert.equal(multiplicadorDeTipo("grass", ["fire", "flying"], defesas), 0.25);
    });

    it("retorna zero quando o defensor é imune", () => {
        assert.equal(multiplicadorDeTipo("ground", ["fire", "flying"], defesas), 0);
    });
});

describe("calcularDano", () => {
    it("aplica vantagem de tipo e bônus do mesmo tipo", () => {
        const neutro = calcularDano(charizard(), venusaur(), golpe("x", "normal", 90), defesas, () => 1);
        const forte = calcularDano(charizard(), venusaur(), golpe("flamethrower", "fire", 90), defesas, () => 1);
        assert.equal(forte.efetividade, 2);
        assert.ok(forte.dano > neutro.dano * 2.9);
    });

    it("não causa dano em quem é imune", () => {
        assert.equal(calcularDano(venusaur(), charizard(), golpe("eq", "ground", 100), defesas).dano, 0);
    });
});

describe("turnos", () => {
    it("o mais rápido age primeiro", () => {
        assert.equal(jogadorAgePrimeiro(charizard(), venusaur()), true);
        assert.equal(jogadorAgePrimeiro(venusaur(), charizard()), false);
    });

    it("golpe sem precisão sempre acerta", () => {
        assert.equal(acertou({ precisao: null }, () => 0.99), true);
        assert.equal(acertou({ precisao: 50 }, () => 0.9), false);
    });

    it("o inimigo escolhe o golpe mais eficaz", () => {
        assert.equal(escolherGolpeDoInimigo(charizard(), venusaur(), defesas, () => 0.5).nome, "flamethrower");
    });

    it("controla derrota e próximo lutador", () => {
        const equipe = [charizard(), venusaur()];
        aplicarDano(equipe[0], 9999);
        assert.equal(equipe[0].hp, 0);
        assert.equal(proximoDisponivel(equipe), 1);
        aplicarDano(equipe[1], 9999);
        assert.equal(equipeDerrotada(equipe), true);
        assert.equal(proximoDisponivel(equipe), -1);
    });

    it("descreve a efetividade", () => {
        assert.equal(descreverEfetividade(2), "É super efetivo!");
        assert.equal(descreverEfetividade(0.5), "Não é muito efetivo…");
        assert.equal(descreverEfetividade(1), "");
    });
});

describe("alternarSelecao", () => {
    it("seleciona no máximo 4 e permite desmarcar", () => {
        let selecao = [];
        [1, 2, 3, 4, 5].forEach((id) => { selecao = alternarSelecao(selecao, id); });
        assert.deepEqual(selecao, [1, 2, 3, 4]);
        assert.deepEqual(alternarSelecao(selecao, 2), [1, 3, 4]);
    });
});
