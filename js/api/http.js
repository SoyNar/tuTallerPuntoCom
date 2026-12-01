import { BASE_URL } from "./config.js";


export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

function buildMessage(data, status) {
    if (data?.errores) {
        return Object.entries(data.errores)
            .map(([campo, msg]) => `${campo}: ${msg}`)
            .join("\n");
    }
    return data?.message || `Error ${status}`;
}


export async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
    const esFormData = body instanceof FormData;
    const token = localStorage.getItem("token");

    const config = {
        method,
        headers: {
            "Accept": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` }),
            ...(body !== undefined && !esFormData && { "Content-Type": "application/json" }),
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

    // Lee el cuerpo como texto y lo convierte solo si hay contenido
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
        const message = buildMessage(data, response.status);
        throw new ApiError(message, response.status, data);
    }

    return data;
}

export const get = (path, options) => request(path, { ...options, method: "GET" });
export const post = (path, body, options) => request(path, { ...options, method: "POST", body });
export const put = (path, body, options) => request(path, { ...options, method: "PUT", body });
export const del = (path, options) => request(path, { ...options, method: "DELETE" });