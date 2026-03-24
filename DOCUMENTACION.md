## Univalle Shop – Documentación General

### 1. Nombre del proyecto y propósito

**Univalle Shop** es una tienda virtual pensada solo para personas de la Universidad del Valle (estudiantes, docentes, administrativos).

La idea principal es:

- Mostrar un **catálogo** de productos (camisetas, termos, cuadernos, etc.).
- Permitir que los usuarios tengan **carrito de compras** y **pedidos**.
- Separar todo en **microservicios**, para que cada parte sea independiente (usuarios, catálogo, pedidos, etc.).

No es solo una app, también es un ejercicio para practicar:

- Microservicios  
- Arquitectura hexagonal  
- Principios SOLID  
- Contenedores con Docker  

---

### 2. Tecnologías usadas (en palabras simples)

- **Node.js**  
  Es el “motor” que ejecuta JavaScript/TypeScript en el servidor.  
  Piensa en él como el **horno** donde se cocina nuestro código.

- **NestJS**  
  Es el framework usado para el **backend** (API).  
  Nos da una forma ordenada de crear:
  - Rutas (endpoints)
  - Controladores
  - Casos de uso
  - Conexión a bases de datos  
  Es como el **manual de organización** de la cocina: quién hace qué y dónde.

- **React + Vite**  
  - **React**: librería para construir la parte visual (frontend) que ve el usuario en el navegador.  
  - **Vite**: herramienta para levantar el servidor de desarrollo y compilar el frontend.  
  Es la **sala del restaurante**: mesas, cartas, pantallas.

- **MongoDB**  
  Base de datos donde se guardan usuarios, productos y pedidos.  
  Cada microservicio tiene **su propia base** (más independencia).

- **Docker + docker-compose**  
  - Docker: mete cada pieza (servicio) en un contenedor separado.  
  - docker-compose: un archivo para levantar todo junto con un solo comando.  
  Es como una feria de **food trucks**: cada camión es un microservicio.

---

### 3. Mapa del proyecto (carpetas principales)

Piensa en el proyecto como un pequeño centro comercial.

#### Carpeta raíz

- `backend/` → Todo el **backend** (API, microservicios, bases de datos).  
- `frontend/` → La parte visual que ve el usuario (la **web**).  
- `docker-compose.yml` → Plano general que dice qué servicios se levantan con Docker.

#### Dentro de `backend/`

Cada subcarpeta es un microservicio (un “local” diferente):

- `api-gateway/`  
  Es la **puerta principal**.  
  El frontend siempre le habla al gateway, y el gateway se encarga de hablar con los demás servicios.

- `users-service/`  
  Microservicio de **usuarios** (registro, login, autenticación).

- `catalog-service/`  
  Microservicio de **catálogo** (productos, descripciones, precios, stock).  
  Incluye un “seed” que llena algunos productos de ejemplo al iniciar.

- `orders-service/`  
  Microservicio de **carrito y pedidos** (qué tiene cada usuario en su carrito y sus compras).

Dentro de cada microservicio NestJS (`*/<nombre>-service/src`) usamos una estructura similar:

- `domain/`  
  Es el **modelo del mundo**: cómo es un `User`, un `Product`, un `Order`, etc.  
  Son las “reglas del juego” independientes de la tecnología.

- `app/` (application / casos de uso)  
  Aquí viven los **casos de uso**:  
  - “Registrar usuario”  
  - “Hacer login”  
  - “Listar productos”  
  - “Agregar al carrito”  
  - “Hacer checkout”  
  Son como las **recetas** paso a paso de cada acción importante.

- `infrastructure/`  
  Aquí está todo lo que “toca el mundo real”:
  - `controllers/` → Las **puertas HTTP** (rutas) que reciben y devuelven datos.  
  - `persistence/` → Cómo se guarda en MongoDB (esquemas y repositorios).  
  - `security/` → Encriptación de contraseñas, JWT, etc. (en `users-service`).  
  - `seed/` → Datos de ejemplo iniciales (en `catalog-service`).

Esta organización es la base de la **arquitectura hexagonal**:

- El **dominio** y los **casos de uso** están en el centro.  
- La **infraestructura** (Mongo, HTTP, JWT) está en los bordes, conectada por interfaces.

#### Dentro de `frontend/`

- `shell/`  
  App principal de React creada con Vite.
  - `src/App.tsx` → Pantalla principal del catálogo (pide productos y los muestra).  
  - `src/App.css` → Estilos para que se vea bonito.  
  Más adelante aquí se pueden agregar:
    - Pantalla de login
    - Carrito
    - Historial de pedidos

---

### 4. Cómo funciona el flujo (cuando alguien usa la API)

Veamos el ejemplo de **ver el catálogo** (listado de productos), que ya está funcionando.

1. **El usuario abre la web**  
   - Navegador va a `http://localhost:5173` (frontend React).
   - React, en `App.tsx`, hace una petición HTTP a:
     - `GET http://localhost:3000/api/products`

2. **API Gateway recibe la petición**  
   - El gateway (NestJS) tiene un controlador `CatalogGatewayController`.  
   - Ese controlador toma la petición y crea otra llamada interna hacia:
     - `http://catalog-service:3002/api/products`  
     (así se ven los contenedores por dentro con Docker).

3. **Microservicio de Catálogo procesa la petición**  
   - El controlador `ProductsController` recibe `GET /api/products`.
   - Llama al caso de uso `ListProductsUseCase`.
   - El caso de uso le pide los datos al repositorio `ProductMongoRepository`.

4. **Acceso a la base de datos**  
   - `ProductMongoRepository` usa Mongoose para leer la colección `products` en MongoDB (`catalog-db`).  
   - Convierte cada documento de la base de datos en un objeto `Product`.

5. **Respuesta hacia atrás**  
   - `ProductMongoRepository` devuelve la lista al caso de uso.
   - El caso de uso la devuelve al controlador del catálogo.
   - El controlador la devuelve al API Gateway.
   - El API Gateway la devuelve al frontend React.
   - React dibuja las tarjetas con los productos en la pantalla.

Si en lugar de ver productos quisiéramos hacer un pedido, el recorrido sería parecido, pero pasando por el `orders-service` y sus casos de uso (carrito y checkout).

---

### 5. Guía de mantenimiento (¿dónde toco qué?)

Usa esto como mapa rápido cuando quieras cambiar algo.

#### a) “Quiero cambiar cómo se guardan los datos”

Ejemplos:
- Cambiar campos de un producto (agregar talla, color).
- Ajustar cómo se guarda un pedido en Mongo.

Ir a:

- **Usuarios**  
  - Esquema:  
    - `backend/users-service/users-service/src/infrastructure/persistence/schemas/user.schema.ts`  
  - Repositorio (acceso a datos):  
    - `.../persistence/repositories/user-mongo.repository.ts`

- **Productos**  
  - Esquema:  
    - `backend/catalog-service/catalog-service/src/infrastructure/persistence/schemas/product.schema.ts`  
  - Repositorio:  
    - `.../persistence/repositories/product-mongo.repository.ts`

- **Carrito y Pedidos**  
  - Esquemas:  
    - `backend/orders-service/orders-service/src/infrastructure/persistence/schemas/cart.schema.ts`  
    - `backend/orders-service/orders-service/src/infrastructure/persistence/schemas/order.schema.ts`  
  - Repositorios:  
    - `.../persistence/repositories/cart-mongo.repository.ts`  
    - `.../persistence/repositories/order-mongo.repository.ts`

Piensa: **bodega y forma de guardar cajas** → `infrastructure/persistence`.

---

#### b) “Quiero crear una nueva ruta / endpoint”

Ejemplos:
- `GET /api/products/search`
- `GET /api/users/me`

Tienes dos niveles:

1. **Dentro del microservicio** (lógica real):  
   - Agregas métodos en los controladores:
     - `.../users-service/.../infrastructure/controllers/*.controller.ts`
     - `.../catalog-service/.../infrastructure/controllers/products.controller.ts`
     - `.../orders-service/.../infrastructure/controllers/*.controller.ts`
   - Allí usas decoradores como `@Get('...')`, `@Post('...')`.

2. **En el API Gateway** (puerta principal):  
   - Creas o modificas métodos en:
     - `backend/api-gateway/api-gateway/src/controllers/*-gateway.controller.ts`
   - Estos métodos reciben la petición del frontend y la reenvían al microservicio adecuado.

Piensa: **nueva puerta para los clientes** → `controllers` del microservicio y del gateway.

---

#### c) “Quiero cambiar la lógica de negocio o validaciones”

Ejemplos:
- No permitir correos que no sean de Univalle.  
- Limitar el número máximo de productos en el carrito.  
- Calcular descuentos o impuestos.

Ve a los **casos de uso** y al **dominio**:

- Casos de uso (reglas de proceso):
  - Usuarios:
    - `backend/users-service/users-service/src/app/use-cases/register-user/register-user.use-case.ts`
    - `backend/users-service/users-service/src/app/use-cases/login-user/login-user.use-case.ts`
  - Catálogo:
    - `backend/catalog-service/catalog-service/src/app/use-cases/create-product/create-product.use-case.ts`
    - `backend/catalog-service/catalog-service/src/app/use-cases/list-products/list-products.use-case.ts`
  - Pedidos/Carrito:
    - `backend/orders-service/orders-service/src/app/use-cases/add-to-cart/...`
    - `backend/orders-service/orders-service/src/app/use-cases/get-cart/...`
    - `backend/orders-service/orders-service/src/app/use-cases/checkout/...`

- Dominio (qué es un usuario, un producto, un pedido):
  - Entidades:
    - `backend/*-service/*-service/src/domain/entities/*.entity.ts`

Piensa: **reglas del juego y pasos de cada acción** → `app/use-cases` y `domain/entities`.

---

#### d) “Quiero cambiar lo que ve el usuario en la web”

Ejemplos:
- Modificar cómo se ve cada tarjeta de producto.
- Cambiar colores o textos.

Ve a:

- `frontend/shell/src/App.tsx` → contenido y estructura de la pantalla.
- `frontend/shell/src/App.css` → estilos (colores, tamaños, etc.).

Piensa: **decoración de la sala y carta del menú** → frontend React (`App.tsx`, `App.css`).

---

Con esta guía deberías poder:

- Explicar el proyecto a compañeros sin entrar en detalles técnicos pesados.
- Saber en qué parte tocar si quieres cambiar datos, rutas, reglas o la interfaz.  

Si en el futuro se agregan más microservicios (pagos, búsqueda, recomendaciones), la idea es repetir el mismo patrón de carpetas para que todo se mantenga coherente.

