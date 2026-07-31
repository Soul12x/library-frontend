# Library Management Frontend

Aplicación web desarrollada con React y TypeScript para la gestión de una biblioteca.

Consume la API REST del proyecto backend y permite administrar usuarios, libros, ejemplares y préstamos mediante una interfaz web sencilla e intuitiva.

---

## Tecnologías

- React
- TypeScript
- Vite
- Axios
- HTML y CSS
- Docker
- Nginx
- ESLint

---

## Funcionalidades

### Usuarios

- Listar usuarios
- Crear usuarios
- Editar usuarios
- Eliminar usuarios
- Mostrar validaciones y errores del backend

### Libros y ejemplares

- Listar libros
- Crear, editar y eliminar libros
- Administrar ejemplares asociados a un libro
- Consultar disponibilidad de ejemplares
- Eliminar ejemplares cuando las reglas del backend lo permitan

### Préstamos

- Registrar préstamos
- Buscar ejemplares disponibles por ISBN
- Consultar préstamos por usuario
- Consultar préstamos por libro
- Registrar devoluciones
- Mostrar estados **ACTIVO**, **VENCIDO** y **DEVUELTO**

---

## Variables de entorno

Copie `.env.example` como `.env` y ajuste los valores necesarios.

```env
VITE_API_URL=http://localhost:8080/api
FRONTEND_PORT=3000
```

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL pública de la API utilizada por la aplicación. |
| `FRONTEND_PORT` | Puerto publicado por el contenedor del frontend. |

> **Nota:** Las variables `VITE_*` son incorporadas durante el proceso de construcción de Vite. Si cambia `VITE_API_URL`, es necesario reconstruir la imagen Docker.

---

## Ejecución con Docker

Asegúrese de que el backend esté disponible en la URL configurada mediante `VITE_API_URL`.

La imagen Docker genera la aplicación utilizando Vite durante el proceso de build y sirve los archivos estáticos mediante **Nginx**. El servidor de desarrollo de Vite **no** se ejecuta dentro del contenedor.

Levantar la aplicación:

```powershell
docker compose up --build
```

La aplicación estará disponible por defecto en:

```
http://localhost:3000
```

Detener la aplicación:

```powershell
docker compose down
```

---

## Ejecución local

Instalar dependencias:

```powershell
npm ci
```

Iniciar el servidor de desarrollo:

```powershell
npm run dev
```

La aplicación estará disponible por defecto en:

```
http://localhost:5173
```

---

## Comunicación con el backend

Por defecto, el frontend consume la API en:

```
http://localhost:8080/api
```

El backend debe permitir mediante CORS el origen desde el cual se sirve el frontend:

- `http://localhost:5173` (desarrollo local)
- `http://localhost:3000` (Docker)

---

## Estructura del proyecto

```text
src/
├── api/
├── components/
│   ├── books/
│   └── layout/
├── pages/
│   ├── books/
│   ├── loans/
│   └── users/
├── services/
├── styles/
├── types/
├── utils/
├── App.tsx
└── main.tsx

Dockerfile
docker-compose.yml
nginx.conf
.env.example
```

---

## Arquitectura

- `api/`: instancia centralizada de Axios.
- `services/`: llamadas HTTP organizadas por dominio.
- `types/`: contratos TypeScript compartidos con la API.
- `pages/`: módulos funcionales de Usuarios, Libros y Préstamos.
- `components/`: componentes reutilizables y modales.
- `utils/`: utilidades compartidas, incluida la interpretación de errores de la API.

---

## Decisiones técnicas

- TypeScript en modo estricto.
- Axios centralizado mediante `VITE_API_URL`.
- Reutilización de componentes y servicios.
- Interpretación centralizada de errores de la API.
- La disponibilidad de ejemplares y el estado de los préstamos siempre provienen del backend; el frontend no calcula reglas de negocio.
- Imagen Docker multi-stage para reducir el tamaño final.
- Nginx utilizado para servir los archivos estáticos generados por Vite.

---

## Verificación

El proyecto fue validado ejecutando:

```powershell
npm run lint
```

```powershell
npm run build
```