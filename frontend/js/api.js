/**
 * CLAVEX FRONTEND — Capa de Conexión API
 * ========================================
 * Centraliza todas las llamadas al backend.
 * Cambia BASE_URL según tu entorno.
 *
 * Desarrollo:  http://localhost:3000
 * Producción:  https://api.clavex.com.co
 */

// ─── CONFIGURACIÓN ─────────────────────────────────
// CAMBIA ESTA URL CUANDO DESPLIEGUES EL BACKEND
const API_BASE_URL = 'http://localhost:3000/api';

// Tiempo máximo de espera por request (ms)
const TIMEOUT_MS = 8000;

/* ─────────────────────────────────────────────────
   fetchConTimeout
   Wrapper de fetch con soporte de timeout y
   manejo centralizado de errores HTTP.
───────────────────────────────────────────────── */
async function fetchConTimeout(url, opciones = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        // Authorization: `Bearer ${localStorage.getItem('token')}`,  // Descomenta con JWT
        ...opciones.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timer);

    // Si el servidor retorna un error HTTP (4xx, 5xx)
    if (!respuesta.ok) {
      const errorData = await respuesta.json().catch(() => ({}));
      throw new ApiError(
        errorData.mensaje || `Error HTTP ${respuesta.status}`,
        respuesta.status
      );
    }

    return await respuesta.json();

  } catch (error) {
    clearTimeout(timer);

    if (error.name === 'AbortError') {
      throw new ApiError('La solicitud tardó demasiado. Verifica tu conexión.', 408);
    }
    if (error instanceof ApiError) throw error;

    // Error de red (backend apagado, CORS, etc.)
    throw new ApiError('No se pudo conectar al servidor. Intenta más tarde.', 0);
  }
}

/* ─────────────────────────────────────────────────
   ApiError — Clase de error personalizada
───────────────────────────────────────────────── */
class ApiError extends Error {
  constructor(mensaje, status = 500) {
    super(mensaje);
    this.name    = 'ApiError';
    this.status  = status;
  }
}

/* ─────────────────────────────────────────────────
   PRODUCTOS API
───────────────────────────────────────────────── */
const ProductosAPI = {

  /**
   * ENDPOINT: GET /api/productos
   * Obtiene todos los productos con filtros opcionales.
   * @param {Object} filtros - { categoria, buscar, pagina, limite }
   */
  getAll: async (filtros = {}) => {
    const params = new URLSearchParams();
    if (filtros.categoria && filtros.categoria !== 'todos') params.set('categoria', filtros.categoria);
    if (filtros.buscar)   params.set('buscar', filtros.buscar);
    if (filtros.pagina)   params.set('pagina',  filtros.pagina);
    if (filtros.limite)   params.set('limite',  filtros.limite);
    if (filtros.disponible !== undefined) params.set('disponible', filtros.disponible);

    const query = params.toString() ? `?${params}` : '';
    return fetchConTimeout(`${API_BASE_URL}/productos${query}`);
  },

  /**
   * ENDPOINT: GET /api/productos/:id
   * @param {string} id - ID del producto
   */
  getById: async (id) => {
    return fetchConTimeout(`${API_BASE_URL}/productos/${id}`);
  },

  /**
   * ENDPOINT: POST /api/productos
   * @param {Object} datos - Datos del nuevo producto
   */
  create: async (datos) => {
    return fetchConTimeout(`${API_BASE_URL}/productos`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  /**
   * ENDPOINT: PUT /api/productos/:id
   * @param {string} id    - ID del producto a actualizar
   * @param {Object} datos - Campos a actualizar
   */
  update: async (id, datos) => {
    return fetchConTimeout(`${API_BASE_URL}/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  /**
   * ENDPOINT: DELETE /api/productos/:id
   * @param {string} id - ID del producto a eliminar
   */
  delete: async (id) => {
    return fetchConTimeout(`${API_BASE_URL}/productos/${id}`, {
      method: 'DELETE',
    });
  },
};

// Exportar para uso en otros módulos (si usas ES Modules con bundler)
// export { ProductosAPI, ApiError, API_BASE_URL };

// Para uso directo en HTML sin bundler (window global):
window.ClavexAPI   = { productos: ProductosAPI };
window.ApiError    = ApiError;
