import {
  obtenerTalleres,
  cambiarEstadoTaller,
  eliminarTaller,
} from "../../services/taller-service.js";
import { crearFiltros, filtrarLista, normalizar } from "../utils/filtros.js";
import { crearPaginador } from "../utils/paginator.js";
import { filaTallerHTML, activarFallbackFotos } from "../views/filasTaller.js";
import { showToast } from "../utils/toast-modal.js";
import { confirmar } from "../../components/js/confirm-modal.js";

const tbody = document.getElementById("filas-tabla");
const elActivos = document.getElementById("contador-activos");
const elPendientes = document.getElementById("contador-pendientes");
const elSuspendidos = document.getElementById("contador-suspendidos");

let talleres = [];

function obtenerEstado(t) {
  return String(t.status ?? t.garageStatus ?? "")
    .trim()
    .toUpperCase();
}

function obtenerTipo(t) {
  return t.type ?? t.vehicleType ?? "";
}

function actualizarContadores(lista) {
  const activos = lista.filter((t) => obtenerEstado(t) === "ACTIVO").length;
  const pendientes = lista.filter(
    (t) => obtenerEstado(t) === "PENDIENTE",
  ).length;
  const suspendidos = lista.filter(
    (t) => obtenerEstado(t) === "SUSPENDIDO",
  ).length;

  if (elActivos) elActivos.textContent = String(activos);
  if (elPendientes) elPendientes.textContent = String(pendientes);
  if (elSuspendidos) elSuspendidos.textContent = String(suspendidos);
}

const reglas = {
  texto: (t, v) =>
    normalizar(`${t.name ?? ""} ${t.address ?? ""} ${obtenerTipo(t)}`).includes(
      normalizar(v),
    ),
  estado: (t, v) => !v || obtenerEstado(t) === String(v).trim().toUpperCase(),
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
  actualizarContadores(talleres);
  renderizarTabla();
}

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-accion]");
  if (!btn) return;

  const { accion, id, estado, nombre } = btn.dataset;
  if (!id) return;

  if (accion === "eliminar") {
    const taller = talleres.find((t) => String(t.id) === String(id));
    const confirmado = await confirmar({
      titulo: "Eliminar taller",
      mensaje: "¿Seguro que deseas suspender este taller?",
      detalles: [
        { etiqueta: "Taller", valor: nombre || taller?.name || `#${id}` },
        ...(taller?.address
          ? [{ etiqueta: "Ubicación", valor: taller.address }]
          : []),
      ],
      textoAceptar: "Suspender",
      textoCancelar: "Cancelar",
      variante: "danger",
    });
    if (!confirmado) return;
  }

  btn.disabled = true;
  try {
    if (accion === "estado" && estado) {
      await cambiarEstadoTaller(id, estado);
      showToast(
        `El taller "${nombre || `#${id}`}" fue activado correctamente.`,
        "success",
        "Estado actualizado",
      );
    } else if (accion === "eliminar") {
      await eliminarTaller(id);
      showToast(
        `El taller "${nombre || `#${id}`}" fue suspendido correctamente.`,
        "success",
        "Taller suspendido",
      );
    }
  } catch (error) {
    console.error(
      `Error al ejecutar acción "${accion}" en taller ${id}:`,
      error,
    );
    showToast(
      error?.message || "No se pudo completar la acción.",
      "error",
      "Error de operación",
    );
    btn.disabled = false;
  }
});

document.addEventListener("taller:guardado", () => {
  cargar({ forzar: true });
});

activarFallbackFotos(tbody);
cargar();
