import {
  obtenerTalleres,
  cambiarEstadoTaller,
  eliminarTaller,
} from "../../services/taller-service.js";
import { crearFiltros, filtrarLista, normalizar } from "../utils/filtros.js";
import { crearPaginador } from "../utils/paginator.js";
import { filaTallerHTML, activarFallbackFotos } from "../views/filasTaller.js";

const tbody = document.getElementById("filas-tabla");

let talleres = [];

function obtenerEstado(t) {
  return t.status ?? t.garageStatus ?? "";
}

function obtenerTipo(t) {
  return t.type ?? t.vehicleType ?? "";
}

const reglas = {
  texto: (t, v) =>
    normalizar(`${t.name ?? ""} ${t.address ?? ""} ${obtenerTipo(t)}`).includes(
      normalizar(v),
    ),
  estado: (t, v) => !v || obtenerEstado(t) === v,
};

const paginador = crearPaginador({
  porPagina: 5,
  contenedor: document.getElementById("paginacion"),
  alCambiar: renderizarTabla,
  flechas: false,
});

const filtros = crearFiltros({
  contenedor: document.getElementById("filtros-talleres"),
  modo: "vivo",
  alCambiar: () => {
    paginador.reiniciar();
    renderizarTabla();
  },
});

function renderizarTabla() {
  const lista = filtrarLista(talleres, filtros.valores(), reglas);
  const pagina = paginador.paginar(lista);

  tbody.innerHTML = pagina.length
    ? pagina.map(filaTallerHTML).join("")
    : `<tr><td colspan="6" class="text-center text-secondary py-5">No hay talleres para mostrar.</td></tr>`;
}

async function cargar({ forzar = false } = {}) {
  const respuesta = await obtenerTalleres({ forzar });
  talleres = Array.isArray(respuesta) ? respuesta : (respuesta?.content ?? []);
  renderizarTabla();
}

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-accion]");
  if (!btn) return;

  const { accion, id, estado, nombre } = btn.dataset;
  if (!id) return;

  if (accion === "eliminar") {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar el taller "${nombre || id}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) return;
  }

  btn.disabled = true;
  try {
    if (accion === "estado" && estado) {
      await cambiarEstadoTaller(id, estado);
    } else if (accion === "eliminar") {
      await eliminarTaller(id);
    }
  } catch (error) {
    console.error(
      `Error al ejecutar acción "${accion}" en taller ${id}:`,
      error,
    );
    alert(error?.message || "No se pudo completar la acción.");
    btn.disabled = false;
  }
});

document.addEventListener("taller:guardado", () => {
  cargar({ forzar: true });
});

activarFallbackFotos(tbody);
cargar();
