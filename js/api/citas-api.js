import { get, post, patch } from "./http.js";

const BASE_URL = "/appointments";
const BASE_CONTACT_URL = "/contact"

// /appointments/me está paginado (20 por defecto); se piden todas de una vez.
const TAMANO_MIS_CITAS = 20;

export async function agendarCita(data) {
 const response = await post(BASE_URL, data);
return response;

}

/** Citas del usuario autenticado. Devuelve el PageResponseDTO del backend. */
export async function obtenerMisCitas() {
  return get(`${BASE_URL}/me?size=${TAMANO_MIS_CITAS}`);
}

/** Cantidad de citas activas (PENDIENTE o CONFIRMADA). Devuelve { count }. */
export async function contarMisCitas() {
  return get(`${BASE_URL}/me/count`);
}

/** Cancela una cita. Devuelve el AppointmentResponseDTO actualizado. */
export async function cancelarCitaApi(id) {
  return patch(`${BASE_URL}/${id}/cancel`);
}

/**
 * Reprograma una cita. Devuelve el AppointmentResponseDTO actualizado.
 * @param {number|string} id
 * @param {{date: string, hour: string}} body  date YYYY-MM-DD, hour HH:mm:ss
 */
export async function reprogramarCitaApi(id, body) {
  return patch(`${BASE_URL}/${id}/reschedule`, body);
}

/**
 * Envía una solicitud de contacto al backend.
 * @param {ContactRequest} request - instancia del modelo con name, email, subject, phone y message
 */
export async function solicitudContacto(request) {
  const response = await post(BASE_CONTACT_URL, request);
  return response;
}
