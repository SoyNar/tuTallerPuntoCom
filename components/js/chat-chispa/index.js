  import { SALUDO, SUGERENCIAS_INICIALES,SUGERENCIAS_POR_PAGINA } from "./config.js";
  import { responderConAI } from "../../../js/api/ai.js";
  import { estaAutenticado } from "../../../services/auth-service.js";
  import {
    crearBoton,mostrarAvisoChispa, crearPanel, animarMascota, addMensaje,
    mostrarEscribiendo, mostrarSeguimiento, crearChip,
  } from "./ui.js";
  let fallos = 0;

  export function iniciarMascotaChat() {
    const boton = crearBoton();
    const panel = crearPanel();
    const mensajes = panel.querySelector(".tt-chat-mensajes");
    const sugerencias = panel.querySelector(".tt-chat-sugerencias");
    const form = panel.querySelector("form");
    const input = panel.querySelector("input");
    let saludado = false;


async function enviar(pregunta) {
  addMensaje(mensajes, pregunta, "usuario");
  const escribiendo = mostrarEscribiendo(mensajes);
  try {
    const texto = await responderConAI(pregunta);
    fallos = 0;
    addMensaje(mensajes, texto);
  } catch (err) {
    fallos++;
    addMensaje(mensajes, err.message);
    if (fallos >= 2) {
      mostrarSeguimiento(mensajes, ["Quiero hablar con soporte"], enviar);
    }
  } finally {
    escribiendo.remove();
  }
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

    const autenticado = estaAutenticado();
    const clave = autenticado ? "chispa-saludo-auth" : "chispa-saludo-anon";
    const nombre = location.pathname.split("/").pop().replace(".html", "");
    const sugerenciaPagina = SUGERENCIAS_POR_PAGINA[nombre];

    if (sugerenciaPagina) {
      setTimeout(() => {
        mostrarAvisoChispa(boton, sugerenciaPagina.texto);
      }, 2500);
    } else if (!sessionStorage.getItem(clave)) {
      setTimeout(() => {
        const texto = autenticado
          ? "¡Hola de nuevo! ¿Quieres revisar tus citas?"
          : "¡Hola! Soy Chispa. Si tienes dudas, pregúntame 😊";
        mostrarAvisoChispa(boton, texto);
        sessionStorage.setItem(clave, "1");
      }, 1500);
    }
  
  }