export const $ = (id) => document.getElementById(id);

export function criar(tag, { classe, texto, atributos = {} } = {}) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto != null) elemento.textContent = texto;
    Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, valor));
    return elemento;
}
