console.log("contact.js se está ejecutando");
import { showToast } from "../js/utils/toast-modal.js";
import { validateField, validarFormulario } from "../js/utils/GeneralValidatorForm.js";
import { confirmar } from "../components/js/confirm-modal.js";
import { ContactRequest } from "../js/models/contact.js";
import { solicitudContacto } from "../js/api/citas-api.js";
import { ApiError } from "../js/api/http.js";



const form = document.getElementById("form-contacto");
const boton = form.querySelector('button[type="submit"]');
const campos = form.querySelectorAll("input[name], textarea[name]");

const validadores = [
  validateField("#campo-nombre", ["required", ["min", 3], ["max", 80]]),
  validateField("#campo-email", ["required", "email"]),
  validateField("#campo-asunto", ["required", ["max", 120]]),
  validateField("#campo-telefono", ["phone"]),
  validateField("#campo-mensaje", ["required", ["min", 10], ["max", 1000], "noCode"]),
];

/** Muestra el botón solo cuando todos los campos tienen contenido. */
function actualizarBoton() {
  const hayDatos = [...campos].every((c) => c.value.trim() !== "");
  boton.classList.toggle("d-none", !hayDatos);
}

form.addEventListener("input", actualizarBoton);
form.addEventListener("change", actualizarBoton);
actualizarBoton();

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Pinta los errores y detiene el proceso si hay alguno
  if (!validarFormulario(validadores)) {
    form.querySelector(".border-warning")?.focus();
    return;
  }

  // Construye el modelo a partir de los campos del formulario
  const solicitud = ContactRequest.fromForm(form);

  // Muestra el resumen y espera la decisión del usuario
  const aceptado = await confirmar({
    titulo: "Confirma tu mensaje",
    mensaje: "Revisa que los datos sean correctos antes de enviarlo.",
    detalles: [
      { etiqueta: "Nombre", valor: solicitud.name },
      { etiqueta: "Correo", valor: solicitud.email },
      { etiqueta: "Asunto", valor: solicitud.subject },
      { etiqueta: "Teléfono", valor: solicitud.phone },
      { etiqueta: "Mensaje", valor: solicitud.message },
    ],
    textoAceptar: "Sí, enviar",
    textoCancelar: "Revisar",
    variante: "success",
  });

  if (!aceptado) return; // "Revisar" deja el formulario tal como está

  boton.disabled = true;
  try {
    await solicitudContacto(solicitud);
    showToast("¡Mensaje enviado! Te responderemos pronto.", "success");
    form.reset();
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) {
      showToast("Has enviado varios mensajes. Intenta de nuevo en 10 minutos.", "error");
    } else if (err instanceof ApiError && err.status === 0) {
      showToast("Error de conexión.", "error");
    } else if (err instanceof ApiError) {
      showToast(err.message, "error");
    } else {
      console.error(err);
      showToast("Algo salió mal. Intenta más tarde.", "error");
    }
  } finally {
    boton.disabled = false;
    actualizarBoton();
  }
});