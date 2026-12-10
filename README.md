# Aquí Nomás – Plataforma de Senderismo

## 1. Descripción del proyecto

Aquí Nomás es una plataforma web orientada al senderismo en Quito, Ecuador. Su propósito es facilitar el acceso a información sobre rutas de caminata y, en futuras etapas, permitir que los usuarios puedan organizar recorridos y reservar servicios con guías turísticos.

En esta etapa del proyecto se implementó el módulo de registro, activación de cuentas y autenticación de usuarios.

## 2. Objetivo

Desarrollar una plataforma web que facilite la búsqueda de rutas de senderismo en Quito, ofreciendo información general de los lugares y herramientas para gestionar la participación de los usuarios.

## 3. Tecnologías utilizadas

- **Frontend:** React y Vite.
- **Backend:** Node.js y Express.
- **Base de datos:** MongoDB.
- **ODM:** Mongoose.
- **Autenticación:** JSON Web Token (JWT).
- **Seguridad de contraseñas:** bcrypt.
- **Validación:** Zod.
- **Envío de correos:** Nodemailer.
- **Pruebas:** Postman.
- **Control de versiones:** Git y GitHub.

## 4. Funcionalidades implementadas

- Registro de usuarios.
- Validación de los datos ingresados.
- Verificación de correos electrónicos duplicados.
- Envío de correo electrónico de activación.
- Activación de cuentas mediante token.
- Almacenamiento seguro de contraseñas mediante bcrypt.
- Inicio de sesión con correo y contraseña.
- Generación y verificación de tokens JWT.
- Protección de rutas que requieren autenticación.
- Cierre de sesión.

## 5. Estructura del proyecto

```text
Aqui-Nomas-S9-Implementado/
│
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   └── App.jsx
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

## 6. Instalación y configuración

### 6.1. Clonar el repositorio

```bash
git clone https://github.com/Tatianacarr/Proyecto_WEB.git
```

Ingresar a la carpeta:

```bash
cd Proyecto_WEB
```

### 6.2. Configurar el backend

Ingresar a la carpeta del backend:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear el archivo `.env` a partir de `.env.example` y configurar las siguientes variables:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/aqui_nomas
JWT_SECRET=CLAVE_SECRETA_LARGA_Y_ALEATORIA
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=correo@gmail.com
SMTP_PASS=CONTRASENA_DE_APLICACION
MAIL_FROM="Aquí Nomás <correo@gmail.com>"
```

**Importante:** El archivo `.env` contiene información privada y no debe subirse a GitHub.

### 6.3. Ejecutar el backend

Desde la carpeta `backend`:

```bash
npm run dev
```

El servidor estará disponible en:

```text
http://localhost:3000
```

Para comprobar su funcionamiento:

```text
http://localhost:3000/api/health
```

### 6.4. Configurar y ejecutar el frontend

En la raíz del proyecto, crear o actualizar el archivo `.env` con:

```env
VITE_API_URL=http://localhost:3000/api
```

Luego instalar las dependencias del frontend:

```bash
npm install
```

Ejecutar:

```bash
npm run dev
```

La aplicación estará disponible en:

```text
http://localhost:5173
```

## 7. Endpoints de autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registra un usuario. |
| GET | `/api/auth/activar?token=...` | Activa una cuenta. |
| POST | `/api/auth/login` | Inicia sesión. |
| GET | `/api/auth/me` | Consulta el usuario autenticado. |
| GET | `/api/auth/privado` | Comprueba el acceso a una ruta protegida. |

## 8. Seguridad implementada

- Las contraseñas se almacenan mediante hash con bcrypt.
- Se utiliza JWT para autenticar las solicitudes.
- Las rutas protegidas verifican el token de acceso.
- Los tokens de activación se almacenan mediante hash SHA-256.
- Los enlaces de activación tienen un tiempo de expiración.
- Los tokens de activación no pueden reutilizarse.
- Se validan los datos tanto en el frontend como en el backend.
- Las variables sensibles se mantienen en archivos `.env`.

## 9. Pruebas realizadas

Se realizaron pruebas mediante Postman y la interfaz de la aplicación para comprobar los siguientes escenarios:

1. Registro con datos válidos.
2. Registro con campos obligatorios vacíos.
3. Registro con correo duplicado.
4. Registro con contraseña débil.
5. Contraseñas que no coinciden.
6. Envío del correo de activación.
7. Inicio de sesión sin activar la cuenta.
8. Activación con token válido.
9. Activación con token inválido o expirado.
10. Reutilización de un token de activación.
11. Inicio de sesión con credenciales correctas.
12. Inicio de sesión con credenciales incorrectas.
13. Acceso a una ruta protegida sin autenticación.
14. Cierre de sesión.

## 10. Alcance del proyecto

En esta etapa se implementó el módulo de registro, activación de cuentas y autenticación de usuarios.

Como parte de las siguientes etapas se contempla incorporar el catálogo de rutas de senderismo, imágenes y descripciones de los lugares, información sobre las caminatas, guías turísticos, calendarios, precios y reservas.

## 11. Equipo de desarrollo

Proyecto desarrollado para la asignatura correspondiente al Proyecto Integrador S9.

**Integrantes:** Alisson Quiguango, Karen Lozano y Angui Fierro.

**Institución:** Escuela Politécnica Nacional.
