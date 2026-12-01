import { renderizarTalleres } from "../utils/renderCardsGarages.js";
import { crearFiltros, llenarSelect, normalizar } from "../utils/filtros.js";
import { getPaginaTalleres } from "../../js/api/taller.api.js";
import { get } from "../../js/api/http.js";
import { mostrarCargando, ocultarCargando } from "../utils/loader.js";
import { crearPaginador } from "../utils/paginator.js";
import { estaAutenticado } from "../../services/auth-service.js";
import { obtenerMisVehiculos } from "../../services/profile-user-service.js";

const contenedorTalleres = document.getElementById("contenedor-talleres");
const servicioSelect = document.getElementById("servicioSelect");
const ciudadSelect = document.getElementById("ciudadSelect");
const vehiculoSelect = document.getElementById("vehiculoSelect");

const POR_PAGINA = 6;
let paginaActual = 0;
let visiblesActuales = [];
let tiposUsuario = new Set();

const CIUDADES_VALLE_ABURRA = [
  "Medellín",
  "Bello",
  "Itagüí",
  "Envigado",
  "Sabaneta",
  "La Estrella",
  "Caldas",
  "Copacabana",
  "Girardota",
  "Barbosa",
];

const OPCIONES_VEHICULO = [
  { valor: "CARRO", texto: "Carro" },
  { valor: "MOTO", texto: "Moto" },
  { valor: "AMBOS", texto: "Carro y Moto" },
];

async function inicializarOpcionesFiltros() {
  if (ciudadSelect) {
    llenarSelect(ciudadSelect, CIUDADES_VALLE_ABURRA, "Todas las ciudades");
  }

  if (vehiculoSelect) {
    llenarSelect(vehiculoSelect, OPCIONES_VEHICULO, "Todos los vehículos");
  }

  if (servicioSelect) {
    try {
      const resp = await get("/api/services");
      const servicios = Array.isArray(resp) ? resp : (resp?.content ?? []);
      const opcionesServicios = servicios
        .filter((s) => s && (s.active === undefined || s.active === true))
        .map((s) => ({
          valor: String(s.id),
          texto: s.name ?? s.nombre ?? `Servicio #${s.id}`,
        }));
      llenarSelect(servicioSelect, opcionesServicios, "Todos los servicios");
    } catch (error) {
      console.error("No se pudieron cargar los servicios:", error);
      llenarSelect(servicioSelect, [], "Todos los servicios");
    }
  }
}

async function resolverTiposUsuario() {
  if (!estaAutenticado()) return;
  try {
    const vehiculos = await obtenerMisVehiculos();
    tiposUsuario = new Set(
      (Array.isArray(vehiculos) ? vehiculos : [])
        .map((v) => v.typeVehicle ?? v.vehicleType)
        .filter(Boolean),
    );
    // Si el cliente tiene un único tipo de vehículo, lo preseleccionamos en el filtro
    if (tiposUsuario.size === 1 && vehiculoSelect && !vehiculoSelect.value) {
      const [unicoTipo] = [...tiposUsuario];
      if ([...vehiculoSelect.options].some((o) => o.value === unicoTipo)) {
        vehiculoSelect.value = unicoTipo;
      }
    }
  } catch (error) {
    console.error("No se pudieron cargar los vehículos:", error);
  }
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

const filtros = crearFiltros({
  contenedor: document.getElementById("filtros-talleres"),
  modo: "vivo",
  alCambiar: () => {
    paginaActual = 0;
    cargarPagina();
  },
});

async function cargarPagina() {
  mostrarCargando("Cargando Talleres...");
  try {
    const {
      texto = "",
      servicio = "",
      ciudad = "",
      vehiculo = "",
    } = filtros.valores();
    const textoLimpio = texto.trim();

    const data = await getPaginaTalleres({
      page: paginaActual,
      size: POR_PAGINA,
      ...(textoLimpio ? { q: textoLimpio } : {}),
      ...(servicio ? { serviceId: servicio } : {}),
      ...(ciudad ? { city: ciudad } : {}),
      ...(vehiculo ? { vehicleType: vehiculo } : {}),
    });

    const items = Array.isArray(data) ? data : (data?.content ?? []);

    // Respaldo local ligero por si algún parámetro no filtra en backend
    visiblesActuales = items.filter((t) => {
      const coincideTexto =
        !textoLimpio ||
        normalizar(
          `${t.name ?? ""} ${t.address ?? ""} ${t.city ?? ""}`,
        ).includes(normalizar(textoLimpio));
      const coincideCiudad =
        !ciudad ||
        normalizar(t.city ?? t.address ?? "").includes(normalizar(ciudad));
      const tipoTaller = t.typeVehicle ?? t.vehicleType ?? "";
      const coincideVehiculo =
        !vehiculo ||
        !tipoTaller ||
        tipoTaller === "AMBOS" ||
        tipoTaller === vehiculo;
      const coincideServicio =
        !servicio ||
        !Array.isArray(t.services) ||
        t.services.some((s) => String(s.id ?? s) === String(servicio));

      return (
        coincideTexto && coincideCiudad && coincideVehiculo && coincideServicio
      );
    });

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

contenedorTalleres?.addEventListener("click", (e) => {
  const btnAgendar = e.target.closest(".btn-agendar");
  if (!btnAgendar) return;

  const taller = visiblesActuales.find(
    (t) => String(t.id) === btnAgendar.dataset.tallerId,
  );
  if (taller) document.querySelector("agendar-cita-modal")?.abrir(taller);
});

document.addEventListener("DOMContentLoaded", async () => {
  await inicializarOpcionesFiltros();
  await resolverTiposUsuario();
  await cargarPagina();
});
