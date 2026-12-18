import { CONFIG } from "./config.js";
import { cacheTraducoes } from "./armazenamento.js";

export async function traduzirParaPortugues(texto) {
    if (!texto) return "";

    const emCache = cacheTraducoes.obter(texto);
    if (emCache) return emCache;

    const parametros = new URLSearchParams({ q: texto, langpair: "en|pt-BR" });
    const resposta = await fetch(`${CONFIG.TRADUCAO_URL}?${parametros}`, {
        signal: AbortSignal.timeout(CONFIG.TEMPO_LIMITE_MS),
    });
    if (!resposta.ok) throw new Error(`Tradução falhou com status ${resposta.status}`);

    const dados = await resposta.json();
    const traducao = dados.responseData?.translatedText;
    if (dados.responseStatus !== 200 || dados.quotaFinished || !traducao) {
        throw new Error("Serviço de tradução indisponível");
    }

    cacheTraducoes.guardar(texto, traducao);
    return traducao;
}
