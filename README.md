# 🔧 CLAVEX COLOMBIA SAS — Web App

Plataforma web de distribución de ferretería con frontend HTML/CSS/JS y backend Node.js + Express + MongoDB.

---

## 📁 Estructura del Proyecto

```
/clavex-web
│
├── /frontend
│   ├── index.html              ← Página principal
│   ├── /css
│   │   └── styles.css          ← Estilos (productos + global)
│   ├── /js
│   │   ├── api.js              ← Capa de conexión al backend (fetch)
│   │   ├── productos.js        ← Lógica de productos, filtros, render
│   │   └── app.js              ← Inicialización general, nav, scroll
│   └── /assets/images/         ← Imágenes de productos
│
├── /backend
│   ├── server.js               ← Servidor Express + middlewares
│   ├── /routes
│   │   └── productos.routes.js ← Definición de endpoints REST
│   ├── /controllers
│   │   └── productos.controller.js ← Lógica de negocio
│   ├── /models
│   │   └── producto.model.js   ← Esquema Mongoose
│   ├── /database
│   │   ├── connection.js       ← Conexión MongoDB
│   │   └── seed.js             ← Datos de prueba
│   └── package.json
│
└── README.md
```

---

## 🚀 Instalación y Puesta en Marcha

### 1. Backend

```bash
cd backend
npm install
```

Crea un archivo `.env` en `/backend`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/clavex
FRONTEND_URL=http://localhost:5500
```

Inicia MongoDB (si es local):
```bash
mongod
```

Pobla la base de datos con productos de ejemplo:
```bash
npm run seed
```

Inicia el servidor:
```bash
npm run dev        # Con nodemon (recomendado en desarrollo)
npm start          # Sin nodemon
```

El backend quedará disponible en: `http://localhost:3000`

---

### 2. Frontend

Abre `frontend/index.html` directamente en el navegador, **o** usa Live Server de VS Code (recomendado) para evitar problemas de CORS.

Para conectar el frontend al backend real:

1. Abre `frontend/js/api.js`
2. Cambia la URL base:
   ```js
   const API_BASE_URL = 'http://localhost:3000/api';  // ← Ya configurado
   ```

3. Abre `frontend/js/productos.js`
4. Busca la sección `cargarProductos()` y **descomenta** las líneas de API:
   ```js
   // ANTES (modo demo):
   await new Promise(r => setTimeout(r, 900));
   EstadoProductos.todos = PRODUCTOS_FALLBACK;
   
   // DESPUÉS (conectado al backend):
   const datos = await window.ClavexAPI.productos.getAll({ disponible: true });
   EstadoProductos.todos = datos.productos;
   ```

---

## 🌐 Endpoints API

| Método   | Ruta                    | Descripción                    |
|----------|-------------------------|--------------------------------|
| `GET`    | `/api/productos`        | Listar todos los productos     |
| `GET`    | `/api/productos/:id`    | Obtener producto por ID        |
| `POST`   | `/api/productos`        | Crear nuevo producto           |
| `PUT`    | `/api/productos/:id`    | Actualizar producto            |
| `DELETE` | `/api/productos/:id`    | Eliminar producto (soft delete)|
| `GET`    | `/api/health`           | Health check del servidor      |

### Query params para GET /api/productos

| Parámetro    | Tipo     | Ejemplo                       |
|--------------|----------|-------------------------------|
| `categoria`  | string   | `?categoria=herramientas`     |
| `buscar`     | string   | `?buscar=taladro`             |
| `disponible` | boolean  | `?disponible=true`            |
| `pagina`     | number   | `?pagina=1`                   |
| `limite`     | number   | `?limite=12`                  |

### Ejemplo JSON de producto

```json
{
  "nombre":      "Taladro Industrial Bosch 750W",
  "descripcion": "Herramienta de alta potencia para trabajos exigentes",
  "precio":      285000,
  "imagen":      "/images/taladro.png",
  "categoria":   "herramientas",
  "disponible":  true,
  "destacado":   true,
  "stock":       15
}
```

---

## 📦 Categorías disponibles

`herramientas` · `electricidad` · `fijacion` · `plomeria` · `pintura` · `construccion` · `seguridad` · `otros`

---

## 🔗 WhatsApp Integration

Al hacer clic en "Pedir por WhatsApp", el sistema genera automáticamente:

```
https://wa.me/573157096324?text=Hola,%20quiero%20el%20producto%20*Nombre%20del%20Producto*
```

Para cambiar el número, edita en `frontend/js/productos.js`:
```js
const CLAVEX_CONFIG = {
  waNumero: '573157096324',  // ← Cambiar aquí
  ...
};
```

---

## 🛠️ Stack Tecnológico

| Capa       | Tecnología                     |
|------------|-------------------------------|
| Frontend   | HTML5 + CSS3 + Vanilla JS      |
| Backend    | Node.js + Express 4            |
| Base datos | MongoDB + Mongoose             |
| Fuentes    | Google Fonts (Bebas Neue + Barlow) |

---

## 📝 Próximos pasos sugeridos

- [ ] Implementar autenticación JWT para rutas admin
- [ ] Panel de administración para CRUD de productos
- [ ] Subida de imágenes con Multer o Cloudinary
- [ ] Paginación en el frontend
- [ ] Despliegue en Railway / Render (backend) + Netlify (frontend)

---

**Desarrollado para CLAVEX COLOMBIA SAS** · David Galvis · +57 315 709 6324
