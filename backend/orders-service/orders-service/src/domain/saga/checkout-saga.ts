/**
 * Patrón SAGA para la transacción de Checkout
 * 
 * Este archivo implementa el patrón SAGA de orquestación para coordinar
 * la transacción distribuida entre Orders Service y Payments Service.
 * 
 * El flujo es:
 * 1. Crear orden (PENDING)
 * 2. Registrar pago en payments-service
 * 3. Si el pago falla, compensar (eliminar orden y restaurar carrito)
 * 4. Si el pago es exitoso, marcar orden como CONFIRMED
 * 
 * SAGA Type: Orchestration con Compensating Transactions
 */

export interface SagaStep {
  name: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'COMPENSATED';
  compensationFn?: () => Promise<void>;
}

export interface CheckoutSagaState {
  userId: string;
  orderId: string;
  paymentId?: string;
  steps: SagaStep[];
  error?: Error;
}

export abstract class CheckoutSaga {
  /**
   * Paso 1: Crear orden en la base de datos
   * Preguntar: ¿Es seguro crear la orden antes de confirm el pago?
   * Respuesta: SÍ, porque tenemos una compensación (paso 4)
   */
  abstract createOrder(
    userId: string,
    items: Array<{ productId: string; quantity: number; price: number }>,
    total: number,
  ): Promise<{ id: string }>;

  /**
   * Paso 1-Compensación: Eliminar la orden creada (rollback)
   * Se ejecuta si los pasos posteriores fallan
   */
  abstract compensateOrderCreation(orderId: string): Promise<void>;

  /**
   * Paso 2: Registrar pago en payments-service
   */
  abstract registerPayment(
    orderId: string,
    userId: string,
    amount: number,
  ): Promise<{ id: string; status: string }>;

  /**
   * Paso 2-Compensación: Cancelar el pago (si payments-service lo soporta)
   */
  abstract compensatePayment(paymentId: string): Promise<void>;

  /**
   * Paso 3: Limpiar carrito
   * Se ejecuta SOLO después de confirmar el pago
   */
  abstract clearCart(userId: string): Promise<void>;

  /**
   * Paso 3-Compensación: Restaurar los items del carrito
   */
  abstract compensateClearCart(userId: string): Promise<void>;

  /**
   * Finalizar la SAGA: Marcar orden como CONFIRMED
   */
  abstract confirmOrder(orderId: string, paymentId: string): Promise<void>;

  /**
   * Ejecutar la SAGA con manejo de errores y compensaciones
   */
  async executeCheckoutSaga(
    userId: string,
    items: Array<{ productId: string; quantity: number; price: number }>,
    total: number,
  ): Promise<CheckoutSagaState> {
    const state: CheckoutSagaState = {
      userId,
      orderId: '',
      steps: [],
    };

    try {
      // PASO 1: Crear orden
      console.log('[SAGA] Step 1: Creating order...');
      const orderResult = await this.createOrder(userId, items, total);
      state.orderId = orderResult.id;
      state.steps.push({
        name: 'CreateOrder',
        status: 'COMPLETED',
        compensationFn: async () => {
          await this.compensateOrderCreation(state.orderId);
        },
      });

      // PASO 2: Registrar pago
      console.log('[SAGA] Step 2: Registering payment...');
      const paymentResult = await this.registerPayment(
        state.orderId,
        userId,
        total,
      );
      state.paymentId = paymentResult.id;
      state.steps.push({
        name: 'RegisterPayment',
        status: 'COMPLETED',
        compensationFn: async () => {
          await this.compensatePayment(state.paymentId!);
        },
      });

      // PASO 3: Limpiar carrito
      console.log('[SAGA] Step 3: Clearing cart...');
      await this.clearCart(userId);
      state.steps.push({
        name: 'ClearCart',
        status: 'COMPLETED',
        compensationFn: async () => {
          await this.compensateClearCart(userId);
        },
      });

      // PASO 4: Confirmar orden
      console.log('[SAGA] Step 4: Confirming order...');
      await this.confirmOrder(state.orderId, state.paymentId);
      state.steps.push({
        name: 'ConfirmOrder',
        status: 'COMPLETED',
      });

      console.log('[SAGA] Checkout SAGA completed successfully');
      return state;
    } catch (error) {
      console.error('[SAGA] Error in checkout SAGA, executing compensations...');
      state.error = error as Error;

      // Ejecutar compensaciones en orden inverso
      for (let i = state.steps.length - 1; i >= 0; i--) {
        const step = state.steps[i];
        if (step.compensationFn) {
          try {
            console.log(`[SAGA] Compensating step: ${step.name}`);
            await step.compensationFn();
            step.status = 'COMPENSATED';
          } catch (compensationError) {
            console.error(
              `[SAGA] Could not compensate step ${step.name}:`,
              compensationError,
            );
            step.status = 'FAILED';
          }
        }
      }

      throw error;
    }
  }
}
