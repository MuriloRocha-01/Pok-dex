import { CHAVES_ARMAZENAMENTO } from "./config.js";

function ler(chave, valorPadrao) {
    try {
        const salvo = localStorage.getItem(chave);
        return salvo === null ? valorPadrao : JSON.parse(salvo);
    } catch {
        return valorPadrao;
    }
}

function gravar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch {
        return false;
    }
}

export const favoritos = {
    lista: [],

    carregar() {
        const salvos = ler(CHAVES_ARMAZENAMENTO.FAVORITOS, []);
        this.lista = Array.isArray(salvos) ? salvos.filter((item) => Number.isInteger(item?.id)) : [];
    },

    contem(id) {
        return this.lista.some((item) => item.id === id);
    },

    alternar(id, nome) {
        this.lista = this.contem(id)
            ? this.lista.filter((item) => item.id !== id)
            : [...this.lista, { id, nome }];
        gravar(CHAVES_ARMAZENAMENTO.FAVORITOS, this.lista);
    },
};

export const preferencias = {
    get imagemAnimada() {
        return ler(CHAVES_ARMAZENAMENTO.IMAGEM_ANIMADA, true) !== false;
    },

    set imagemAnimada(valor) {
        gravar(CHAVES_ARMAZENAMENTO.IMAGEM_ANIMADA, Boolean(valor));
    },
};

export const cacheTraducoes = {
    obter(texto) {
        return ler(CHAVES_ARMAZENAMENTO.TRADUCOES, {})[texto];
    },

    guardar(texto, traducao) {
        const traducoes = ler(CHAVES_ARMAZENAMENTO.TRADUCOES, {});
        gravar(CHAVES_ARMAZENAMENTO.TRADUCOES, { ...traducoes, [texto]: traducao });
    },
};

export const equipeSalva = {
    obter() {
        const salva = ler(CHAVES_ARMAZENAMENTO.EQUIPE, []);
        return Array.isArray(salva) ? salva.filter(Number.isInteger) : [];
    },

    guardar(ids) {
        gravar(CHAVES_ARMAZENAMENTO.EQUIPE, ids);
    },
};

export const insignias = {
    obter() {
        const salvas = ler(CHAVES_ARMAZENAMENTO.INSIGNIAS, []);
        return new Set(Array.isArray(salvas) ? salvas : []);
    },

    conquistar(idDaArena) {
        gravar(CHAVES_ARMAZENAMENTO.INSIGNIAS, [...new Set([...this.obter(), idDaArena])]);
    },
};
