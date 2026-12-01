import { post } from "./http.js";

const BASE_URL = "/appointments";
const BASE_CONTACT_URL = "/contact"

export async function agendarCita(data) {
 const response = await post(BASE_URL, data); 
return response;
  
}
/**
 * Envía una solicitud de contacto al backend.
 * @param {ContactRequest} request - instancia del modelo con name, email, subject, phone y message
 */
export async function solicitudContacto(request) {
  const response = await post(BASE_CONTACT_URL, request);
  return response;
}