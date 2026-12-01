import { obtenerTalleres } from "../../services/taller-service.js";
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

async function cargar() {
  const respuesta = await obtenerTalleres();
  talleres = Array.isArray(respuesta) ? respuesta : (respuesta?.content ?? []);
  renderizarTabla();
}

document.addEventListener("taller:guardado", () => {
  cargar();
});

activarFallbackFotos(tbody);
cargar();
