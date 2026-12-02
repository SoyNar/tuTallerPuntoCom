import {
  agendarCita,
  obtenerMisCitas,
  contarMisCitas,
  cancelarCitaApi,
  reprogramarCitaApi,
} from "../js/api/citas-api.js";
import { ApiError } from "../js/api/http.js";
import { estaAutenticado } from "./auth-service.js";

const EVENTO_CAMBIO = "citas:modificadas";

/** Avisa a quien escuche (la navbar) que las citas cambiaron. */
function notificarCambio(tipo, cita) {
  window.dispatchEvent(
    new CustomEvent(EVENTO_CAMBIO, { detail: { tipo, cita } })
  );
}

/**
 * Mensaje del backend si es un error de negocio (4xx), por ejemplo
 * "Solo se puede cancelar o reprogramar con más de 24 horas de anticipación".
 * Para errores de red, del servidor o de sesión (401, cuyo cuerpo trae el
 * texto por defecto de Spring) devuelve null (se usa el mensaje genérico).
 */
function motivoDeError(e) {
  return e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 401
    ? e.message
    : null;
}

/**
 * Convierte el AppointmentResponseDTO del backend al formato que usan
 * el modal y renderCitas.
 * @returns {Cita}
 */
function aCita(dto) {
  return {
    id: dto.id,
    taller_id: dto.garageId,
    taller_nombre: dto.garageName,
    servicio_id: dto.serviceId,
    servicio_nombre: dto.serviceName,
    vehiculo_id: dto.vehicleId,
    vehiculo_placa: dto.vehiclePlate,
    fecha: dto.date,
    hora: dto.hour?.slice(0, 5), // "08:00:00" -> "08:00", igual que el <select>
    estado: dto.status?.toLowerCase(),
  };
}

/**
 * Devuelve todas las citas del usuario (cualquier estado). Siempre un arreglo:
 * [] si no hay sesión o si el backend falla.
 */
export async function obtenerCitas() {
  if (!estaAutenticado()) return [];
  try {
    const pagina = await obtenerMisCitas();
    return (pagina?.content ?? []).map(aCita);
  } catch {
    return [];
  }
}

/** Citas ordenadas de la más antigua a la más reciente (fecha + hora). */
export async function citasOrdenadas() {
  const citas = await obtenerCitas();
  return [...citas].sort((a, b) =>
    `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
  );
}

/**
 * Crea una cita. `data` NO trae id, estado ni reprogramada.
 * @param {CitaRequest} data
 * @returns {Promise<Object|null>} la cita creada, o null si falló
 */
export async function guardarCita(data) {
  try {
    const nueva = await agendarCita(data);
    notificarCambio("creada", nueva);
    return nueva;
  } catch {
    return null;
  }
}

/**
 * Reprograma una cita: cambia SOLO fecha y hora.
 * @param {number|string} id
 * @param {{fecha: string, hora: string}} nuevo  hora en formato HH:mm
 * @returns {Promise<ResultadoCita>} { ok: true, cita } o { ok: false, motivo }
 *   (motivo es el mensaje del backend, o null si fue un error de red/servidor)
 */
export async function reprogramarCita(id, { fecha, hora } = {}) {
  if (!fecha || !hora) return { ok: false, motivo: null };

  try {
    const dto = await reprogramarCitaApi(id, { date: fecha, hour: `${hora}:00` });
    const cita = aCita(dto);
    notificarCambio("reprogramada", cita);
    return { ok: true, cita };
  } catch (e) {
    return { ok: false, motivo: motivoDeError(e) };
  }
}

/**
 * Cancela una cita: cambia el estado a "cancelada" (no la borra).
 * @returns {Promise<ResultadoCita>} { ok: true, cita } o { ok: false, motivo }
 *   (motivo es el mensaje del backend, o null si fue un error de red/servidor)
 */
export async function cancelarCita(id) {
  try {
    const dto = await cancelarCitaApi(id);
    const cita = aCita(dto);
    notificarCambio("cancelada", cita);
    return { ok: true, cita };
  } catch (e) {
    return { ok: false, motivo: motivoDeError(e) };
  }
}

/** Cantidad de citas activas (el contador de la navbar). */
export async function contarCitasActivas() {
  if (!estaAutenticado()) return 0;
  try {
    const { count } = await contarMisCitas();
    return count ?? 0;
  } catch {
    return 0;
  }
}
