/**
 * CLAVEX FRONTEND — Módulo de Productos
 * =======================================
 * Lógica de UI para la sección de productos:
 *  · Cargar desde API
 *  · Filtrar por categoría
 *  · Buscar en tiempo real
 *  · Renderizar tarjetas
 *  · Skeleton loading
 *  · Modal de detalle
 *  · Pedir por WhatsApp
 */

/* ─────────────────────────────────────────────────
   ESTADO LOCAL DEL MÓDULO
───────────────────────────────────────────────── */
const EstadoProductos = {
  todos:          [],   // Todos los productos cargados
  filtrados:      [],   // Resultado del filtro/búsqueda actual
  categoriaActiva:'todos',
  busqueda:       '',
  cargando:       false,
  error:          null,
  paginaActual:   1,
  totalPaginas:   1,
};

/* ─────────────────────────────────────────────────
   CONFIGURACIÓN
───────────────────────────────────────────────── */
const CLAVEX_CONFIG = {
  waNumero:     '573157096324',
  productosPorPagina: 9,
  debounceMs:   350,   // Tiempo de espera para buscar mientras se escribe
};

const CATEGORIAS_LABELS = {
  todos:         'Todos',
  herramientas:  'Herramientas',
  electricidad:  'Electricidad',
  fijacion:      'Fijación',
  plomeria:      'Plomería',
  pintura:       'Pintura',
  construccion:  'Construcción',
  seguridad:     'Seguridad',
  otros:         'Otros',
};

/* ─────────────────────────────────────────────────
   DATOS FALLBACK (cuando el backend no responde)
   Reemplaza o elimina al conectar la API real
───────────────────────────────────────────────── */
const PRODUCTOS_FALLBACK = [
  { _id:'1', nombre:'Taladro Industrial Bosch 750W', descripcion:'Herramienta de alta potencia para trabajos exigentes en concreto, madera y metal. Velocidad variable.', precio:285000, imagen:null, categoria:'herramientas', destacado:true, disponible:true },
  { _id:'2', nombre:'Tornillos Autoperforantes 1"', descripcion:'Caja x500 unidades. Acero galvanizado de alta resistencia para drywall y estructura metálica.', precio:22000, imagen:null, categoria:'fijacion', destacado:false, disponible:true },
  { _id:'3', nombre:'Cable THHN Calibre 12 AWG', descripcion:'Rollo de 100m. Certificado para instalaciones residenciales y comerciales. Norma NTC vigente.', precio:98000, imagen:null, categoria:'electricidad', destacado:true, disponible:true },
  { _id:'4', nombre:'Pintura Vinílica Interior 4L', descripcion:'Alta cubrición y secado rápido. Rendimiento 12m²/L. Resistente a humedad. +30 colores disponibles.', precio:65000, imagen:null, categoria:'pintura', destacado:false, disponible:true },
  { _id:'5', nombre:'Tubería PVC Presión ½"', descripcion:'Barra de 6m para instalaciones hidráulicas de agua potable. Norma NTC 382. Alta resistencia.', precio:18000, imagen:null, categoria:'plomeria', destacado:false, disponible:true },
  { _id:'6', nombre:'Martillo de Orejas 20oz', descripcion:'Cabeza de acero forjado con mango antivibración de fibra de vidrio. Herramienta profesional duradera.', precio:42000, imagen:null, categoria:'herramientas', destacado:false, disponible:true },
  { _id:'7', nombre:'Varilla Corrugada 3/8" x 6m', descripcion:'Acero de refuerzo para concreto armado. Alta resistencia a la tracción. Norma NTC 2289.', precio:32000, imagen:null, categoria:'construccion', destacado:true, disponible:true },
  { _id:'8', nombre:'Casco de Seguridad Tipo I', descripcion:'ABS de alta resistencia con suspensión de 4 puntos. Protección certificada para obra.', precio:28000, imagen:null, categoria:'seguridad', destacado:false, disponible:true },
  { _id:'9', nombre:'Pernos Hexagonales A325 ½"', descripcion:'Alta resistencia estructural. Incluye tuerca y arandela. Paquete x50. Galvanizados.', precio:55000, imagen:null, categoria:'fijacion', destacado:false, disponible:true },
  { _id:'10', nombre:'Nivel de Burbuja 60cm', descripcion:'Precisión ±0.5mm/m. Cuerpo de aluminio con regatones protectores. 3 ampollas de lectura.', precio:38000, imagen:null, categoria:'herramientas', destacado:false, disponible:true },
  { _id:'11', nombre:'Alambre Negro Recocido #18', descripcion:'Rollo 1kg para amarre de varilla. Acero dulce de alta flexibilidad. Distribución confiable.', precio:8500, imagen:null, categoria:'construccion', destacado:false, disponible:true },
  { _id:'12', nombre:'Interruptor Termomagnético 20A', descripcion:'Breaker bifásico 20A certificado RETIE. Para tableros eléctricos residenciales y comerciales.', precio:48000, imagen:null, categoria:'electricidad', destacado:true, disponible:true },
];

/* ─────────────────────────────────────────────────
   ÍCONOS SVG POR CATEGORÍA
───────────────────────────────────────────────── */
const ICONOS_CATEGORIA = {
  herramientas:  `<svg viewBox="0 0 40 40" fill="none"><rect x="17" y="6" width="6" height="22" rx="3" fill="currentColor" opacity=".8"/><polygon points="20,32 14,24 26,24" fill="currentColor"/><rect x="12" y="8" width="16" height="5" rx="2.5" fill="currentColor" opacity=".4"/></svg>`,
  electricidad:  `<svg viewBox="0 0 40 40" fill="none"><path d="M20 5 L13 21h7L11 35 27 17h-8L20 5z" fill="currentColor" opacity=".85"/></svg>`,
  fijacion:      `<svg viewBox="0 0 40 40" fill="none"><rect x="18" y="4" width="4" height="26" rx="2" fill="currentColor" opacity=".8"/><polygon points="20,34 15,28 25,28" fill="currentColor"/><rect x="14" y="6" width="12" height="5" rx="2" fill="currentColor" opacity=".4"/></svg>`,
  plomeria:      `<svg viewBox="0 0 40 40" fill="none"><rect x="5" y="16" width="30" height="8" rx="4" fill="currentColor" opacity=".8"/><rect x="7" y="18" width="26" height="4" rx="2" fill="currentColor" opacity=".3"/></svg>`,
  pintura:       `<svg viewBox="0 0 40 40" fill="none"><rect x="12" y="8" width="16" height="20" rx="3" fill="currentColor" opacity=".8"/><rect x="15" y="5" width="10" height="5" rx="2" fill="currentColor" opacity=".4"/><rect x="18" y="28" width="4" height="6" rx="2" fill="currentColor" opacity=".5"/></svg>`,
  construccion:  `<svg viewBox="0 0 40 40" fill="none"><rect x="5" y="18" width="30" height="5" rx="2.5" fill="currentColor" opacity=".8"/><rect x="9" y="15" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="17" y="23" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="26" y="15" width="5" height="3" rx="1" fill="currentColor" opacity=".5"/></svg>`,
  seguridad:     `<svg viewBox="0 0 40 40" fill="none"><path d="M20 5 L8 11v10c0 7 5.5 13.5 12 15 6.5-1.5 12-8 12-15V11L20 5z" fill="currentColor" opacity=".8"/><path d="M14 20l4 4 8-8" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  otros:         `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="14" stroke="currentColor" stroke-width="2.5" fill="none" opacity=".7"/><circle cx="20" cy="20" r="4" fill="currentColor" opacity=".5"/></svg>`,
};

function getIconoCategoria(categoria) {
  return ICONOS_CATEGORIA[categoria] || ICONOS_CATEGORIA.otros;
}

const COLORES_CATEGORIA = {
  herramientas:  '#f97316',
  electricidad:  '#1d4ed8',
  fijacion:      '#f97316',
  plomeria:      '#0ea5e9',
  pintura:       '#a855f7',
  construccion:  '#16a34a',
  seguridad:     '#ef4444',
  otros:         '#94a3b8',
};

/* ─────────────────────────────────────────────────
   UTILIDADES
───────────────────────────────────────────────── */
function formatearPrecio(precio) {
  return new Intl.NumberFormat('es-CO', {
    style:    'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(precio);
}

function generarWhatsAppLink(nombreProducto) {
  const texto = encodeURIComponent(`Hola, quiero el producto *${nombreProducto}*`);
  return `https://wa.me/${CLAVEX_CONFIG.waNumero}?text=${texto}`;
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/* ─────────────────────────────────────────────────
   RENDER: SKELETON LOADING
───────────────────────────────────────────────── */
function renderSkeletons(cantidad = 6) {
  const grid = document.getElementById('productos-grid');
  if (!grid) return;

  grid.innerHTML = Array.from({ length: cantidad }, () => `
    <div class="prod-card skeleton-card" aria-hidden="true">
      <div class="prod-img-wrap skeleton-box" style="height:180px;border-radius:8px 8px 0 0;"></div>
      <div class="prod-body" style="padding:1.25rem">
        <div class="skeleton-box" style="height:.7rem;width:40%;margin-bottom:.75rem;border-radius:4px"></div>
        <div class="skeleton-box" style="height:1rem;width:85%;margin-bottom:.5rem;border-radius:4px"></div>
        <div class="skeleton-box" style="height:.75rem;width:70%;margin-bottom:1.25rem;border-radius:4px"></div>
        <div style="display:flex;gap:.75rem">
          <div class="skeleton-box" style="height:2.4rem;flex:1;border-radius:6px"></div>
        </div>
      </div>
    </div>
  `).join('');
}

/* ─────────────────────────────────────────────────
   RENDER: MENSAJE DE ERROR
───────────────────────────────────────────────── */
function renderError(mensaje) {
  const grid = document.getElementById('productos-grid');
  if (!grid) return;

  grid.innerHTML = `
    <div class="prod-error-state" style="grid-column:1/-1;text-align:center;padding:4rem 2rem">
      <div style="font-size:3rem;margin-bottom:1rem">⚠️</div>
      <p style="font-family:var(--font-cond);font-size:1.1rem;color:var(--white);margin-bottom:.5rem">${mensaje}</p>
      <p style="font-size:.85rem;color:var(--gray);margin-bottom:1.5rem">Mostrando datos de demostración</p>
      <button onclick="ProductosModule.init()" style="background:var(--orange);color:#fff;border:none;padding:.6rem 1.5rem;border-radius:6px;font-family:var(--font-cond);font-weight:700;letter-spacing:.08em;text-transform:uppercase;cursor:pointer">
        Reintentar
      </button>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   RENDER: SIN RESULTADOS
───────────────────────────────────────────────── */
function renderSinResultados() {
  const grid = document.getElementById('productos-grid');
  if (!grid) return;

  grid.innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:4rem 2rem">
      <div style="font-size:3rem;margin-bottom:1rem">🔍</div>
      <p style="font-family:var(--font-cond);font-size:1.1rem;color:var(--white);margin-bottom:.5rem">
        Sin resultados para "<em>${EstadoProductos.busqueda}</em>"
      </p>
      <p style="font-size:.85rem;color:var(--gray)">Prueba con otra búsqueda o categoría diferente</p>
    </div>
  `;
}

/* ─────────────────────────────────────────────────
   RENDER: TARJETA DE PRODUCTO
───────────────────────────────────────────────── */
function crearTarjetaProducto(producto, index) {
  const color   = COLORES_CATEGORIA[producto.categoria] || '#f97316';
  const icono   = getIconoCategoria(producto.categoria);
  const label   = CATEGORIAS_LABELS[producto.categoria] || producto.categoria;
  const waLink  = generarWhatsAppLink(producto.nombre);
  const delay   = Math.min(index * 60, 400);

  return `
    <article
      class="prod-card reveal-card"
      style="animation-delay:${delay}ms"
      data-id="${producto._id}"
      tabindex="0"
      role="button"
      aria-label="Ver detalles de ${producto.nombre}"
      onclick="ProductosModule.abrirModal('${producto._id}')"
      onkeydown="if(event.key==='Enter')ProductosModule.abrirModal('${producto._id}')"
    >
      <!-- Imagen / Placeholder -->
      <div class="prod-img-wrap" style="--cat-color:${color}">
        ${producto.imagen
          ? `<img src="${producto.imagen}" alt="${producto.nombre}" loading="lazy" onerror="this.parentElement.innerHTML=this.parentElement.innerHTML.replace(this.outerHTML, '')">`
          : `<div class="prod-placeholder" style="color:${color}">${icono}</div>`
        }
        ${producto.destacado ? `<span class="prod-badge-top">★ Destacado</span>` : ''}
        <div class="prod-img-overlay"></div>
      </div>

      <!-- Cuerpo -->
      <div class="prod-body">
        <span class="prod-categoria" style="color:${color}; background:${color}18; border-color:${color}30">
          ${label}
        </span>
        <h3 class="prod-nombre">${producto.nombre}</h3>
        <p class="prod-descripcion">${producto.descripcion}</p>

        <div class="prod-footer">
          <div class="prod-precio">${formatearPrecio(producto.precio)}</div>
          <a
            href="${waLink}"
            target="_blank"
            rel="noopener noreferrer"
            class="prod-wa-btn"
            onclick="event.stopPropagation()"
            title="Pedir por WhatsApp"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M11.983 0C5.373 0 0 5.373 0 11.983c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652A11.917 11.917 0 0011.983 24c6.61 0 11.983-5.373 11.983-11.983C23.966 5.373 18.593 0 11.983 0z"/>
            </svg>
            Pedir
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ─────────────────────────────────────────────────
   RENDER: GRID DE PRODUCTOS
───────────────────────────────────────────────── */
function renderProductos(productos) {
  const grid    = document.getElementById('productos-grid');
  const contador = document.getElementById('productos-contador');
  if (!grid) return;

  if (!productos || productos.length === 0) {
    renderSinResultados();
    if (contador) contador.textContent = '0 productos';
    return;
  }

  grid.innerHTML = productos.map((p, i) => crearTarjetaProducto(p, i)).join('');

  if (contador) {
    contador.textContent = `${productos.length} producto${productos.length !== 1 ? 's' : ''}`;
  }

  // Trigger animaciones después del render
  requestAnimationFrame(() => {
    grid.querySelectorAll('.reveal-card').forEach(card => {
      card.classList.add('visible');
    });
  });
}

/* ─────────────────────────────────────────────────
   RENDER: FILTROS DE CATEGORÍA
───────────────────────────────────────────────── */
function renderFiltros(productos) {
  const contenedor = document.getElementById('filtros-categorias');
  if (!contenedor) return;

  // Calcular categorías presentes
  const categorias = ['todos', ...new Set(productos.map(p => p.categoria).filter(Boolean))];

  contenedor.innerHTML = categorias.map(cat => {
    const count  = cat === 'todos' ? productos.length : productos.filter(p => p.categoria === cat).length;
    const activo = cat === EstadoProductos.categoriaActiva;
    const color  = COLORES_CATEGORIA[cat] || '#94a3b8';

    return `
      <button
        class="filtro-btn ${activo ? 'activo' : ''}"
        data-categoria="${cat}"
        onclick="ProductosModule.filtrarCategoria('${cat}')"
        style="${activo ? `--btn-color:${color}` : ''}"
      >
        ${CATEGORIAS_LABELS[cat] || cat}
        <span class="filtro-count">${count}</span>
      </button>
    `;
  }).join('');
}

/* ─────────────────────────────────────────────────
   FILTRAR Y BUSCAR
───────────────────────────────────────────────── */
function aplicarFiltros() {
  let resultado = [...EstadoProductos.todos];

  // Filtro por categoría
  if (EstadoProductos.categoriaActiva !== 'todos') {
    resultado = resultado.filter(p => p.categoria === EstadoProductos.categoriaActiva);
  }

  // Filtro por búsqueda
  if (EstadoProductos.busqueda.trim()) {
    const q = EstadoProductos.busqueda.toLowerCase().trim();
    resultado = resultado.filter(p =>
      p.nombre.toLowerCase().includes(q) ||
      p.descripcion.toLowerCase().includes(q) ||
      (p.categoria || '').toLowerCase().includes(q)
    );
  }

  EstadoProductos.filtrados = resultado;
  renderProductos(resultado);
}

/* ─────────────────────────────────────────────────
   MODAL DE DETALLE
───────────────────────────────────────────────── */
function abrirModal(id) {
  const producto = EstadoProductos.todos.find(p => p._id === id || p._id === String(id));
  if (!producto) return;

  const modal = document.getElementById('producto-modal');
  const body  = document.getElementById('modal-body');
  if (!modal || !body) return;

  const color  = COLORES_CATEGORIA[producto.categoria] || '#f97316';
  const label  = CATEGORIAS_LABELS[producto.categoria] || producto.categoria;
  const waLink = generarWhatsAppLink(producto.nombre);
  const icono  = getIconoCategoria(producto.categoria);

  body.innerHTML = `
    <div class="modal-img-wrap" style="--cat-color:${color}">
      ${producto.imagen
        ? `<img src="${producto.imagen}" alt="${producto.nombre}" style="width:100%;height:100%;object-fit:cover">`
        : `<div class="prod-placeholder" style="color:${color};height:220px">${icono}</div>`
      }
    </div>
    <div class="modal-info">
      <span class="prod-categoria" style="color:${color};background:${color}18;border-color:${color}30">${label}</span>
      <h2 style="font-family:var(--font-display);font-size:2rem;letter-spacing:.02em;margin:.5rem 0">${producto.nombre}</h2>
      <p style="color:var(--gray);font-size:.97rem;line-height:1.7;margin-bottom:1.5rem">${producto.descripcion}</p>
      <div style="font-family:var(--font-display);font-size:2.5rem;color:${color};margin-bottom:1.5rem">
        ${formatearPrecio(producto.precio)}
      </div>
      <a href="${waLink}" target="_blank" rel="noopener noreferrer"
         class="btn btn-green" style="display:inline-flex;align-items:center;gap:.6rem;font-size:1rem;padding:.85rem 2rem;border-radius:8px">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M11.983 0C5.373 0 0 5.373 0 11.983c0 2.096.549 4.14 1.595 5.945L0 24l6.335-1.652A11.917 11.917 0 0011.983 24c6.61 0 11.983-5.373 11.983-11.983C23.966 5.373 18.593 0 11.983 0z"/></svg>
        Pedir por WhatsApp
      </a>
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function cerrarModal() {
  const modal = document.getElementById('producto-modal');
  if (modal) modal.classList.remove('open');
  document.body.style.overflow = '';
}

/* ─────────────────────────────────────────────────
   CARGA INICIAL — ENDPOINT: GET /api/productos
───────────────────────────────────────────────── */
async function cargarProductos() {
  EstadoProductos.cargando = true;
  renderSkeletons(CLAVEX_CONFIG.productosPorPagina);

  try {
    // ── ENDPOINT: GET /api/productos ──────────────────
    // Conecta aquí cuando el backend esté disponible:
    // const datos = await window.ClavexAPI.productos.getAll({ disponible: true });
    // EstadoProductos.todos = datos.productos;
    // ─────────────────────────────────────────────────

    // SIMULACIÓN (eliminar cuando tengas el backend):
    const datos = await window.ClavexAPI.productos.getAll({ disponible: true });
    EstadoProductos.todos = datos.productos;

    EstadoProductos.filtrados = [...EstadoProductos.todos];
    EstadoProductos.error     = null;

    renderFiltros(EstadoProductos.todos);
    renderProductos(EstadoProductos.todos);

  } catch (error) {
    console.error('[ProductosModule] Error cargando productos:', error);
    EstadoProductos.error  = error.message;
    EstadoProductos.todos  = PRODUCTOS_FALLBACK;  // Fallback a datos locales
    EstadoProductos.filtrados = [...PRODUCTOS_FALLBACK];
    renderError(`No se pudo conectar al servidor. ${error.message}`);
    renderFiltros(EstadoProductos.todos);
    renderProductos(EstadoProductos.todos);
  } finally {
    EstadoProductos.cargando = false;
  }
}

/* ─────────────────────────────────────────────────
   MÓDULO PÚBLICO
───────────────────────────────────────────────── */
const ProductosModule = {
  init: cargarProductos,

  filtrarCategoria(categoria) {
    EstadoProductos.categoriaActiva = categoria;
    // Actualizar botones activos
    document.querySelectorAll('.filtro-btn').forEach(btn => {
      const activo = btn.dataset.categoria === categoria;
      btn.classList.toggle('activo', activo);
      const color = COLORES_CATEGORIA[categoria] || '#f97316';
      if (activo) btn.style.setProperty('--btn-color', color);
      else        btn.style.removeProperty('--btn-color');
    });
    aplicarFiltros();
  },

  buscar(termino) {
    EstadoProductos.busqueda = termino;
    aplicarFiltros();
  },

  abrirModal,
  cerrarModal,

  getEstado: () => ({ ...EstadoProductos }),
};

// Exponer globalmente
window.ProductosModule = ProductosModule;

/* ─────────────────────────────────────────────────
   INICIALIZAR AL CARGAR EL DOM
───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Iniciar módulo
  ProductosModule.init();

  // Búsqueda en tiempo real con debounce
  const inputBuscar = document.getElementById('buscar-producto');
  if (inputBuscar) {
    const debouncedBuscar = debounce(valor => ProductosModule.buscar(valor), CLAVEX_CONFIG.debounceMs);
    inputBuscar.addEventListener('input', e => debouncedBuscar(e.target.value));
  }

  // Cerrar modal con Escape o clic en overlay
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ProductosModule.cerrarModal(); });
  const modalOverlay = document.getElementById('producto-modal');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) ProductosModule.cerrarModal(); });
  }
});
