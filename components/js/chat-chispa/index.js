import { SALUDO, FALLBACK, SUGERENCIAS_INICIALES } from "./config.js";
import { responder } from "./respuestas.js";
import { crearControlAyuda } from "./ayuda.js";
import {
  crearBoton, crearPanel, animarMascota, addMensaje,
  mostrarEscribiendo, mostrarSeguimiento, crearChip,
} from "./ui.js";

export function iniciarMascotaChat() {
  const boton = crearBoton();
  const panel = crearPanel();
  const mensajes = panel.querySelector(".tt-chat-mensajes");
  const sugerencias = panel.querySelector(".tt-chat-sugerencias");
  const form = panel.querySelector("form");
  const input = panel.querySelector("input");
  const ayuda = crearControlAyuda();
  let saludado = false;

  function ofrecerAyuda() {
    ayuda.marcarAyudaOfrecida();
    animarMascota(boton, "tt-saluda");
    addMensaje(
      mensajes,
      "Parece que no logro entender lo que necesitas. ¿Quieres que te ayude a comunicarte con el equipo?",
    );
    mostrarSeguimiento(mensajes, ["Quiero hablar con soporte"], enviar);
  }

  function enviar(pregunta) {
    addMensaje(mensajes, pregunta, "usuario");
    const escribiendo = mostrarEscribiendo(mensajes);
    const r = responder(pregunta);
    const { repetida } = ayuda.registrar(pregunta, Boolean(r));
    const retraso = 700 + Math.min(r?.texto.length ?? FALLBACK.length, 200) * 8;

    setTimeout(() => {
      escribiendo.remove();
      addMensaje(mensajes, r?.texto ?? FALLBACK, "bot", r?.accion);
      mostrarSeguimiento(mensajes, r?.seguimiento, enviar);

      if (ayuda.debeOfrecerAyuda(Boolean(r), repetida)) ofrecerAyuda();
    }, retraso);
  }

  SUGERENCIAS_INICIALES.forEach((texto) => {
    sugerencias.appendChild(crearChip(texto, enviar));
  });

  boton.addEventListener("click", () => {
    const abrir = panel.classList.contains("d-none");
    panel.classList.toggle("d-none", !abrir);
    if (abrir) {
      animarMascota(boton, "tt-saluda");
      if (!saludado) {
        addMensaje(mensajes, SALUDO);
        saludado = true;
      }
    }
  });

  panel.querySelector(".btn-close").addEventListener("click", () => {
    panel.classList.add("d-none");
  });

  input.addEventListener("input", () => animarMascota(boton, "tt-saluda"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const pregunta = input.value.trim();
    if (!pregunta) return;
    input.value = "";
    enviar(pregunta);
  });

  document.body.append(boton, panel);
}