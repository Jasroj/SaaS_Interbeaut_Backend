# Interbeaut – Backend

Backend de **Interbeaut**, una plataforma SaaS multi-tenant para la gestión de negocios de servicios, reservas de citas y operaciones administrativas.

Proporciona una API REST construida con Node.js y Express, con PostgreSQL como sistema de base de datos y autenticación basada en JWT.

## Tecnologías utilizadas

- **Entorno de ejecución:** [Node.js](https://nodejs.org/)
- **Framework backend:** [Express.js](https://expressjs.com/)
- **Base de datos:** [PostgreSQL](https://www.postgresql.org/) mediante `pg`.
- **Autenticación:** JSON Web Tokens (JWT), `bcryptjs` y cookies HttpOnly.
- **Validación:** [Zod](https://zod.dev/).
- **Documentación API:** [Swagger](https://swagger.io/).
- **Manejo de archivos:** Multer y Cloudinary.
- **Generación de documentos:** [PDFKit](https://pdfkit.org/).
- **Seguridad:** Helmet y CORS.
- **Logging HTTP:** Morgan.

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior.
- [PostgreSQL](https://www.postgresql.org/download/).
- [Git](https://git-scm.com/).

## Instalación

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/TU_USUARIO/SaaS_Interbeaut_Backend.git
   cd SaaS_Interbeaut_Backend
   ```

2. Instalar las dependencias:

   ```bash
   npm install
   ```

## Configuración del entorno

Crear un archivo `.env` a partir de `.env.example`.

En Git Bash:

```bash
cp .env.example .env
```

En PowerShell:

```powershell
Copy-Item .env.example .env
```

Configurar las variables de entorno con los valores correspondientes al entorno local:

- **Servidor:** puerto y entorno de ejecución.
- **Base de datos:** host, puerto, nombre de base de datos, usuario y contraseña.
- **JWT:** secretos y tiempos de expiración para los tokens de acceso y renovación.
- **Cookies:** nombre de la cookie de renovación.
- **Almacenamiento:** directorios para archivos y reportes.
- **Cloudinary:** credenciales del servicio de almacenamiento multimedia.
- **Cloudflare Turnstile:** clave secreta de verificación.

Los valores reales deben mantenerse exclusivamente en el archivo `.env` local o en el sistema seguro de variables de entorno del entorno de despliegue. No deben publicarse en Git.

## Configuración de la base de datos

1. Crear una base de datos PostgreSQL para Interbeaut.
2. Ejecutar los scripts SQL incluidos en `scripts/` en el orden correspondiente:

   ```bash
   psql -U tu_usuario -d interbeaut -f scripts/01_schema.sql
   psql -U tu_usuario -d interbeaut -f scripts/02_seed.sql
   ```

El primer script establece la estructura de la base de datos y el segundo incorpora los datos iniciales definidos para el proyecto.

Utilizar credenciales propias y revisar los datos iniciales antes de habilitar el sistema en un entorno real.

## Ejecución del servidor

Modo desarrollo, con reinicio automático mediante Nodemon:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

Por defecto, el servidor utiliza el puerto `4000`.

## Documentación y pruebas de la API

Con el servidor en ejecución, acceder a Swagger desde:

```text
http://localhost:4000/api/docs
```

Desde esta interfaz se pueden consultar y probar los endpoints documentados.

Las rutas protegidas requieren el mecanismo de autenticación correspondiente. Los tokens de acceso y las cookies de renovación se gestionan de acuerdo con la configuración de autenticación de la API.

## Funcionalidades principales

- Gestión de negocios y arquitectura multi-tenant.
- Autenticación y autorización basada en roles.
- Administración de usuarios y personal.
- Gestión de clientes.
- Administración de servicios y productos.
- Gestión de citas y disponibilidad.
- Procesamiento de ventas.
- Administración de reseñas.
- Gestión de contenido y archivos multimedia.
- Generación de reportes PDF.
- Endpoints de administración de plataforma.
- Validación de solicitudes y manejo centralizado de errores.

## Almacenamiento de archivos

El backend utiliza Multer para gestionar las cargas de archivos y dispone de integración con Cloudinary.

También contempla directorios locales para almacenamiento de archivos y reportes. Las carpetas de almacenamiento se generan según las necesidades de la aplicación.

## Seguridad

- Las credenciales y los secretos se gestionan mediante variables de entorno.
- Las contraseñas se procesan mediante hashing.
- La autenticación utiliza JWT.
- Las cookies de renovación utilizan la configuración HttpOnly correspondiente.
- Las solicitudes se validan mediante esquemas de Zod.
- Helmet y CORS forman parte de las medidas de seguridad de la API.

**Importante:** nunca publicar archivos `.env`, contraseñas, tokens, API keys, credenciales de servicios externos ni información personal o confidencial de terceros.

