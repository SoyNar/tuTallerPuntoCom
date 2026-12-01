import { UMBRAL_AYUDA } from "./config.js";

export function crearControlAyuda() {
  let fallosSeguidos = 0;
  let ultimaPregunta = "";
  let ayudaOfrecida = false;

  return {
    registrar(pregunta, encontrada) {
      const repetida = pregunta === ultimaPregunta;
      ultimaPregunta = pregunta;
      if (encontrada) {
        fallosSeguidos = 0;
        ayudaOfrecida = false;
      } else {
        fallosSeguidos++;
      }
      return { repetida };
    },
    debeOfrecerAyuda(encontrada, repetida) {
      const necesita = fallosSeguidos >= UMBRAL_AYUDA || (repetida && !encontrada);
      return necesita && !ayudaOfrecida;
    },
    marcarAyudaOfrecida() {
      ayudaOfrecida = true;
    },
  };
}