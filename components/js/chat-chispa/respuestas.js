import { RESPUESTAS } from "./config.js";

export function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function responder(pregunta) {
  const tokens = normalizar(pregunta).split(/[^a-z0-9]+/).filter(Boolean);
  return (
    RESPUESTAS.find((r) =>
      r.palabras.some((p) => tokens.some((t) => t.startsWith(normalizar(p)))),
    ) ?? null
  );
}