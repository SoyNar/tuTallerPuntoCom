import { renderizarTalleres } from "../utils/renderCardsGarages.js";
import { crearFiltros, normalizar } from "../utils/filtros.js";
import { getPaginaTalleres } from "../../js/api/taller.api.js";
import { mostrarCargando, ocultarCargando } from "../utils/loader.js";
import { crearPaginador } from "../utils/paginator.js";
import { estaAutenticado } from "../../services/auth-service.js";
import { obtenerMisVehiculos } from "../../services/profile-user-service.js";

const contenedorTalleres = document.getElementById("contenedor-talleres");

const POR_PAGINA = 6;
let paginaActual = 0;
let filtroTexto = "";
let visiblesActuales = [];
let tiposUsuario = new Set(); // vacío = sin filtro

async function resolverTiposUsuario() {
  if (!estaAutenticado()) return;
  try {
    const vehiculos = await obtenerMisVehiculos();
    tiposUsuario = new Set(
      (Array.isArray(vehiculos) ? vehiculos : [])
        .map((v) => v.typeVehicle)
        .filter(Boolean),
    );
  } catch (error) {
    console.error("No se pudieron cargar los vehículos:", error);
  }
}

function atiendeAlUsuario(taller) {
  if (tiposUsuario.size === 0) return true;
  return taller.typeVehicle === "AMBOS" || tiposUsuario.has(taller.typeVehicle);
}

const paginator = crearPaginador({
  porPagina: POR_PAGINA,
  contenedor: document.getElementById("paginacion"),
  info: document.getElementById("infoPaginacion"),
  alCambiar: () => {
    paginaActual = paginator.paginaActual();
    cargarPagina();
    contenedorTalleres?.scrollIntoView({ behavior: "smooth", block: "start" });
  },
});

async function cargarPagina() {
  mostrarCargando("Cargando Talleres...");
  try {
    const textoLimpio = filtroTexto.trim();
    const data = await getPaginaTalleres({
      page: paginaActual,
      size: POR_PAGINA,
      status: "ACTIVO",
      ...(textoLimpio ? { q: textoLimpio } : {}),
    });

    const items = Array.isArray(data) ? data : (data?.content ?? []);

    // Filtra por tipo de vehículo del usuario y, si el backend no filtra por texto, por texto
    visiblesActuales = items.filter(
      (t) =>
        atiendeAlUsuario(t) &&
        (!textoLimpio ||
          normalizar(
            `${t.name ?? ""} ${t.address ?? ""} ${t.city ?? ""} ${t.typeVehicle ?? ""}`,
          ).includes(normalizar(textoLimpio))),
    );

    renderizarTalleres(visiblesActuales);

    const totalPaginas = data?.totalPages ?? data?.totalPage ?? 1;
    const totalElementos = data?.totalElements ?? visiblesActuales.length;
    const paginaServidor = data?.page ?? data?.number ?? paginaActual;

    paginator.actualizar({
      pagina: paginaServidor,
      totalPaginas,
      totalElementos,
    });
  } catch (error) {
    console.error("Error al obtener los talleres:", error);
    visiblesActuales = [];
    renderizarTalleres([]);
  } finally {
    ocultarCargando();
  }
}

const filtros = crearFiltros({
  contenedor: document.getElementById("filtros-talleres"),
  modo: "vivo",
  alCambiar: () => {
    filtroTexto = filtros.valores().texto ?? "";
    paginaActual = 0;
    cargarPagina();
  },
});

contenedorTalleres?.addEventListener("click", (e) => {
  const btnAgendar = e.target.closest(".btn-agendar");
  if (!btnAgendar) return;

  const taller = visiblesActuales.find(
    (t) => String(t.id) === btnAgendar.dataset.tallerId,
  );
  if (taller) document.querySelector("agendar-cita-modal")?.abrir(taller);
});

document.addEventListener("DOMContentLoaded", async () => {
  await resolverTiposUsuario();
  await cargarPagina();
});
