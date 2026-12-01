import { get, post, put, patch, del } from "./http.js";

const BASE = "/workshops";
const BASE_ADMIN = "/admin/workshops";
const BASE_IMAGENES = "/images";

/** Página pública de talleres desde el servidor. */
export function getPaginaTalleres({
  page = 0,
  size = 6,
  status,
  q,
  city,
  serviceId,
  vehicleType,
} = {}) {
  const params = new URLSearchParams({ page, size });
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (city) params.set("city", city);
  if (serviceId) params.set("serviceId", serviceId);
  if (vehicleType) params.set("vehicleType", vehicleType);
  return get(`${BASE}?${params}`);
}

/** Página de talleres para el panel administrativo. */
export function getPaginaTalleresAdmin({ page = 0, size = 6, status, q } = {}) {
  const params = new URLSearchParams({ page, size });
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  return get(`${BASE_ADMIN}?${params}`);
}

/** Conteos de talleres por estado para el panel administrativo. */
export function getConteosEstadoTalleres() {
  return get(`${BASE_ADMIN}/status-counts`);
}

/** Taller por id desde el servidor (sin caché). */
export function getTallerPorId(id) {
  return get(`${BASE}/${id}`);
}

/**
 * Crea un taller (subiendo primero la imagen si se proporciona) y limpia la imagen si falla la creación.
 * @param {object} data
 * @param {File|null} archivoFoto
 * @returns {Promise<any>}
 */
export async function createTaller(data, archivoFoto = null) {
  let imagen = null;

  if (archivoFoto) {
    const formData = new FormData();
    formData.append("file", archivoFoto);
    imagen = await post(BASE_IMAGENES, formData);
  }

  try {
    return await post(BASE, { ...data, photoUrl: imagen?.url ?? null });
  } catch (error) {
    if (imagen?.publicId) {
      await del(
        `${BASE_IMAGENES}?publicId=${encodeURIComponent(imagen.publicId)}`,
      ).catch(() => {});
    }
    throw error;
  }
}

export function putActualizarTaller(id, datos) {
  return put(`${BASE}/${id}`, datos);
}

export function patchEstadoTaller(id, garageStatus) {
  return patch(`${BASE}/${id}/status`, { garageStatus });
}

export function deleteTaller(id) {
  return del(`${BASE}/${id}`);
}
