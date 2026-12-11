# GraphQL Auth API

API de autenticación y autorización para la práctica. Requiere Node.js 20+ y MongoDB Atlas.

## 1. Instalación

```bash
npm install
```

Copia `.env.example` como `.env` y completa:
- `MONGODB_URI`: cadena de conexión de MongoDB Atlas.
- `JWT_SECRET`: frase secreta larga, privada y aleatoria.
- `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: credenciales iniciales del administrador.

No compartas ni subas `.env` a GitHub. En Atlas, crea un usuario de base de datos y agrega tu IP en Network Access. Para una práctica, `0.0.0.0/0` permite conexiones desde cualquier IP; úsalo solo si tu maestro lo exige y con una contraseña fuerte.

## 2. Crear administrador y arrancar

En dos terminales, desde la carpeta del proyecto:

```bash
npm run seed:admin
npm run dev
```

El servidor escucha en `http://localhost:4000/` y el endpoint GraphQL es `/graphql`. Si Apollo Sandbox no aparece en la raíz, abre `http://localhost:4000/graphql` y usa un cliente GraphQL compatible.

## 3. Pruebas en Apollo Sandbox

### Contraseña corta (debe dar BAD_USER_INPUT)

```graphql
mutation {
  register(username: "prueba1", email: "prueba1@correo.com", password: "1234") {
    token
    user { id username role }
  }
}
```

### Registro correcto

```graphql
mutation {
  register(username: "alumno1", email: "alumno1@correo.com", password: "ClaveSegura123") {
    token
    user { id username email role profile { firstName lastName phone } }
  }
}
```

Guarda el token. Debe tener rol `USER`.

### Login incorrecto y correcto

```graphql
mutation {
  login(email: "alumno1@correo.com", password: "incorrecta") {
    token
  }
}
```

```graphql
mutation {
  login(email: "alumno1@correo.com", password: "ClaveSegura123") {
    token
    user { id username role }
  }
}
```

### Encabezado para el usuario normal

En Headers:

```json
{ "Authorization": "Bearer PEGA_AQUI_EL_TOKEN" }
```

### Consultar sesión y actualizar perfil

```graphql
query {
  me { id username email role profile { firstName lastName phone } }
}
```

```graphql
mutation {
  updateMyProfile(firstName: "Nombre", lastName: "Apellido", phone: "6141234567") {
    firstName lastName phone
  }
}
```

### Intentar listar usuarios como USER (debe dar FORBIDDEN)

```graphql
query { users { id username email role } }
```

### Login de administrador

Usa `ADMIN_EMAIL` y `ADMIN_PASSWORD` configurados en `.env`. Reemplaza el token en Headers.

```graphql
query { users { id username email role isActive } }
```

Copia el `id` del usuario normal y ejecuta:

```graphql
mutation {
  deactivateUser(userId: "ID_DEL_USUARIO") {
    id username isActive deletedAt
  }
}
```

Vuelve a poner el token antiguo del usuario normal e intenta `me`: debe dar `UNAUTHENTICATED`. El login de la cuenta desactivada debe dar `FORBIDDEN`.

## 4. Colecciones

Mongoose crea las colecciones `users`, `profiles` y `accesslogs` al insertar documentos. En `users`, el campo `password` debe contener un hash bcrypt, nunca la contraseña original.

## 5. GitHub

El repositorio se publica en GitHub. El archivo `.gitignore` excluye `.env` y `node_modules/`.

## Nota técnica

Este proyecto está preparado como base de implementación, pero la conexión real, las pruebas, las capturas y la publicación deben verificarse con una instancia MongoDB Atlas y credenciales propias. No publiques secretos ni capturas donde se vean.
