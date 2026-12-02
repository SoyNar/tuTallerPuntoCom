    const RUTA_GENERAL = "/chispa";

const RUTA_PERSONAL = "/chispa/personal";
    import {post} from  "./http.js"
    import {estaAutenticado} from "../../services/auth-service.js"

  export async function responderConAI(pregunta) {
  const ruta = estaAutenticado() ? RUTA_PERSONAL : RUTA_GENERAL;
  const data = await post(ruta, { question: pregunta });
  return data.texto;

}