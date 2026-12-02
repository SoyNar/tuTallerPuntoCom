export const MASCOTA_URL = new URL("../../../assets/img/chispa-mascota-3.png", import.meta.url).href;
export const CONTACTO_URL = new URL("../../../pages/contact.html", import.meta.url).href;
export const LOGIN_URL = new URL("../../../pages/login.html", import.meta.url).href;

export const SALUDO = "¡Hola! Soy Chispa. Puedo ayudarte con citas, cotizaciones y horarios.";

export const SUGERENCIAS_INICIALES = ["¿Cómo agendo?", "¿Cómo cotizo?", "¿Qué significa Cerrado?"];

export const SUGERENCIAS_POR_PAGINA = {
  "/pages/catalog.html": {
    texto: "Aquí puedes ver talleres, sus servicios y su ubicación. ¿Quieres que te explique cómo cotizar o agendar?",
    chips: ["¿Cómo cotizo?", "¿Cómo agendo?", "¿Qué significa Cerrado?"],
  },
  "/pages/contact.html": {
    texto: "Si tienes una duda que no puedo resolver, escríbenos desde este formulario. También puedo ayudarte con citas o cotizaciones.",
    chips: ["¿Cómo cotizo?", "¿Cómo agendo?"],
  },
  "/pages/login.html": {
    texto: "¿Tienes problemas para iniciar sesión?",
    chips: ["¿Cómo inicio sesión?", "¿Cómo me registro?"],
  },
};