import { renderizarTalleres } from "../utils/renderCardsGarages.js";
import { mostrarCargando, ocultarCargando } from "../utils/loader.js";
import { activarBotonesAgendar } from "../utils/agenDesdeTarjetas.js";
import { EVENTO_SESION } from "../../services/auth-service.js";
import { activarVisibilidadSesion } from "../utils/session-ui.js";
import { getPaginaTalleres } from "../../js/api/taller.api.js"; // ajusta la ruta real

const contenedorTalleres = document.getElementById("contenedor-talleres");
let talleres = [];

async function cargarTalleres() {
  mostrarCargando("Cargando talleres...");
  try {
    const data = await getPaginaTalleres({ page: 0, size: 3 });
    talleres = Array.isArray(data) ? data : (data?.content ?? []);
    // console.log("Talleres obtenidos:", talleres);
    renderizarTalleres(talleres);
  } catch (error) {
    console.error("Error al obtener los talleres:", error.status, error.message);
    contenedorTalleres.innerHTML = "<p>No pudimos cargar los talleres. Intenta de nuevo.</p>";
  } finally {
    ocultarCargando();
  }
}

activarBotonesAgendar(contenedorTalleres, () => talleres);

document.addEventListener("DOMContentLoaded", () => {
  activarVisibilidadSesion();
  cargarTalleres();
});

window.addEventListener(EVENTO_SESION, activarVisibilidadSesion);