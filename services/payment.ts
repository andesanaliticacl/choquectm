import type { Order } from "@/types";

export type PaymentStatus = "pending" | "approved" | "rejected" | "cancelled";

/**
 * Contrato para Webpay o Mercado Pago. Sin implementar a propósito: hoy los pedidos son de demostración.
 * Al implementarlo, crear y confirmar el pago en el servidor, con el monto recalculado ahí.
 */
export interface PaymentService {
  createPayment(order: Order, returnUrl: string): Promise<{ paymentId: string; redirectUrl: string }>;
  getStatus(paymentId: string): Promise<PaymentStatus>;
}
