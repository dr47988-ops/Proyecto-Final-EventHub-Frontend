# EventHub - Frontend

EventHub es una plataforma web Full Stack para la publicación, administración y reservación de eventos. Permite a los organizadores gestionar sus eventos, a los asistentes realizar reservaciones y obtener entradas digitales, y a los administradores supervisar el funcionamiento general del sistema.

## Aplicación desplegada

- Frontend (Vercel): https://eventhub-frontend-flax.vercel.app
- Backend (Render): https://eventhub-backend-mv0l.onrender.com

## Tecnologías utilizadas

- Vue 3
- Vite
- Vue Router
- JavaScript
- HTML5 y CSS3
- Google OAuth 2.0
- Git y GitHub
- Vercel

## Funcionalidades

### Autenticación y seguridad

- Registro de usuarios.
- Inicio y cierre de sesión.
- Inicio de sesión mediante Google.
- Verificación de correo electrónico.
- Reenvío del correo de verificación.
- Recuperación y restablecimiento de contraseña.
- Gestión de sesiones mediante access tokens y refresh tokens.
- Protección de rutas según el rol del usuario.

### Asistente

- Consulta y exploración de eventos.
- Búsqueda y filtrado de eventos.
- Reservación de entradas.
- Cancelación de reservaciones.
- Consulta del historial de reservaciones.
- Entradas digitales con códigos QR.
- Comentarios y calificaciones de eventos.
- Panel de cuenta personal.

### Organizador

- Creación y administración de eventos.
- Edición, publicación y cancelación de eventos.
- Carga de imágenes.
- Consulta de reservaciones.
- Dashboard con estadísticas.
- Consulta de disponibilidad y ocupación.
- Generación y descarga de reportes PDF y CSV.
- Validación de entradas de sus eventos.

### Administrador

- Administración de usuarios.
- Consulta de organizadores.
- Administración de categorías.
- Consulta de eventos y reservaciones.
- Moderación de comentarios.
- Dashboard con estadísticas generales.
- Generación y descarga de reportes.
- Verificación de entradas digitales.

### Interfaz de usuario

- Diseño responsive.
- Modo claro y oscuro.
- Navegación diferenciada según el rol.
- Formularios con validaciones.
- Notificaciones y mensajes de error.
- Indicadores y estadísticas dinámicas.

## Arquitectura

El frontend es una aplicación independiente desarrollada con Vue 3 que consume la API REST del backend mediante HTTP.

El sistema utiliza:

- Vercel para el alojamiento del frontend.
- Render para el alojamiento del backend.
- MongoDB Atlas para la persistencia de datos.
- Amazon S3 para imágenes y reportes.
- Amazon SES para notificaciones por correo electrónico.
- AWS Lambda para el procesamiento de reportes.
- Amazon API Gateway para la comunicación con Lambda.
- Amazon EventBridge Scheduler para tareas programadas.

Las integraciones con AWS se gestionan principalmente desde el backend.

## Requisitos previos

- Node.js.
- npm.
- Git.
- Backend de EventHub configurado y funcionando.
- Cliente OAuth de Google configurado.

## Instalación local

### 1. Clonar el repositorio

```bash
git clone https://github.com/dr47988-ops/Proyecto-Final-EventHub-Frontend.git
```

### 2. Entrar a la carpeta

```bash
cd Proyecto-Final-EventHub-Frontend
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto con la siguiente variable:

```env
VITE_GOOGLE_CLIENT_ID=
```

El valor debe corresponder al cliente OAuth de Google configurado para EventHub.

No se deben almacenar contraseñas ni credenciales privadas en el frontend.

### 5. Ejecutar el proyecto

```bash
npm run dev
```

Abrir en el navegador:

http://localhost:5173/

El backend local debe estar ejecutándose en:

http://localhost:3000

## Compilación para producción

```bash
npm run build
```

Los archivos compilados se generan en la carpeta `dist`.

Para visualizar la compilación localmente:

```bash
npm run preview
```

## Comunicación con el backend

El frontend utiliza rutas relativas `/api` para consumir los endpoints del backend.

En desarrollo, Vite redirige las solicitudes al backend local mediante su configuración de proxy.

En producción, Vercel redirige las solicitudes al backend desplegado en Render mediante la configuración del archivo `vercel.json`.

## Repositorio del backend

https://github.com/dr47988-ops/Proyecto-Final-EventHub-Backend

La documentación técnica de los endpoints, modelos de datos, pruebas automatizadas e integraciones Cloud se encuentra en el repositorio del backend.

## Despliegue

El frontend se encuentra desplegado en Vercel y conectado al repositorio de GitHub.

La rama `main` contiene la versión destinada a producción.

La variable `VITE_GOOGLE_CLIENT_ID` debe estar configurada en el entorno de Vercel.

## Consideraciones

- El backend utiliza un servicio de alojamiento gratuito que puede presentar una demora inicial después de un periodo de inactividad.
- Amazon SES se encuentra en modo sandbox, por lo que el envío de correos está limitado a destinatarios verificados.
- Las credenciales privadas se administran desde el backend y los servicios Cloud.

## Trabajo colaborativo

- Trabajar en ramas independientes durante el desarrollo.
- Revisar los cambios antes de integrarlos en la rama principal.
- Comprobar el funcionamiento del proyecto antes de subir modificaciones.
- Mantener un historial de commits descriptivo.
- No publicar contraseñas, tokens privados ni archivos `.env`.

## Proyecto académico

EventHub fue desarrollado como proyecto final de Ingeniería en Software de la Universidad Técnica Nacional (UTN).