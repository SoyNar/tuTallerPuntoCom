const MASCOTA_URL = new URL("../../assets/img/chispa-mascota-3.png", import.meta.url).href;
const CONTACTO_URL = new URL("../../pages/contact.html", import.meta.url).href;
const LOGIN_URL = new URL("../../pages/login.html", import.meta.url).href;

const SALUDO = "¡Hola! Soy Chispa. Puedo ayudarte con citas, cotizaciones y horarios.";
const FALLBACK = "Todavía no sé responder eso. Si necesitas ayuda directa, escríbenos desde contacto.";
const SUGERENCIAS_INICIALES = ["¿Cómo agendo?", "¿Cómo cotizo?", "¿Qué significa Cerrado?"];

// Cada respuesta se activa si la pregunta contiene alguna palabra clave.
// "seguimiento" son preguntas sugeridas que aparecen debajo de la respuesta.
const RESPUESTAS = [
  {
    palabras: ["agend", "cita", "reserv"],
    texto: "Para agendar, elige un taller abierto y pulsa «Agendar». Necesitas iniciar sesión y tener un vehículo registrado.",
    seguimiento: ["¿Qué pasa si el taller está cerrado?", "¿Puedo cambiar mi cita?"],
  },
  {
    palabras: ["cotiz", "precio", "costo"],
    texto: "Puedes pedir una cotización con el botón «Cotizar» de cada taller, o escribirnos desde la página de contacto.",
    accion: { etiqueta: "Ir a contacto", url: CONTACTO_URL },
    seguimiento: ["¿Cómo hablo con un taller?"],
  },
  {
    palabras: ["abiert", "cerrad", "horari"],
    texto: "Cada taller muestra si está abierto ahora. Si está cerrado, el botón Agendar se deshabilita hasta su horario de atención.",
  },
  {
    palabras: ["sesion", "login", "inici", "entr", "cuenta", "registr"],
    texto: "Inicia sesión para agendar citas. Si aún no tienes cuenta, puedes registrarte desde la pantalla de acceso.",
    accion: { etiqueta: "Iniciar sesión", url: LOGIN_URL },
  },
  {
    palabras: ["vehicul", "carro", "moto", "automovil"],
    texto: "En cada cita solo aparecen tus vehículos compatibles con el taller. Si falta alguno, revisa que esté registrado en tu perfil.",
  },

  {
  palabras: ["soporte", "humano", "persona", "alguien"],
  texto: "Claro. Escríbenos desde la página de contacto y te responderemos pronto.",
  accion: { etiqueta: "Ir a contacto", url: CONTACTO_URL },
},
];

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function responder(pregunta) {
  const tokens = normalizar(pregunta).split(/[^a-z0-9]+/).filter(Boolean);
  return (
    RESPUESTAS.find((r) =>
      r.palabras.some((p) => tokens.some((t) => t.startsWith(normalizar(p)))),
    ) ?? null
  );
}

export function iniciarMascotaChat() {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "tt-chat-toggle";
  boton.setAttribute("aria-label", "Abrir asistente Chispa");
  boton.innerHTML = `<img src="${MASCOTA_URL}" alt="">`;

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

  const mensajes = panel.querySelector(".tt-chat-mensajes");
  const sugerencias = panel.querySelector(".tt-chat-sugerencias");
  const form = panel.querySelector("form");
  const input = panel.querySelector("input");
  let saludado = false;

  const UMBRAL_AYUDA = 2;
let fallosSeguidos = 0;
let ultimaPregunta = "";
let ayudaOfrecida = false;

  // Reinicia y reproduce una animación corta sobre la mascota del botón
  function animarMascota(clase) {
    const img = boton.querySelector("img");
    img.classList.remove(clase);
    void img.offsetWidth; // fuerza el reinicio de la animación
    img.classList.add(clase);
    img.addEventListener("animationend", () => img.classList.remove(clase), { once: true });
  }

  function addMensaje(texto, autor = "bot", accion = null) {
    const burbuja = document.createElement("div");
    burbuja.className = `tt-burbuja tt-burbuja-${autor}`;
    burbuja.textContent = texto; // textContent evita inyectar HTML

    if (accion) {
      const enlace = document.createElement("a");
      enlace.href = accion.url;
      enlace.className = "tt-burbuja-accion";
      enlace.textContent = accion.etiqueta;
      burbuja.appendChild(enlace);
    }

    mensajes.appendChild(burbuja);
    mensajes.scrollTop = mensajes.scrollHeight;
    return burbuja;
  }

  // Burbuja con tres puntos animados mientras "escribe"
  function mostrarEscribiendo() {
    const burbuja = document.createElement("div");
    burbuja.className = "tt-burbuja tt-burbuja-bot tt-escribiendo";
    burbuja.innerHTML = "<span></span><span></span><span></span>";
    mensajes.appendChild(burbuja);
    mensajes.scrollTop = mensajes.scrollHeight;
    return burbuja;
  }

  // Chips de seguimiento debajo de la última respuesta
  function mostrarSeguimiento(opciones = []) {
    mensajes.querySelectorAll(".tt-chips-seguimiento").forEach((el) => el.remove());
    if (!opciones.length) return;

    const fila = document.createElement("div");
    fila.className = "tt-chips-seguimiento";
    opciones.forEach((texto) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "tt-chip";
      chip.textContent = texto;
      chip.addEventListener("click", () => enviar(texto));
      fila.appendChild(chip);
    });
    mensajes.appendChild(fila);
    mensajes.scrollTop = mensajes.scrollHeight;
  }
  function ofrecerAyuda() {
  ayudaOfrecida = true;
  animarMascota("tt-saluda");
  addMensaje(
    "Parece que no logro entender lo que necesitas. ¿Quieres que te ayude a comunicarte con el equipo?",
    "bot",
  );
  mostrarSeguimiento(["Quiero hablar con soporte"]);
}

  function enviar(pregunta) {
  addMensaje(pregunta, "usuario");
  const escribiendo = mostrarEscribiendo();
  const r = responder(pregunta);

  const repetida = normalizar(pregunta) === normalizar(ultimaPregunta);
  ultimaPregunta = pregunta;

  if (r) {
    fallosSeguidos = 0;
    ayudaOfrecida = false;
  } else {
    fallosSeguidos++;
  }

  const retraso = 700 + Math.min(r?.texto.length ?? FALLBACK.length, 200) * 8;

  setTimeout(() => {
    escribiendo.remove();
    addMensaje(r?.texto ?? FALLBACK, "bot", r?.accion);
    mostrarSeguimiento(r?.seguimiento);

    const necesitaAyuda = fallosSeguidos >= UMBRAL_AYUDA || (repetida && !r);
    if (necesitaAyuda && !ayudaOfrecida) ofrecerAyuda();
  }, retraso);
}

  SUGERENCIAS_INICIALES.forEach((texto) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tt-chip";
    chip.textContent = texto;
    chip.addEventListener("click", () => enviar(texto));
    sugerencias.appendChild(chip);
  });

  boton.addEventListener("click", () => {
    const abrir = panel.classList.contains("d-none");
    panel.classList.toggle("d-none", !abrir);

    if (abrir) {
      animarMascota("tt-saluda");
      if (!saludado) {
        addMensaje(SALUDO);
        saludado = true;
      }
    }
  });

  panel.querySelector(".btn-close").addEventListener("click", () => {
    panel.classList.add("d-none");
  });

  input.addEventListener("input", () => animarMascota("tt-saluda"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const pregunta = input.value.trim();
    if (!pregunta) return;
    input.value = "";
    enviar(pregunta);
  });

  document.body.append(boton, panel);
}