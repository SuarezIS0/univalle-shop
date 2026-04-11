# Univalle Shop - Documentación de Microservicios y Repositorios

## 📦 Información del Proyecto Principal

- **Nombre del Proyecto:** Univalle Shop
- **Descripción:** Tienda virtual para la Universidad del Valle con arquitectura de microservicios
- **URL del Repositorio Principal:** https://github.com/SuarezIS0/univalle-shop.git
- **Organización:** SuarezIS0
- **Plataforma:** GitHub

---

## 🏗️ Microservicios del Proyecto

El proyecto está estructurado en **5 microservicios principales** más el frontend, todos contenidos en un único repositorio monorepo:

### 1. **API Gateway** 🚪
- **Descripción:** Puerta principal del sistema. Actúa como intermediario entre el frontend y los demás microservicios.
- **Dirección Local:** http://localhost:3000
- **Ubicación en Repositorio:**
  - Ruta: `backend/api-gateway/api-gateway/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/backend/api-gateway/api-gateway
- **Puerto:** 3000
- **Responsabilidades:**
  - Enrutamiento de peticiones
  - Comunicación con microservicios internos
  - Exposición de endpoints unificados

---

### 2. **Users Service** 👥
- **Descripción:** Microservicio de autenticación y gestión de usuarios
- **Dirección Local:** http://localhost:3001
- **Ubicación en Repositorio:**
  - Ruta: `backend/users-service/users-service/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/backend/users-service/users-service
- **Puerto:** 3001
- **Base de Datos:** MongoDB (users-db) en puerto 27017
- **Responsabilidades:**
  - Registro de usuarios
  - Autenticación (Login)
  - Gestión de credenciales
  - Tokens JWT
  - Encriptación de contraseñas

---

### 3. **Catalog Service** 📦
- **Descripción:** Microservicio del catálogo de productos
- **Dirección Local:** http://localhost:3002
- **Ubicación en Repositorio:**
  - Ruta: `backend/catalog-service/catalog-service/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/backend/catalog-service/catalog-service
- **Puerto:** 3002
- **Base de Datos:** MongoDB (catalog-db) en puerto 27018
- **Responsabilidades:**
  - Listado de productos
  - Búsqueda y filtrado
  - Gestión de stock
  - Información de productos (precios, descripciones)
  - Seed de datos iniciales

---

### 4. **Orders Service** 🛒
- **Descripción:** Microservicio de carrito de compras y pedidos
- **Dirección Local:** http://localhost:3003
- **Ubicación en Repositorio:**
  - Ruta: `backend/orders-service/orders-service/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/backend/orders-service/orders-service
- **Puerto:** 3003
- **Base de Datos:** MongoDB (orders-db) en puerto 27019
- **Responsabilidades:**
  - Gestión del carrito de compras
  - Creación de pedidos
  - Histórico de compras del usuario
  - Validación de inventario

---

### 5. **Payments Service** 💳
- **Descripción:** Microservicio de procesamiento de pagos
- **Dirección Local:** http://localhost:3004
- **Ubicación en Repositorio:**
  - Ruta: `backend/payments-service/payments-service/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/backend/payments-service/payments-service
- **Puerto:** 3004
- **Base de Datos:** MongoDB (payments-db) en puerto 27020
- **Responsabilidades:**
  - Procesamiento de pagos
  - Confirmación de transacciones
  - Registro de pagos

---

## 🎨 Frontend

- **Nombre:** Shell (Aplicación Principal)
- **Descripción:** Interfaz visual con React y Vite
- **Dirección Local:** http://localhost:5173
- **Ubicación en Repositorio:**
  - Ruta: `frontend/shell/`
  - URL: https://github.com/SuarezIS0/univalle-shop/tree/main/frontend/shell
- **Tecnologías:** React 18, Vite, TypeScript

---

## 📂 Estructura del Repositorio

```
univalle-shop/
├── backend/
│   ├── api-gateway/
│   │   └── api-gateway/
│   ├── users-service/
│   │   └── users-service/
│   ├── catalog-service/
│   │   └── catalog-service/
│   ├── orders-service/
│   │   └── orders-service/
│   ├── payments-service/
│   │   └── payments-service/
│   └── docker-compose.yml
├── frontend/
│   └── shell/
└── DOCUMENTACION.md
```

---

## 🐳 Docker & Composición

**Archivo de Composición:** `docker-compose.yml`
- URL: https://github.com/SuarezIS0/univalle-shop/blob/main/backend/docker-compose.yml

Contiene configuración para:
- 5 instancias de MongoDB (una por microservicio)
- 5 microservicios NestJS (gateway + 4 servicios)
- Networking automático entre contenedores
- Volúmenes de persistencia

---

## 🔗 Enlaces Rápidos

| Componente | Repositorio | URL Local | Puerto |
|---|---|---|---|
| **API Gateway** | https://github.com/SuarezIS0/univalle-shop/tree/main/backend/api-gateway/api-gateway | http://localhost:3000 | 3000 |
| **Users Service** | https://github.com/SuarezIS0/univalle-shop/tree/main/backend/users-service/users-service | http://localhost:3001 | 3001 |
| **Catalog Service** | https://github.com/SuarezIS0/univalle-shop/tree/main/backend/catalog-service/catalog-service | http://localhost:3002 | 3002 |
| **Orders Service** | https://github.com/SuarezIS0/univalle-shop/tree/main/backend/orders-service/orders-service | http://localhost:3003 | 3003 |
| **Payments Service** | https://github.com/SuarezIS0/univalle-shop/tree/main/backend/payments-service/payments-service | http://localhost:3004 | 3004 |
| **Frontend Shell** | https://github.com/SuarezIS0/univalle-shop/tree/main/frontend/shell | http://localhost:5173 | 5173 |
| **Repositorio Principal** | https://github.com/SuarezIS0/univalle-shop.git | - | - |

---

## 📋 Comandos de Acceso

### Clonar el Repositorio
```bash
git clone https://github.com/SuarezIS0/univalle-shop.git
cd univalle-shop
```

### Levantar el Proyecto Completo
```bash
cd backend
docker-compose up --build
```

### Levantar el Frontend (en otra terminal)
```bash
cd frontend/shell
npm install
npm run dev
```

---

## 🏗️ Arquitectura

Cada microservicio sigue la **Arquitectura Hexagonal** con las siguientes capas:

- **Domain:** Entidades y lógica de negocio pura
- **Application:** Casos de uso
- **Infrastructure:** Adaptadores (MongoDB, HTTP, JWT)

---

## 👥 Información del Desarrollador

- **GitHub:** https://github.com/SuarezIS0
- **Proyecto:** univalle-shop
- **Universidad:** Universidad del Valle

---

## 📅 Documento Generado

- **Fecha:** 11 de abril de 2026
- **Versión:** 1.0
- **Tipo:** Documentación de Microservicios y Repositorios

---

**Nota:** Todos los microservicios se encuentran en un único repositorio monorepo. Los enlaces proporcionados apuntan a las carpetas específicas de cada servicio dentro del repositorio principal.
