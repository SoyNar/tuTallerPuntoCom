export const MASCOTA_URL = new URL("../../../assets/img/chispa-mascota-3.png", import.meta.url).href;
export const CONTACTO_URL = new URL("../../../pages/contact.html", import.meta.url).href;
export const LOGIN_URL = new URL("../../../pages/login.html", import.meta.url).href;

export const SALUDO = "¡Hola! Soy Chispa. Puedo ayudarte con citas, cotizaciones y horarios.";
export const FALLBACK = "Todavía no sé responder eso. Si necesitas ayuda directa, escríbenos desde contacto.";
export const SUGERENCIAS_INICIALES = ["¿Cómo agendo?", "¿Cómo cotizo?", "¿Qué significa Cerrado?"];
export const UMBRAL_AYUDA = 2;

export const RESPUESTAS = [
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