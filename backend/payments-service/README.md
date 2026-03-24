# payments-service

Microservicio NestJS (MongoDB) con **integración mínima** con pedidos:

- **POST `/api/payments`**: crea un intent de pago (`PENDING`) para un `orderId` (idempotente por pedido).
- **GET `/api/payments/order/:orderId`**: consulta el pago asociado.
- **GET `/api/payments/:id`**: detalle por id de pago.
- **POST `/api/payments/:id/confirm`**: simula pago exitoso → marca `COMPLETED` y llama a **orders-service** `PATCH /api/orders/:orderId/status` con `{ "status": "PAID" }`.

Variables:

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto HTTP (default `3004`) |
| `MONGO_URI` | URI de MongoDB |
| `ORDERS_SERVICE_URL` | Base URL del servicio de pedidos (ej. `http://orders-service:3003/api`) |

En `docker-compose` del directorio `backend/` el servicio se levanta junto a `mongo-payments`.
