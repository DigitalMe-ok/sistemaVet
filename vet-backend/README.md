# 🐾 VetSaaS Backend API

Backend profesional y escalable para sistema de gestión veterinaria SaaS.

## Stack Tecnológico

- **Runtime:** Node.js 20 + ESM
- **Framework:** Express.js
- **Base de datos:** PostgreSQL 16
- **ORM:** Prisma
- **Auth:** JWT (access + refresh tokens)
- **Seguridad:** Helmet, Rate Limiting, bcrypt, CORS
- **Uploads:** Multer
- **Emails:** Nodemailer
- **Logs:** Winston
- **Docker:** Dockerfile + Docker Compose

---

## Inicio Rápido

### 1. Clonar e instalar

```bash
git clone <repo>
cd vet-backend
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus valores
```

### 3. Base de datos

**Con Docker (recomendado):**
```bash
docker compose up postgres -d
```

**O configurar PostgreSQL local y actualizar `DATABASE_URL` en `.env`**

### 4. Migrar y seedear

```bash
npm run db:generate    # Generar Prisma Client
npm run db:migrate     # Crear tablas
npm run db:seed        # Cargar datos de prueba
```

### 5. Iniciar servidor

```bash
npm run dev     # Desarrollo con hot-reload
npm start       # Producción
```

---

## Variables de Entorno

| Variable | Descripción | Default |
|---|---|---|
| `PORT` | Puerto del servidor | `4000` |
| `NODE_ENV` | Entorno | `development` |
| `DATABASE_URL` | PostgreSQL connection string | — |
| `JWT_SECRET` | Secreto del access token | — |
| `JWT_EXPIRES_IN` | Duración del access token | `15m` |
| `JWT_REFRESH_SECRET` | Secreto del refresh token | — |
| `JWT_REFRESH_EXPIRES_IN` | Duración del refresh token | `7d` |
| `BCRYPT_SALT_ROUNDS` | Rounds de encriptación | `12` |
| `FRONTEND_URL` | URL del frontend (CORS) | `http://localhost:5173` |
| `SMTP_HOST` | Servidor SMTP | — |
| `SMTP_USER` | Usuario SMTP | — |
| `SMTP_PASS` | Contraseña SMTP | — |

---

## Endpoints de la API

Base URL: `http://localhost:4000/api/v1`

### 🔐 Autenticación
| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/auth/register` | Registro de usuario |
| POST | `/auth/login` | Inicio de sesión |
| POST | `/auth/refresh` | Renovar tokens |
| POST | `/auth/logout` | Cerrar sesión |
| POST | `/auth/forgot-password` | Solicitar recuperación |
| POST | `/auth/reset-password` | Resetear contraseña |
| GET  | `/auth/me` | Perfil del usuario actual |

### 👤 Usuarios (ADMIN)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/users` | Listar usuarios |
| GET | `/users/:id` | Obtener usuario |
| POST | `/users` | Crear usuario |
| PUT | `/users/:id` | Actualizar usuario |
| PATCH | `/users/:id/password` | Cambiar contraseña |
| DELETE | `/users/:id` | Desactivar usuario |

### 👥 Dueños
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/owners` | Listar dueños (paginado, búsqueda) |
| GET | `/owners/:id` | Dueño + sus mascotas |
| POST | `/owners` | Crear dueño |
| PUT | `/owners/:id` | Actualizar dueño |
| DELETE | `/owners/:id` | Soft delete |

### 🐾 Mascotas
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/pets` | Listar mascotas (filtros, búsqueda) |
| GET | `/pets/:id` | Mascota + historial + turnos |
| POST | `/pets` | Crear mascota (con foto) |
| PUT | `/pets/:id` | Actualizar mascota |
| DELETE | `/pets/:id` | Soft delete |

### 📅 Turnos
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/appointments` | Listar turnos (filtros por fecha, estado, vet) |
| GET | `/appointments/today` | Turnos de hoy |
| GET | `/appointments/:id` | Detalle de turno |
| POST | `/appointments` | Crear turno |
| PUT | `/appointments/:id` | Actualizar turno |
| PATCH | `/appointments/:id/status` | Cambiar estado |
| DELETE | `/appointments/:id` | Cancelar turno |

### 🏥 Historial Clínico
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/medical-records` | Listar historiales |
| GET | `/medical-records/:id` | Historial con vacunas y medicamentos |
| POST | `/medical-records` | Crear historial (con vacunas/meds anidados) |
| PUT | `/medical-records/:id` | Actualizar historial |
| DELETE | `/medical-records/:id` | Eliminar historial |
| POST | `/medical-records/:id/vaccines` | Agregar vacuna |
| DELETE | `/medical-records/:id/vaccines/:vaccineId` | Eliminar vacuna |
| POST | `/medical-records/:id/medications` | Agregar medicamento |
| DELETE | `/medical-records/:id/medications/:medicationId` | Eliminar medicamento |

### 🔔 Recordatorios
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/reminders` | Listar recordatorios |
| GET | `/reminders/overdue` | Recordatorios vencidos |
| GET | `/reminders/:id` | Detalle |
| POST | `/reminders` | Crear recordatorio |
| PUT | `/reminders/:id` | Actualizar |
| DELETE | `/reminders/:id` | Eliminar |

### 📊 Dashboard
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/dashboard/stats` | Estadísticas principales |
| GET | `/dashboard/appointments-chart` | Datos para gráficos |
| GET | `/dashboard/species` | Distribución por especie |
| GET | `/dashboard/upcoming-vaccines` | Vacunas próximas a vencer |

---

## Roles y Permisos

| Recurso | ADMIN | VETERINARIO | RECEPCIONISTA |
|---|---|---|---|
| Usuarios | CRUD | Solo ver propio | Solo ver propio |
| Dueños | CRUD | CRUD | CRUD |
| Mascotas | CRUD | CRUD | CRUD |
| Turnos | CRUD | CRUD | CRUD |
| Historial clínico | CRUD | CRUD | Solo lectura |
| Recordatorios | CRUD | CRUD | CRUD |
| Dashboard | ✅ | ✅ | ✅ |

---

## Formato de Respuestas

### Éxito
```json
{
  "status": "success",
  "message": "OK",
  "data": { ... }
}
```

### Lista paginada
```json
{
  "status": "success",
  "data": [ ... ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Error
```json
{
  "status": "fail",
  "message": "Descripción del error",
  "errors": [
    { "field": "email", "message": "Email inválido" }
  ]
}
```

---

## Ejemplo de Integración Frontend (React)

```javascript
// api/client.js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  constructor() {
    this.baseURL = API_URL;
  }

  getHeaders() {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async request(endpoint, options = {}) {
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: { ...this.getHeaders(), ...options.headers },
    });

    // Auto-refresh si el token expiró
    if (res.status === 401) {
      const refreshed = await this.refreshTokens();
      if (refreshed) {
        return this.request(endpoint, options); // Reintentar
      }
      // Redirigir al login
      window.location.href = '/login';
    }

    return res.json();
  }

  async refreshTokens() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return false;
    
    const res = await fetch(`${this.baseURL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (res.ok) {
      const { data } = await res.json();
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      return true;
    }
    return false;
  }

  get(endpoint) { return this.request(endpoint); }
  post(endpoint, body) { return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) }); }
  put(endpoint, body) { return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }); }
  patch(endpoint, body) { return this.request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }); }
  delete(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }
}

export const api = new ApiClient();

// Uso:
// const { data } = await api.get('/pets');
// const { data } = await api.post('/appointments', { ... });
```

---

## Docker

### Solo desarrollo (con DB)
```bash
docker compose --profile dev up -d
```

### Producción completa
```bash
docker compose up -d
```

### Ver logs
```bash
docker compose logs -f api
```

---

## Arquitectura

```
src/
├── config/
│   ├── database.js      # Prisma singleton
│   └── logger.js        # Winston logger
├── controllers/         # Lógica de negocio por entidad
├── middlewares/
│   ├── auth.middleware.js    # JWT verify + roles
│   ├── errorHandler.js       # Error centralizado
│   ├── validate.middleware.js
│   └── upload.middleware.js  # Multer
├── routes/              # Definición de rutas
├── services/
│   └── email.service.js # Nodemailer + WhatsApp mock
├── utils/
│   ├── jwt.utils.js
│   └── response.utils.js
├── validators/          # express-validator rules
├── prisma/
│   └── schema.prisma    # Modelos de DB
├── app.js               # Express config
└── index.js             # Entry point
scripts/
└── seed.js              # Datos de prueba
```

---

## Roadmap / Extensiones Futuras

- [ ] **WhatsApp:** Integrar Twilio o Meta Cloud API en `services/whatsapp.service.js`
- [ ] **Emails automáticos:** Cron jobs para recordatorios diarios
- [ ] **Pagos:** MercadoPago / Stripe en `services/payment.service.js`
- [ ] **Multi-sucursal:** Campo `branchId` en modelos + middleware de tenant
- [ ] **Multi-tenant SaaS:** Campo `tenantId` global + Row-Level Security en PostgreSQL
- [ ] **WebSockets:** Notificaciones en tiempo real con Socket.io
- [ ] **Tests:** Jest + Supertest para tests de integración

---

## Credenciales Seed

```
ADMIN:        admin@vetsaas.com     / Admin123!
VETERINARIO:  dr.garcia@vetsaas.com / Admin123!
VETERINARIO:  dra.lopez@vetsaas.com / Admin123!
RECEPCIONISTA: recepcion@vetsaas.com / Admin123!
```
