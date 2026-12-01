import { post } from "./http.js";

const AUTH_ENDPOINT = "/auth";

export function registerUser(data) {
    return post(`${AUTH_ENDPOINT}/register`, data);
}

export function loginBackend(data) {
    return post(`${AUTH_ENDPOINT}/login`, data);
}


let cerrando = false;

export function cerrarSesion(motivo = "") {
  if (cerrando) return;
  cerrando = true;
  localStorage.removeItem("token");
  localStorage.removeItem("rol");
  window.dispatchEvent(new Event("sesion:cambio"));
  const destino = motivo
    ? `/pages/login.html?motivo=${encodeURIComponent(motivo)}`
    : "/pages/login.html";
  window.location.href = destino;
}