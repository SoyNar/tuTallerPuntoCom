import { BASE_URL } from "./config.js";
import { cerrarSesion } from "../../services/auth-service.js"; 

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

const MENSAJES_POR_ESTADO = {
  400: "Datos inválidos",
  401: "Tu sesión expiró o no tienes acceso",
  403: "No tienes permiso para esta acción",
  404: "No se encontró lo que buscabas",
  500: "Error en el servidor",
};

function buildMessage(data, status) {
  if (data?.errores && Object.keys(data.errores).length) {
    return Object.entries(data.errores)
      .map(([campo, msg]) => `${campo}: ${msg}`)
      .join("\n");
  }
  if (typeof data === "string" && data.trim()) return data;
  if (typeof data?.message === "string" && data.message.trim()) return data.message;
  return MENSAJES_POR_ESTADO[status] ?? `Error ${status}`;
}

export async function request(
  path,
  { method = "GET", body, headers = {}, signal, sinRedireccion = false } = {},
) {
  const esFormData = body instanceof FormData;
  const token = localStorage.getItem("token");
  const habiaSesion = Boolean(token);
  const enLogin = window.location.pathname.endsWith("/login.html");

  const config = {
    method,
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined &&
        !esFormData && { "Content-Type": "application/json" }),
      ...headers,
    },
    signal,
  };

  if (body !== undefined) {
    config.body = esFormData ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, config);
  } catch {
    throw new ApiError("No se pudo conectar con el servidor", 0, null);
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !sinRedireccion && habiaSesion && !enLogin) {
      cerrarSesion();
      window.location.href = "/pages/login.html?motivo=expirada";
    }
    throw new ApiError(buildMessage(data, response.status), response.status, data);
  }

  return data;
}

export const get = (path, options) =>
  request(path, { ...options, method: "GET" });
export const post = (path, body, options) =>
  request(path, { ...options, method: "POST", body });
export const put = (path, body, options) =>
  request(path, { ...options, method: "PUT", body });
export const patch = (path, body, options) =>
  request(path, { ...options, method: "PATCH", body });
export const del = (path, options) =>
  request(path, { ...options, method: "DELETE" });