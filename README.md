# 🏗️ Univalle Shop - Guía Técnica para Desarrolladores

> Documentación técnica de la arquitectura, patrones y principios implementados en la plataforma de e-commerce Univalle Shop.

## 📋 Tabla de Contenidos

1. [Visión General Técnica](#visión-general-técnica)
2. [Arquitectura de Microservicios](#arquitectura-de-microservicios)
3. [Arquitectura Hexagonal](#arquitectura-hexagonal-ports--adapters)
4. [Principios SOLID](#principios-solid)
5. [Patrón Saga Coreografiado](#patrón-saga-coreografiado)
6. [Outbox Pattern e Idempotencia](#outbox-pattern-e-idempotencia)
7. [Los 5 Microservicios](#los-5-microservicios)
8. [Comunicación Inter-servicio](#comunicación-inter-servicio)
9. [Docker Compose](#docker-compose)
10. [Testing](#testing)
11. [Resumen de Patrones](#resumen-de-patrones)

---

## Visión General Técnica

**Univalle Shop** es una plataforma de e-commerce construida con:

- **Arquitectura de Microservicios** — 5 servicios independientes, cada uno con su propia BD y ciclo de despliegue
- **Arquitectura Hexagonal (Ports & Adapters)** — Dentro de cada servicio, separación estricta entre dominio, aplicación e infraestructura
- **Patrón Saga Coreografiado** — Coordinación distribuida entre servicios sin un orquestador central
- **Patrón Outbox + Idempotencia** — Garantía de entrega de eventos y prevención de procesamiento duplicado

### Stack Tecnológico

```
Frontend:  Next.js 16 + React 19 + TypeScript + Tailwind CSS
Backend:   Node.js + Express + MongoDB + RabbitMQ + JWT
Infra:     Docker Compose (12 contenedores)
```

---

## Arquitectura de Microservicios

### ¿Por qué NO es un monolito modular?

Este proyecto **no es un monolito modular** con carpetas separadas. Es una verdadera arquitectura de microservicios porque cumple con estos criterios:

| Característica | Monolito Modular | Microservicios (Este proyecto) |
|---|---|---|
| **Despliegue** | 1 artefacto JAR/exe | ✅ 5 imágenes Docker independientes |
| **Proceso** | 1 proceso | ✅ 5 procesos escuchando en puertos distintos (3001-3005) |
| **Base de datos** | 1 BD compartida | ✅ 5 instancias MongoDB aisladas |
| **Comunicación** | Llamadas en memoria | ✅ HTTP síncrono + RabbitMQ asíncrono |
| **Consistencia** | ACID transaccional | ✅ Consistencia eventual vía Saga |
| **Escalado** | Vertical del binario completo | ✅ Horizontal por servicio |

### Evidencia en el código

**`orders-service` nunca lee directamente de `mongo-products`.**

Cuando necesita reservar stock, invoca:

```http
POST http://products-service:3003/api/products/:id/reduce-stock
```

Esto pasa por la red, tiene timeout propio, códigos de error independientes y puede fallar sin afectar al servicio de órdenes. El adaptador `HttpProductCatalog` encapsula este acoplamiento.

### Beneficios obtenidos

| Beneficio | Materialización |
|---|---|
| **Desacoplamiento de dominio** | Cambiar la lógica de inventario no requiere redeployar `auth` ni `payments` |
| **Sustitución tecnológica progresiva** | Reemplazar `SimulatedPaymentGateway` por Stripe afecta solo a `payments-service` |
| **Escalado dirigido** | `products-service` puede escalarse independientemente de `auth-service` |
| **Resiliencia ante fallos parciales** | Si `payments-service` cae, el catálogo sigue funcionando |
| **Equipos autónomos** | Cada servicio puede ser owned por un equipo distinto |

### Trade-offs asumidos

- **Complejidad operacional** — Docker Compose orquesta 12 contenedores
- **Consistencia eventual** — La orden no queda confirmada instantáneamente; depende del ciclo del `OutboxRelay` (poll cada 1s)
- **Observabilidad distribuida** — Trazar una orden requiere correlacionar logs de múltiples servicios
- **Latencia adicional** — Cada llamada inter-servicio cruza la red

Estos costos están justificados por el objetivo: **practicar patrones de coordinación entre servicios distribuidos** (Saga, Outbox, idempotencia, gateway).

---

## Arquitectura Hexagonal (Ports & Adapters)

### Estructura general

Cada microservicio sigue este patrón donde **el dominio es el núcleo independiente**:

```
┌──────────────────────────────────────────────────────┐
│              service/src/                             │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │  domain/  ← Lógica de negocio pura           │   │
│  │  ├── entities/                               │   │
│  │  │   ├── Order.js      ← reglas de negocio  │   │
│  │  │   └── Product.js    ← solo lo que el     │   │
│  │  │                       producto necesita  │   │
│  │  ├── repositories/    ← INTERFACES (puertos) │   │
│  │  │   ├── OrderRepository.js                 │   │
│  │  │   └── ProductRepository.js               │   │
│  │  ├── services/        ← INTERFACES (puertos) │   │
│  │  │   ├── PaymentGateway.js                  │   │
│  │  │   ├── EventPublisher.js                  │   │
│  │  │   └── ProductCatalog.js                  │   │
│  │  └── events/                                │   │
│  │      └── DomainEvent.js                     │   │
│  └──────────────────────────────────────────────┘   │
│                       ▲                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  application/  ← Orquestación de casos de uso│   │
│  │  └── use-cases/                              │   │
│  │      ├── CreateOrder.js                      │   │
│  │      ├── ProcessPayment.js                   │   │
│  │      ├── ConfirmOrder.js                     │   │
│  │      └── CancelOrder.js                      │   │
│  └──────────────────────────────────────────────┘   │
│                       ▲                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  infrastructure/     ← Implementaciones       │   │
│  │                                              │   │
│  │  ├── persistence/                            │   │
│  │  │   └── MongoOrderRepository (impl.)        │   │
│  │  ├── messaging/                              │   │
│  │  │   └── RabbitMQEventPublisher (impl.)      │   │
│  │  └── services/                               │   │
│  │      └── BcryptHasher (impl.)                │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │  interfaces/http/  ← Adaptadores HTTP        │   │
│  │  ├── controllers/                            │   │
│  │  ├── middlewares/                            │   │
│  │  └── routes.js                               │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
│  index.js ← Composition Root (inyecta dependencias)  │
└──────────────────────────────────────────────────────┘
```

### Regla fundamental de dependencia

```
interfaces  ──▶  application  ──▶  domain
infrastructure ──▶                  domain
```

**`domain/` NUNCA importa de `application/`, `infrastructure/` ni `interfaces/`.**

Esto permite:

```javascript
// ✅ Un caso de uso se prueba sin Mongo, sin Rabbit, sin red:

class CreateOrderTest {
  async test_should_create_order_when_stock_available() {
    // Mock del puerto
    const mockProductCatalog = {
      reduceStock: jest.fn().mockResolvedValue(true)
    };
    
    const createOrder = new CreateOrder(
      mockProductCatalog,        // inyectado
      mockOrderRepository,       // inyectado
      mockEventPublisher         // inyectado
    );
    
    const result = await createOrder.execute(payload);
    expect(result.status).toBe('pending');
  }
}
```

---

## Principios SOLID

### **S** — Single Responsibility

Cada clase tiene una única razón para cambiar:

```javascript
// ✅ CORRECTO: una razón para cambiar cada clase

class Order {
  // Responsabilidad: reglas de negocio de una orden
  confirm() { this.status = 'confirmed'; }
  cancel() { this.status = 'cancelled'; }
  isValidForPayment() { return this.status === 'pending'; }
}

class CreateOrder {
  // Responsabilidad: orquestar la creación
  async execute(payload) {
    const order = new Order(payload);
    await this.orderRepository.save(order);
    await this.eventPublisher.publish(new OrderCreated(order));
    return order;
  }
}

class OrderController {
  // Responsabilidad: mapear HTTP
  async post(req, res) {
    const order = await this.createOrder.execute(req.body);
    res.json({ success: true, data: order });
  }
}
```

### **O** — Open/Closed

Agregar Stripe sin modificar `ProcessPayment`:

```javascript
// Puerto (interface en domain/services)
class PaymentGateway {
  async charge(cardToken, amount) {
    throw new Error('Not implemented');
  }
}

// Adaptador 1: SimulatedPaymentGateway
class SimulatedPaymentGateway extends PaymentGateway {
  async charge(cardToken, amount) {
    const lastDigit = parseInt(cardToken[cardToken.length - 1]);
    return {
      success: lastDigit % 2 === 0,  // par = aprobado
      transactionId: `txn_${Date.now()}`,
      amount
    };
  }
}

// Adaptador 2: StripePaymentGateway (intercambiable)
class StripePaymentGateway extends PaymentGateway {
  async charge(cardToken, amount) {
    const charge = await stripe.charges.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      source: cardToken
    });
    return {
      success: charge.paid,
      transactionId: charge.id,
      amount: charge.amount / 100
    };
  }
}
```

**Composition Root (`index.js`):**

```javascript
// El único lugar que conoce las concreciones
const PaymentGateway = process.env.PAYMENT_ADAPTER === 'stripe'
  ? require('./infrastructure/services/StripePaymentGateway')
  : require('./infrastructure/services/SimulatedPaymentGateway');

const paymentGateway = new PaymentGateway();

const processPayment = new ProcessPayment(
  paymentGateway,        // inyección
  paymentRepository,
  outboxRepository,
  processedEventStore
);
```

**Resultado:** Cambiar a Stripe requiere:
1. Crear `StripePaymentGateway.js`
2. Cambiar 1 línea en `index.js`
3. **Cero cambios** en `application/use-cases/ProcessPayment.js`

### **L** — Liskov Substitution

Cualquier `PaymentGateway`, `OrderRepository` o `EventPublisher` que implemente la interfaz puede reemplazarse sin romper:

```javascript
// Este código funciona igual con cualquier PaymentGateway
const paymentGateway = new SimulatedPaymentGateway();
// o
const paymentGateway = new StripePaymentGateway();
// o
const paymentGateway = new WompiPaymentGateway();

const result = await paymentGateway.charge(token, amount);
// Comportamiento idéntico sin conocer la implementación
```

### **I** — Interface Segregation

Los puertos son pequeños y enfocados:

```javascript
// ✅ CORRECTO: interfaces pequeñas y específicas

class Hasher {
  async hash(plaintext) { /* ... */ }
  async compare(plaintext, hash) { /* ... */ }
}

class TokenService {
  sign(payload) { /* ... */ }
  verify(token) { /* ... */ }
}

class OrderClient {
  async getOrder(orderId) { /* ... */ }
}

class ProcessedEventStore {
  async markAsProcessed(eventId) { /* ... */ }
  async isAlreadyProcessed(eventId) { /* ... */ }
}

// ❌ MAL: una interfaz gigante
class AuthServiceGigante {
  async hash() { /* ... */ }
  async compare() { /* ... */ }
  sign() { /* ... */ }
  verify() { /* ... */ }
  async getOrder() { /* ... */ }
  async markAsProcessed() { /* ... */ }
  // + 20 métodos más...
}
```

### **D** — Dependency Inversion

Los casos de uso dependen de **abstracciones**, no de implementaciones concretas:

```javascript
// ✅ CORRECTO: depende de abstracciones

class ProcessPayment {
  constructor(
    paymentGateway,      // abstracción
    paymentRepository,   // abstracción
    outboxRepository,    // abstracción
    processedEventStore  // abstracción
  ) {
    this.paymentGateway = paymentGateway;
    this.paymentRepository = paymentRepository;
    this.outboxRepository = outboxRepository;
    this.processedEventStore = processedEventStore;
  }

  async execute(payload) {
    // Usa las abstracciones, nunca instancia concretos
    const result = await this.paymentGateway.charge(...);
    await this.paymentRepository.save(...);
  }
}

// ❌ MAL: depende de implementaciones concretas
class ProcessPaymentBad {
  constructor() {
    this.paymentGateway = new SimulatedPaymentGateway(); // acoplado
    this.repository = new MongoPaymentRepository();      // acoplado
  }
}
```

---

## Patrón Saga Coreografiado

### Problema sin Saga

Una orden involucra coordinar tres servicios. **No hay transacción ACID distribuida**. Sin la saga, no hay forma de garantizar consistencia:

```
❌ Sin Saga:
  1. orders-service crea orden
  2. products-service reduce stock ✅
  3. payments-service crashea ❌
  4. Stock quedó reducido pero pago nunca fue procesado
  5. Inconsistencia permanente
```

### Solución: Saga Coreografiada

Cada servicio reacciona a eventos del bus y emite los suyos. No existe un coordinador central. El estado se reconcilia mediante **consistencia eventual**.

### Flujo típico (camino feliz)

```
1️⃣ Cliente HTTP:
   POST /api/orders { userId, items: [{productId, qty}] }

2️⃣ orders-service (CreateOrder):
   a) Valida que el usuario existe (token JWT)
   b) Para cada item, invoca HTTP:
      POST /api/products/:id/reduce-stock { quantity }
      → Si respuesta es 409, orden se rechaza
      → Si es 200, stock es reservado
   c) Crea Order(status='pending') en su BD
   d) Publica evento OrderCreated en tabla outboxevents
   e) OutboxRelay lee outboxevents cada 1s y publica en RabbitMQ

3️⃣ RabbitMQ exchange (domain-events):
   → routing key: 'order.created'
   → payload: {orderId, userId, items, amount}

4️⃣ payments-service (ProcessPayment):
   a) Recibe el evento desde RabbitMQ
   b) Invoca la pasarela: paymentGateway.charge(cardToken, amount)
   c) Persiste Payment(status='approved'|'failed')
   d) Publica payment.approved o payment.failed en outboxevents
   e) OutboxRelay publica en RabbitMQ

5️⃣ RabbitMQ → orders-service:
   a) Recibe payment.approved
   b) Ejecuta ConfirmOrder(orderId)
   c) Order(status='confirmed')
   ✅ TRANSACCIÓN EXITOSA
```

### Flujo de compensación (pago rechazado)

```
4️⃣ payments-service:
   PaymentGateway.charge() retorna {success: false}
   → Publica payment.failed
   → OutboxRelay → RabbitMQ

5️⃣ orders-service (HandlePaymentFailed):
   a) Recibe payment.failed
   b) Ejecuta CancelOrder(orderId)
   c) Order(status='cancelled')
   d) Publica order.cancelled en outboxevents

6️⃣ RabbitMQ → products-service (HandleOrderCancelled):
   a) Recibe order.cancelled con items
   b) Para cada item, ejecuta ReleaseStock(productId, qty)
   c) Product.stock += qty (reversión del paso 2b)
   ✅ TRANSACCIÓN COMPENSADA (rollback distribuido)
```

### Diagrama de eventos RabbitMQ

```
exchange: domain-events (topic, durable)
│
├─ routing_key: 'order.created'
│  ├─ queue: payments.order-events
│  └─ consumer: payments-service → ProcessPayment
│
├─ routing_key: 'payment.approved'
│  ├─ queue: orders.payment-events
│  └─ consumer: orders-service → ConfirmOrder
│
├─ routing_key: 'payment.failed'
│  ├─ queue: orders.payment-events
│  └─ consumer: orders-service → CancelOrder
│
└─ routing_key: 'order.cancelled'
   ├─ queue: products.order-events
   └─ consumer: products-service → ReleaseStock
```

### Tabla de eventos

| Routing key | Productor | Consumidor | Payload |
|---|---|---|---|
| `order.created` | `orders` | `payments` | `{orderId, userId, items, amount, cardToken}` |
| `payment.approved` | `payments` | `orders` | `{orderId, paymentId, userId, amount, transactionId}` |
| `payment.failed` | `payments` | `orders` | `{orderId, paymentId, userId, amount, reason}` |
| `order.cancelled` | `orders` | `products` | `{orderId, userId, reason, items:[{productId, qty}]}` |

---

## Outbox Pattern e Idempotencia

### Problema 1: Pérdida de eventos

Sin Outbox, si escribimos en la BD y luego RabbitMQ se cae:

```javascript
// ❌ MAL: pérdida potencial de evento
const payment = new Payment(payload);
await this.paymentRepository.save(payment); // ← éxito

// Si RabbitMQ cae aquí:
await this.eventPublisher.publish(new PaymentApproved(payment)); // ← evento perdido
// → inconsistencia permanente
```

### Solución: Outbox Pattern

Los eventos se escriben **en la misma transacción** que el cambio de estado:

```javascript
// ✅ CORRECTO: transacción local
const payment = new Payment(payload);
const event = new PaymentApproved(payment);

// Ambos se escriben atómicamente en la misma base de datos
await this.paymentRepository.save(payment);
await this.outboxRepository.save(event);  // mismo documento/tabla

// Si algo falla, ambos fallan y se reintenta
```

**OutboxRelay** (worker que corre cada segundo):

```javascript
class OutboxRelay {
  async publishPendingEvents() {
    // Lee eventos no publicados
    const events = await this.outboxRepository.findUnpublished();
    
    for (const event of events) {
      try {
        // Publica a RabbitMQ
        await this.eventPublisher.publish(event);
        
        // Marca como publicado solo después de éxito
        await this.outboxRepository.markAsPublished(event.id);
      } catch (err) {
        console.error(`Failed to publish event ${event.id}:`, err);
        // Reintenta en el próximo tick (1s después)
      }
    }
  }
}

// Corre cada segundo
setInterval(() => outboxRelay.publishPendingEvents(), 1000);
```

**Estructura en MongoDB:**

```javascript
db.outboxevents.find()
// {
//   _id: ObjectId("..."),
//   eventType: "PaymentApproved",
//   aggregate: "Payment",
//   aggregateId: "pay_123",
//   payload: {
//     orderId: "ord_456",
//     amount: 100,
//     transactionId: "txn_abc"
//   },
//   createdAt: ISODate("2024-01-01T10:00:00Z"),
//   publishedAt: null,  // null = pendiente, fecha = publicado
//   retries: 0
// }
```

### Problema 2: Redelivery (procesamiento duplicado)

RabbitMQ puede reentregar el mismo evento si el consumidor crashea antes de hacer ACK:

```
1. RabbitMQ envía evento
           ↓
2. products-service procesa:
   ReleaseStock(productId, 5)
   stock = 100 + 5 = 105 ✅
           ↓
3. Antes de hacer ACK, crashea ❌
           ↓
4. RabbitMQ reentrega el mismo evento
           ↓
5. products-service procesa de nuevo:
   ReleaseStock(productId, 5)
   stock = 105 + 5 = 110 ❌ DUPLICADO
```

### Solución: Idempotencia con ProcessedEventStore

Antes de procesar, registramos el evento:

```javascript
class HandleOrderCancelled {
  async execute(event) {
    try {
      // Intenta registrar que este evento fue procesado
      await this.processedEventStore.markAsProcessed(event.id);
    } catch (err) {
      // Si falla por unique constraint, ya fue procesado
      if (err.code === 11000) {
        console.log(`Event ${event.id} already processed`);
        return;  // ← skip, no procesar de nuevo
      }
      throw err;
    }

    // Aquí sabemos que es la primera vez que procesamos
    for (const item of event.payload.items) {
      await this.releaseStock.execute({
        productId: item.productId,
        quantity: item.quantity
      });
    }
  }
}
```

**MongoDB Schema:**

```javascript
// Crear índice ÚNICO en eventId
db.processedevents.createIndex({ eventId: 1 }, { unique: true });

// Documento típico:
db.processedevents.findOne()
// {
//   _id: ObjectId("..."),
//   eventId: "evt_abc123",
//   eventType: "OrderCancelled",
//   processedAt: ISODate("2024-01-01T10:00:05Z"),
//   aggregateId: "ord_456"
// }
```

**Flujo con idempotencia:**

```
Primer intento:
1. RabbitMQ envía evento evt_abc123
2. Intenta insertar en processedevents con unique key evt_abc123
   → Éxito ✅
3. Ejecuta ReleaseStock
4. Hace ACK

Segundo intento (redelivery):
1. RabbitMQ reentrega evento evt_abc123
2. Intenta insertar en processedevents con unique key evt_abc123
   → Falla con error 11000 (duplicate key)
3. Detecta duplicado, no ejecuta ReleaseStock
4. Hace ACK (idempotencia garantizada)
```

---

## Los 5 Microservicios

### 1️⃣ `auth-service` (puerto 3001)

**Responsabilidad:** Autenticación y autorización

**Casos de uso:**
- `RegisterUser` — valida email `@correounivalle.edu.co` y crea usuario con contraseña hasheada
- `LoginUser` — valida credenciales y retorna JWT
- `VerifyToken` — verificado por otros servicios

**Puertos:**
- `Hasher` (bcryptjs)
- `TokenService` (JWT)
- `UserRepository` (MongoDB)

**Ejemplo de lógica de dominio:**

```javascript
// domain/entities/User.js
class User {
  constructor(email, hashedPassword) {
    // Regla de dominio: solo emails de Univalle
    if (!email.endsWith('@correounivalle.edu.co') && 
        !email.endsWith('@univalle.edu.co')) {
      throw new Error('Invalid email domain');
    }
    this.email = email;
    this.password = hashedPassword;
    this.role = 'user';
    this.createdAt = new Date();
  }

  static async create(email, plainPassword, hasher) {
    const hashedPassword = await hasher.hash(plainPassword);
    return new User(email, hashedPassword);
  }

  async validatePassword(plainPassword, hasher) {
    return await hasher.compare(plainPassword, this.password);
  }
}
```

---

### 2️⃣ `users-service` (puerto 3002)

**Responsabilidad:** Perfil de usuario y promoción a admin

**Casos de uso:**
- `GetUser` — obtener perfil
- `UpdateUser` — actualizar información personal
- `PromoteToAdmin` — requiere secreto compartido `ADMIN_PROMOTE_SECRET`

---

### 3️⃣ `products-service` (puerto 3003)

**Responsabilidad:** Catálogo e inventario

**Casos de uso:**
- `ListProducts` (GET, públicamente accesible)
- `GetProduct` (GET, público)
- `CreateProduct` (POST, requiere ser admin)
- `ReduceStock` (POST, invocado internamente por orders-service)
- `ReleaseStock` (ejecutado al recibir evento order.cancelled)
- `SeedCatalog` (bootstrap inicial)

**Comunicación:**
- **HTTP síncrono:** `orders-service` → `POST /api/products/:id/reduce-stock`
- **Asíncrono (RabbitMQ):** suscrita a `order.cancelled` → `ReleaseStock`

**Ejemplo de ReduceStock:**

```javascript
// application/use-cases/ReduceStock.js
class ReduceStock {
  constructor(productRepository) {
    this.productRepository = productRepository;
  }

  async execute(productId, quantity) {
    const product = await this.productRepository.findById(productId);
    
    if (!product) {
      throw new ProductNotFound(productId);
    }
    
    if (product.stock < quantity) {
      throw new InsufficientStock(
        `Requested: ${quantity}, Available: ${product.stock}`
      );
    }
    
    // Método de dominio
    product.reduceStock(quantity);
    await this.productRepository.save(product);
    
    return product;
  }
}

// domain/entities/Product.js
class Product {
  reduceStock(quantity) {
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }
    this.stock -= quantity;
  }

  releaseStock(quantity) {
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }
    this.stock += quantity;
  }
}
```

---

### 4️⃣ `orders-service` (puerto 3004)

**Responsabilidad:** Crear y gestionar órdenes

**Casos de uso:**
- `CreateOrder` — HTTP síncrono a products.reduceStock, crea orden en pending
- `ConfirmOrder` — consumed `payment.approved`, transiciona a confirmed
- `CancelOrder` — consumed `payment.failed`, transiciona a cancelled, publica `order.cancelled`
- `GetOrder` — obtener orden por ID
- `ListOrders` — listar órdenes del usuario actual (o todas si admin)

**Orquestación de Saga:**

```javascript
// application/use-cases/CreateOrder.js
class CreateOrder {
  constructor(productCatalog, orderRepository, eventPublisher) {
    this.productCatalog = productCatalog;
    this.orderRepository = orderRepository;
    this.eventPublisher = eventPublisher;
  }

  async execute(payload) {
    const order = new Order(payload.userId, payload.items);
    
    // Paso 1: Reservar stock (HTTP síncrono)
    for (const item of order.items) {
      try {
        await this.productCatalog.reduceStock(
          item.productId, 
          item.quantity
        );
      } catch (err) {
        // Stock insuficiente → rechazar orden antes de persistir
        throw new OrderCreationFailed(
          `Insufficient stock for product ${item.productId}`
        );
      }
    }
    
    // Paso 2: Persistir orden en estado "pending"
    order.status = 'pending';
    await this.orderRepository.save(order);
    
    // Paso 3: Publicar evento para pagos (outbox)
    await this.eventPublisher.publish(
      new OrderCreated(order.id, order.userId, order.items, order.total)
    );
    
    return order;
  }
}
```

---

### 5️⃣ `payments-service` (puerto 3005)

**Responsabilidad:** Procesar pagos y coordinar saga

**Casos de uso:**
- `ProcessPayment` — cobra tarjeta y publica resultado en outbox
- `ListPaymentsByOrder` — obtener historial de intentos de pago

**Flujo de ProcessPayment:**

```javascript
// application/use-cases/ProcessPayment.js
class ProcessPayment {
  constructor(
    paymentGateway,
    paymentRepository,
    orderClient,
    outboxRepository,
    processedEventStore
  ) {
    this.paymentGateway = paymentGateway;
    this.paymentRepository = paymentRepository;
    this.orderClient = orderClient;
    this.outboxRepository = outboxRepository;
    this.processedEventStore = processedEventStore;
  }

  async execute(payload) {
    const { orderId, userId, amount, cardToken } = payload;
    
    // Verificar que la orden existe
    const order = await this.orderClient.getOrder(orderId);
    if (!order) {
      throw new OrderNotFound(orderId);
    }

    // Intentar cobro en la pasarela
    const gatewayResult = await this.paymentGateway.charge(
      cardToken,
      amount
    );

    // Crear entidad de pago
    const payment = new Payment({
      orderId,
      userId,
      amount,
      status: gatewayResult.success ? 'approved' : 'failed',
      transactionId: gatewayResult.transactionId,
      failureReason: gatewayResult.reason
    });

    // Guardar pago en BD
    await this.paymentRepository.save(payment);

    // Crear evento y guardar en outbox (atómico)
    const event = gatewayResult.success
      ? new PaymentApproved(orderId, payment.id, amount, gatewayResult.transactionId)
      : new PaymentFailed(orderId, payment.id, amount, gatewayResult.reason);

    await this.outboxRepository.save(event);

    return payment;
  }
}
```

---

## Comunicación Inter-servicio

### 1️⃣ HTTP Síncrono (camino feliz)

Cuando `orders-service` necesita reservar stock:

```javascript
// infrastructure/services/HttpProductCatalog.js
const axios = require('axios');

class HttpProductCatalog {
  constructor(productsServiceUrl) {
    this.baseUrl = productsServiceUrl;  // 'http://products-service:3003'
  }

  async reduceStock(productId, quantity) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/api/products/${productId}/reduce-stock`,
        { quantity },
        { timeout: 5000 }  // timeout corto para fallar rápido
      );
      return response.data.data; // { stock: 10 }
    } catch (err) {
      if (err.response?.status === 409) {
        throw new InsufficientStock();
      }
      if (err.code === 'ECONNREFUSED') {
        throw new ServiceUnavailable('Products service is down');
      }
      throw err;
    }
  }
}
```

**¿Por qué HTTP síncrono?** Porque el resultado es crítico **inmediatamente** — si no hay stock, la orden no puede crearse. Necesitamos la respuesta antes de continuar.

### 2️⃣ RabbitMQ Asíncrono (saga distribuida)

Una vez que la orden existe (`pending`), los pagos y confirmaciones ocurren de forma asíncrona:

```javascript
// infrastructure/messaging/RabbitMQEventPublisher.js
const amqp = require('amqplib');

class RabbitMQEventPublisher {
  async publish(event) {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    const channel = await connection.createChannel();

    // Declarar exchange (topic, durable para sobrevivir restart)
    await channel.assertExchange('domain-events', 'topic', {
      durable: true
    });

    // Preparar mensaje
    const routingKey = event.getRoutingKey();  // e.g., 'payment.approved'
    const message = Buffer.from(JSON.stringify(event.toJSON()));

    // Publicar
    channel.publish('domain-events', routingKey, message, {
      persistent: true  // survive broker restart
    });

    console.log(`Published event: ${routingKey}`);
    
    await channel.close();
    await connection.close();
  }
}
```

**Consumidor de eventos:**

```javascript
// infrastructure/messaging/RabbitMQEventSubscriber.js
class RabbitMQEventSubscriber {
  async subscribe(queueName, routingKey, handler) {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    const channel = await connection.createChannel();

    // Exchange
    await channel.assertExchange('domain-events', 'topic', {
      durable: true
    });

    // Queue
    await channel.assertQueue(queueName, { durable: true });

    // Bind (conectar queue al exchange)
    await channel.bindQueue(queueName, 'domain-events', routingKey);

    console.log(`Subscribed to ${queueName} (${routingKey})`);

    // Consumidor
    channel.consume(queueName, async (msg) => {
      try {
        const event = JSON.parse(msg.content.toString());
        console.log(`Processing event: ${event.eventType}`);
        
        await handler(event);
        
        channel.ack(msg);  // ← ACK solo después de procesar exitosamente
      } catch (err) {
        console.error('Failed to process event:', err);
        channel.nack(msg, false, true);  // nack + requeue
      }
    });
  }
}
```

**Configuración en index.js:**

```javascript
// infrastructure/messaging subscriber
const orderCancelledSubscriber = new RabbitMQEventSubscriber();

const handleOrderCancelled = new HandleOrderCancelled(
  releaseStockUseCase,
  processedEventStore
);

await orderCancelledSubscriber.subscribe(
  'products.order-events',  // queue name
  'order.cancelled',         // routing key
  (event) => handleOrderCancelled.execute(event)
);
```

---

## Docker Compose

### Estructura completa

El archivo `microservices/docker-compose.yml` orquesta 12 contenedores:

```yaml
version: '3.8'

services:
  # API Gateway
  api-gateway:
    build: ./api-gateway
    ports:
      - "8080:8080"
    depends_on:
      - auth-service
      - users-service
      - products-service
      - orders-service
      - payments-service

  # Microservicios
  auth-service:
    build: ./auth-service
    ports:
      - "3001:3001"
    environment:
      MONGO_URI: mongodb://mongo-auth:27017/auth-db
      JWT_SECRET: supersecret-univalle-ecommerce-2026
      NODE_ENV: development
    depends_on:
      - mongo-auth
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 10s
      timeout: 5s
      retries: 3

  products-service:
    build: ./products-service
    ports:
      - "3003:3003"
    environment:
      MONGO_URI: mongodb://mongo-products:27017/products-db
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
      STORAGE_DRIVER: local
    depends_on:
      - mongo-products
      - rabbitmq
    volumes:
      - products-uploads:/app/uploads

  orders-service:
    build: ./orders-service
    ports:
      - "3004:3004"
    environment:
      MONGO_URI: mongodb://mongo-orders:27017/orders-db
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
      PRODUCTS_URL: http://products-service:3003
      JWT_SECRET: supersecret-univalle-ecommerce-2026
    depends_on:
      - mongo-orders
      - rabbitmq
      - products-service

  payments-service:
    build: ./payments-service
    ports:
      - "3005:3005"
    environment:
      MONGO_URI: mongodb://mongo-payments:27017/payments-db
      RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
      ORDERS_URL: http://orders-service:3004
      PAYMENT_ADAPTER: simulated
    depends_on:
      - mongo-payments
      - rabbitmq
      - orders-service

  # MongoDB instances
  mongo-auth:
    image: mongo:7
    volumes:
      - auth-data:/data/db

  mongo-products:
    image: mongo:7
    volumes:
      - products-data:/data/db

  mongo-orders:
    image: mongo:7
    volumes:
      - orders-data:/data/db

  mongo-payments:
    image: mongo:7
    volumes:
      - payments-data:/data/db

  # Message Broker
  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"      # AMQP
      - "15672:15672"    # Management UI
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "ping"]
      interval: 10s
      timeout: 5s
      retries: 3

volumes:
  auth-data:
  products-data:
  orders-data:
  payments-data:
  products-uploads:

networks:
  default:
    name: ecommerce-shared-net
```

### Comandos útiles

```bash
# Levantar todo
docker compose up --build

# Levantar en background
docker compose up -d --build

# Ver estado
docker compose ps

# Ver logs en tiempo real
docker compose logs -f

# Logs de un servicio específico
docker compose logs -f payments-service

# Ejecutar comando en contenedor
docker compose exec payments-service npm test

# Parar todo
docker compose stop

# Apagar y borrar volúmenes (⚠️ pierde datos)
docker compose down -v

# Escalar un servicio (horizontal)
docker compose up --scale products-service=3
```

---

## Testing

### Test unitario (sin dependencias externas)

```javascript
// CreateOrder.test.js
const CreateOrder = require('../CreateOrder');

describe('CreateOrder', () => {
  it('should create order with pending status', async () => {
    // Mocks
    const mockProductCatalog = {
      reduceStock: jest.fn().mockResolvedValue({ stock: 10 })
    };
    const mockOrderRepository = {
      save: jest.fn()
    };
    const mockEventPublisher = {
      publish: jest.fn()
    };

    // Instanciar caso de uso con mocks
    const createOrder = new CreateOrder(
      mockProductCatalog,
      mockOrderRepository,
      mockEventPublisher
    );

    // Ejecutar
    const order = await createOrder.execute({
      userId: 'user123',
      items: [{ productId: 'prod1', quantity: 2 }]
    });

    // Afirmar
    expect(order.status).toBe('pending');
    expect(mockProductCatalog.reduceStock).toHaveBeenCalledWith('prod1', 2);
    expect(mockOrderRepository.save).toHaveBeenCalledWith(order);
    expect(mockEventPublisher.publish).toHaveBeenCalled();
  });

  it('should throw when stock is insufficient', async () => {
    const mockProductCatalog = {
      reduceStock: jest.fn()
        .mockRejectedValue(new InsufficientStock())
    };

    const createOrder = new CreateOrder(mockProductCatalog);

    await expect(
      createOrder.execute({
        userId: 'user123',
        items: [{ productId: 'prod1', quantity: 100 }]
      })
    ).rejects.toThrow(OrderCreationFailed);
  });
});
```

### Test de integración (con MongoDB real)

```javascript
// CreateOrder.integration.test.js
const MongoMemoryServer = require('mongodb-memory-server').MongoMemoryServer;
const CreateOrder = require('../CreateOrder');
const MongoOrderRepository = require('../../infrastructure/persistence/MongoOrderRepository');

describe('CreateOrder Integration', () => {
  let mongoServer;
  let mongoConnection;
  let orderRepository;
  let createOrder;

  beforeAll(async () => {
    // Levantar MongoDB en memoria
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    // Instanciar repositorio real
    orderRepository = new MongoOrderRepository(mongoUri);
    
    createOrder = new CreateOrder(
      mockProductCatalog,
      orderRepository,
      mockEventPublisher
    );
  });

  afterAll(async () => {
    if (mongoServer) await mongoServer.stop();
  });

  it('should persist order to database', async () => {
    const order = await createOrder.execute({
      userId: 'user123',
      items: [{ productId: 'prod1', quantity: 2 }]
    });
    
    // Verificar que se persistió
    const persisted = await orderRepository.findById(order.id);
    
    expect(persisted).toBeTruthy();
    expect(persisted.status).toBe('pending');
    expect(persisted.userId).toBe('user123');
  });
});
```

### Test E2E (contra servicios reales)

```bash
# Levantar stack completo
docker compose up -d

# Esperar a que esté listo
sleep 10

# Seed de productos
curl -X POST http://localhost:8080/api/products/seed

# Promover usuario a admin
curl -X POST http://localhost:8080/api/admin/promote \
  -H "Content-Type: application/json" \
  -d '{"secret":"univalle-admin-seed","email":"admin@correounivalle.edu.co"}'

# Registrarse
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@correounivalle.edu.co",
    "password":"password123"
  }'

# Crear orden
curl -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "items":[{"productId":"prod1","quantity":2}]
  }'

# Procesar pago (último dígito par = aprobado)
curl -X POST http://localhost:8080/api/payments \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId":"ord123",
    "amount":100,
    "cardToken":"4111111111111112"
  }'

# Verificar orden confirmada
curl http://localhost:8080/api/orders/ord123 \
  -H "Authorization: Bearer <JWT>"
```

---

## Resumen de Patrones

| Patrón | Ubicación | Propósito | Ejemplo |
|--------|-----------|----------|---------|
| **Hexagonal** | Dentro de cada servicio | Desacoplar dominio de infraestructura | `domain/`, `infrastructure/`, `application/` separados |
| **Saga Coreografiado** | Entre servicios | Coordinar transacciones distribuidas | `payment.approved` → `ConfirmOrder` → `order.confirmed` |
| **Outbox** | Infraestructura de cada servicio | Garantizar entrega de eventos | `outboxevents` + `OutboxRelay` |
| **Idempotencia** | Consumidores de eventos | Evitar procesamiento duplicado | `processedevents` con unique index |
| **API Gateway** | Frontera de la red | Punto único de entrada, enrutamiento | `api-gateway` proxy a `3001-3005` |
| **Dependency Injection** | Composition Root | Desacoplar dependencias | `index.js` cablea adaptadores |
| **SOLID** | Todo el código | Mantenibilidad y extensibilidad | Single Responsibility, Open/Closed, etc. |

---

## Referencias útiles

- **Next.js Docs:** https://nextjs.org/docs
- **Express.js:** https://expressjs.com
- **MongoDB:** https://docs.mongodb.com
- **RabbitMQ:** https://www.rabbitmq.com/documentation.html
- **Docker Compose:** https://docs.docker.com/compose
- **Domain-Driven Design:** https://martinfowler.com/bliki/DomainDrivenDesign.html
- **Saga Pattern:** https://microservices.io/patterns/data/saga.html
- **Hexagonal Architecture:** https://alistair.cockburn.us/hexagonal-architecture

---

## Contacto y Preguntas

Para dudas sobre la arquitectura o los patrones implementados, consulta la documentación en el repositorio o crea un issue en GitHub.

**Hecho con arquitectura limpia, café institucional y un bus de eventos que nunca duerme. ☕**
