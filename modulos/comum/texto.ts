/** Sem acentos nem maiúsculas, para comparar o que a pessoa digita. */
export const simplificar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
