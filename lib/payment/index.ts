import { paymentService } from './payment-service';

// Providers are already registered in PaymentService constructor
// No additional registration needed

// When ready, add Paystack to payment-service.ts constructor:
// this.providers.set('paystack', new PaystackProvider());

export { paymentService };
export * from './payment-service';