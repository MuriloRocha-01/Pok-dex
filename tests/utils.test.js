import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { CodigoErro } from "../js/erros.js";
import {
    calcularFraquezas,
    classificarRaridade,
    descreverCondicao,
    escolherImagem,
    formatarNumeroPokedex,
    idVizinho,
    normalizarBusca,
    proporcaoGenero,
    textoNoIdioma,
} from "../js/utils.js";

const erroComCodigo = (codigo) => (erro) => erro.codigo === codigo;

describe("normalizarBusca", () => {
    it("aceita nomes com espaços e maiúsculas", () => {
        assert.equal(normalizarBusca("  Pikachu "), "pikachu");
    });

    it("converte nomes especiais para o formato da PokeAPI", () => {
        assert.equal(normalizarBusca("Mr. Mime"), "mr-mime");
        assert.equal(normalizarBusca("Nidoran♀"), "nidoran-f");
        assert.equal(normalizarBusca("Flabébé"), "flabebe");
    });

    it("remove zeros à esquerda de números", () => {
        assert.equal(normalizarBusca("025"), "25");
    });

    it("rejeita busca vazia", () => {
        assert.throws(() => normalizarBusca("   "), erroComCodigo(CodigoErro.VAZIO));
    });

    it("rejeita números fora do intervalo", () => {
        assert.throws(() => normalizarBusca("0"), erroComCodigo(CodigoErro.FORA_DO_INTERVALO));
        assert.throws(() => normalizarBusca("9999"), erroComCodigo(CodigoErro.FORA_DO_INTERVALO));
    });

    it("rejeita caracteres inválidos", () => {
        assert.throws(() => normalizarBusca("<script>"), erroComCodigo(CodigoErro.INVALIDO));
    });
});

describe("calcularFraquezas", () => {
    it("multiplica as fraquezas de tipos combinados", () => {
        const fogo = { double_damage_from: [{ name: "water" }, { name: "rock" }, { name: "ground" }], half_damage_from: [], no_damage_from: [] };
        const voador = { double_damage_from: [{ name: "rock" }, { name: "electric" }], half_damage_from: [], no_damage_from: [{ name: "ground" }] };

        assert.deepEqual(calcularFraquezas([fogo, voador]), [
            { tipo: "rock", fator: 4 },
            { tipo: "water", fator: 2 },
            { tipo: "electric", fator: 2 },
        ]);
    });
});

describe("descreverCondicao", () => {
    it("descreve evolução por nível", () => {
        assert.equal(descreverCondicao({ min_level: 16, trigger: { name: "level-up" } }), "Nível 16");
    });

    it("traduz itens de evolução conhecidos", () => {
        assert.equal(descreverCondicao({ trigger: { name: "use-item" }, item: { name: "water-stone" } }), "Pedra da Água");
    });

    it("combina várias condições", () => {
        const detalhe = { trigger: { name: "level-up" }, min_happiness: 160, time_of_day: "night" };
        assert.equal(descreverCondicao(detalhe), "Amizade alta · De noite");
    });

    it("retorna vazio para o primeiro estágio", () => {
        assert.equal(descreverCondicao(undefined), "");
    });
});

describe("escolherImagem", () => {
    const sprites = {
        front_default: "frente.png",
        other: { "official-artwork": { front_default: "arte.png" } },
        versions: { "generation-v": { "black-white": { animated: { front_default: "animado.gif" } } } },
    };

    it("prefere o GIF animado quando pedido", () => {
        assert.deepEqual(escolherImagem(sprites, true), { url: "animado.gif", animada: true, temAnimada: true });
    });

    it("usa a arte oficial quando o animado não é pedido", () => {
        assert.equal(escolherImagem(sprites, false).url, "arte.png");
    });

    it("usa a arte quando não existe animação", () => {
        assert.deepEqual(escolherImagem({ front_default: "frente.png" }, true), { url: "frente.png", animada: false, temAnimada: false });
    });
});

describe("funções auxiliares", () => {
    it("formata o número da Pokédex", () => {
        assert.equal(formatarNumeroPokedex(6), "Nº006");
    });

    it("dá a volta ao navegar entre o primeiro e o último", () => {
        assert.equal(idVizinho(1, -1, 1025), 1025);
        assert.equal(idVizinho(1025, 1, 1025), 1);
    });

    it("calcula a proporção de gênero", () => {
        assert.deepEqual(proporcaoGenero(1), { macho: 87.5, femea: 12.5 });
        assert.equal(proporcaoGenero(-1), null);
    });

    it("prefere texto em português e cai para inglês", () => {
        const entradas = [
            { language: { name: "en" }, flavor_text: "Old\ftext" },
            { language: { name: "en" }, flavor_text: "New\ntext" },
        ];
        assert.equal(textoNoIdioma(entradas, "flavor_text"), "New text");
        assert.equal(textoNoIdioma([...entradas, { language: { name: "pt-br" }, flavor_text: "Texto" }], "flavor_text"), "Texto");
    });
});

describe("classificarRaridade", () => {
    it("identifica Pokémon comuns", () => {
        assert.equal(classificarRaridade({ is_legendary: false, is_mythical: false, is_baby: false }).chave, "comum");
    });

    it("identifica lendários, míticos e bebês", () => {
        assert.equal(classificarRaridade({ is_legendary: true }).nome, "Lendário");
        assert.equal(classificarRaridade({ is_mythical: true }).nome, "Mítico");
        assert.equal(classificarRaridade({ is_baby: true }).nome, "Bebê");
    });

    it("retorna nulo sem dados da espécie", () => {
        assert.equal(classificarRaridade(null), null);
    });
});
