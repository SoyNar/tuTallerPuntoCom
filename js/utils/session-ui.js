import { estaAutenticado, obtenerUsuario, EVENTO_SESION } from "../../services/auth-service.js";

/**
 * Muestra u oculta elementos según la sesión.
 * data-requiere-sesion: visible solo con sesión
 * data-solo-anonimo: visible solo sin sesión
 */
export function aplicarVisibilidadSesion(raiz = document) {
  const logueado = estaAutenticado();
  const rolActual = obtenerUsuario()?.rol ?? null;

  raiz.querySelectorAll("[data-requiere-sesion]")
    .forEach((el) => el.classList.toggle("d-none", !logueado));

  raiz.querySelectorAll("[data-solo-anonimo]")
    .forEach((el) => el.classList.toggle("d-none", logueado));

    raiz.querySelectorAll("[data-rol]")
    .forEach((el) => el.classList.toggle("d-none", el.dataset.rol !== rolActual));
}

/** Mantiene la visibilidad sincronizada cuando cambia la sesión. */
export function activarVisibilidadSesion(raiz = document) {
  const actualizar = () => aplicarVisibilidadSesion(raiz);
  actualizar();
  window.addEventListener(EVENTO_SESION, actualizar);
  return () => window.removeEventListener(EVENTO_SESION, actualizar);
}

/** Deshabilita los elementos marcados si no hay sesión, sin ocultarlos. */
export function aplicarHabilitacionSesion(raiz = document) {
  const logueado = estaAutenticado();

  raiz.querySelectorAll("[data-habilitar-con-sesion]").forEach((el) => {
    el.disabled = !logueado;
    el.classList.toggle("btn-deshabilitado-sesion", !logueado);
    el.title = logueado ? "" : "Inicia sesión para agendar una cita";
    el.setAttribute("aria-disabled", String(!logueado));
  });
}