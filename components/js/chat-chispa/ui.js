import { MASCOTA_URL } from "./config.js";

export function crearBoton() {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "tt-chat-toggle";
  boton.setAttribute("aria-label", "Abrir asistente Chispa");
  boton.innerHTML = `<img src="${MASCOTA_URL}" alt="">`;
  return boton;
}

export function crearPanel() {
  const panel = document.createElement("section");
  panel.className = "tt-chat-panel d-none";
  panel.setAttribute("aria-label", "Asistente Chispa");
  panel.innerHTML = `
    <header class="tt-chat-header">
      <img src="${MASCOTA_URL}" alt="" width="36" height="36">
      <strong>Chispa</strong>
      <button type="button" class="btn-close btn-close-white ms-auto" aria-label="Cerrar"></button>
    </header>
    <div class="tt-chat-mensajes" aria-live="polite"></div>
    <div class="tt-chat-sugerencias"></div>
    <form class="tt-chat-form">
      <input type="text" class="form-control" placeholder="Escribe tu pregunta" maxlength="200">
      <button type="submit" class="btn btn-tt-accent">Enviar</button>
    </form>
  `;
  return panel;
}

export function animarMascota(boton, clase) {
  const img = boton.querySelector("img");
  img.classList.remove(clase);
  void img.offsetWidth;
  img.classList.add(clase);
  img.addEventListener("animationend", () => img.classList.remove(clase), { once: true });
}

export function addMensaje(contenedor, texto, autor = "bot", accion = null) {
  const burbuja = document.createElement("div");
  burbuja.className = `tt-burbuja tt-burbuja-${autor}`;
  burbuja.textContent = texto;

  if (accion) {
    const enlace = document.createElement("a");
    enlace.href = accion.url;
    enlace.className = "tt-burbuja-accion";
    enlace.textContent = accion.etiqueta;
    burbuja.appendChild(enlace);
  }

  contenedor.appendChild(burbuja);
  contenedor.scrollTop = contenedor.scrollHeight;
  return burbuja;
}

export function mostrarEscribiendo(contenedor) {
  const burbuja = document.createElement("div");
  burbuja.className = "tt-burbuja tt-burbuja-bot tt-escribiendo";
  burbuja.innerHTML = "<span></span><span></span><span></span>";
  contenedor.appendChild(burbuja);
  contenedor.scrollTop = contenedor.scrollHeight;
  return burbuja;
}

export function mostrarSeguimiento(contenedor, opciones, alElegir) {
  contenedor.querySelectorAll(".tt-chips-seguimiento").forEach((el) => el.remove());
  if (!opciones?.length) return;

  const fila = document.createElement("div");
  fila.className = "tt-chips-seguimiento";
  opciones.forEach((texto) => fila.appendChild(crearChip(texto, alElegir)));
  contenedor.appendChild(fila);
  contenedor.scrollTop = contenedor.scrollHeight;
}

export function crearChip(texto, alElegir) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "tt-chip";
  chip.textContent = texto;
  chip.addEventListener("click", () => alElegir(texto));
  return chip;
}

export function mostrarAvisoChispa(boton, texto = "¡Hola! Soy Chispa. Si tienes dudas, pregúntame 😊") {
  const aviso = document.createElement("div");
  aviso.className = "tt-chispa-aviso";
  aviso.textContent = texto;
  boton.after(aviso);

  // se oculta solo a los 8 segundos o al hacer clic
  const cerrar = () => aviso.remove();
  aviso.addEventListener("click", cerrar);
  setTimeout(cerrar, 8000);
}