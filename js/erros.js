import { CONFIG } from "./config.js";

export const CodigoErro = Object.freeze({
    VAZIO: "VAZIO",
    INVALIDO: "INVALIDO",
    FORA_DO_INTERVALO: "FORA_DO_INTERVALO",
    NAO_ENCONTRADO: "NAO_ENCONTRADO",
    SEM_INTERNET: "SEM_INTERNET",
    TEMPO_ESGOTADO: "TEMPO_ESGOTADO",
    SERVIDOR: "SERVIDOR",
    DESCONHECIDO: "DESCONHECIDO",
});

export const MENSAGENS_ERRO = Object.freeze({
    [CodigoErro.VAZIO]: { titulo: "Digite o nome ou número de um Pokémon ☝️", dica: "Ex.: pikachu, bulbasaur ou 25." },
    [CodigoErro.INVALIDO]: { titulo: "Nome inválido 🤔", dica: "Use apenas letras, números e hífen (ex.: mr-mime)." },
    [CodigoErro.FORA_DO_INTERVALO]: { titulo: "Número fora do intervalo 🔢", dica: `Os números vão de 1 a ${CONFIG.MAX_ID}.` },
    [CodigoErro.NAO_ENCONTRADO]: { titulo: "Pokémon não encontrado ❌", dica: "Confira a grafia e tente de novo." },
    [CodigoErro.SEM_INTERNET]: { titulo: "Sem conexão com a internet 📡", dica: "Verifique sua rede e tente de novo." },
    [CodigoErro.TEMPO_ESGOTADO]: { titulo: "A busca demorou demais ⏱️", dica: "A PokeAPI não respondeu a tempo. Tente de novo." },
    [CodigoErro.SERVIDOR]: { titulo: "A PokeAPI está com problemas 🛠️", dica: "Tente novamente em alguns instantes." },
    [CodigoErro.DESCONHECIDO]: { titulo: "Algo deu errado 😕", dica: "Tente novamente." },
});

export class ErroPokedex extends Error {
    constructor(codigo, causa) {
        super(codigo, { cause: causa });
        this.name = "ErroPokedex";
        this.codigo = codigo;
    }
}

export const codigoDoErro = (erro) => (erro instanceof ErroPokedex ? erro.codigo : CodigoErro.DESCONHECIDO);

export const mensagemDoErro = (codigo) => MENSAGENS_ERRO[codigo] ?? MENSAGENS_ERRO[CodigoErro.DESCONHECIDO];
