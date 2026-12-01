import { obtenerTalleres } from "../../services/taller-service.js";
import { renderizarTalleres } from "../../js/utils/renderCardsGarages.js";
import { getPaginaTalleres } from "../../js/api/taller.api.js";

async function iniciar() {
  try {
    const data = await getPaginaTalleres({ page: 0, size: 3 });
    const talleres = Array.isArray(data) ? data : (data?.content ?? []);
    renderizarTalleres(talleres);
  } catch (err) {
    console.error("No se pudieron cargar los talleres:", err.status, err.message);
  }
}

iniciar();