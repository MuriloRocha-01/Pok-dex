import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { ORDENACOES } from "../js/config.js";
import { filtrarPokemon, intersecao, ordenarPokemon, paginasVisiveis, RETICENCIAS as R } from "../js/utils.js";

const lista = [
    { id: 6, nome: "charizard" },
    { id: 25, nome: "pikachu" },
    { id: 4, nome: "charmander" },
    { id: 250, nome: "ho-oh" },
    { id: 122, nome: "mr-mime" },
];

const nomes = (pokemon) => pokemon.map(({ nome }) => nome);

describe("filtrarPokemon", () => {
    it("retorna todos sem filtros", () => {
        assert.equal(filtrarPokemon(lista).length, lista.length);
    });

    it("busca por parte do nome, sem diferenciar maiúsculas", () => {
        assert.deepEqual(nomes(filtrarPokemon(lista, { busca: "CHAR" })), ["charizard", "charmander"]);
    });

    it("troca espaços por hífen na busca por nome", () => {
        assert.deepEqual(nomes(filtrarPokemon(lista, { busca: "mr mime" })), ["mr-mime"]);
    });

    it("busca por número, aceitando # e zeros à esquerda", () => {
        assert.deepEqual(nomes(filtrarPokemon(lista, { busca: "#025" })), ["pikachu", "ho-oh"]);
    });

    it("respeita os ids permitidos pelos filtros", () => {
        const resultado = filtrarPokemon(lista, { busca: "char", idsPermitidos: new Set([6]) });
        assert.deepEqual(nomes(resultado), ["charizard"]);
    });
});

describe("ordenarPokemon", () => {
    it("ordena por número crescente por padrão", () => {
        assert.deepEqual(ordenarPokemon(lista).map(({ id }) => id), [4, 6, 25, 122, 250]);
    });

    it("ordena por número decrescente", () => {
        assert.deepEqual(ordenarPokemon(lista, ORDENACOES.NUMERO_DECRESCENTE).map(({ id }) => id), [250, 122, 25, 6, 4]);
    });

    it("ordena por nome de A a Z e de Z a A", () => {
        assert.equal(ordenarPokemon(lista, ORDENACOES.NOME_A_Z)[0].nome, "charizard");
        assert.equal(ordenarPokemon(lista, ORDENACOES.NOME_Z_A)[0].nome, "pikachu");
    });

    it("não altera a lista original", () => {
        const copia = [...lista];
        ordenarPokemon(lista, ORDENACOES.NOME_Z_A);
        assert.deepEqual(lista, copia);
    });
});

describe("intersecao", () => {
    it("retorna nulo quando nenhum filtro está ativo", () => {
        assert.equal(intersecao(null, null), null);
    });

    it("retorna o próprio conjunto quando só um filtro está ativo", () => {
        assert.deepEqual(intersecao(new Set([1, 2]), null), new Set([1, 2]));
    });

    it("cruza os ids de vários filtros", () => {
        assert.deepEqual(intersecao(new Set([1, 2, 3]), new Set([2, 3, 4])), new Set([2, 3]));
    });
});

describe("paginasVisiveis", () => {
    it("mostra reticências só no fim quando está no começo", () => {
        assert.deepEqual(paginasVisiveis(1, 43), [1, 2, R, 43]);
    });

    it("mostra reticências dos dois lados no meio", () => {
        assert.deepEqual(paginasVisiveis(10, 43), [1, R, 9, 10, 11, R, 43]);
    });

    it("mostra reticências só no começo quando está no fim", () => {
        assert.deepEqual(paginasVisiveis(43, 43), [1, R, 42, 43]);
    });

    it("não usa reticências quando cabem todas as páginas", () => {
        assert.deepEqual(paginasVisiveis(2, 3), [1, 2, 3]);
        assert.deepEqual(paginasVisiveis(1, 1), [1]);
        assert.deepEqual(paginasVisiveis(1, 0), []);
    });
});
