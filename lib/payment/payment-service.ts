import { FlutterwaveProvider } from './providers/flutterwave';

// ===== PAYMENT INITIALIZATION =====
export interface InitializePaymentData {
  amount: number;
  currency: string;
  email: string;
  contractId: string;
  employerId: string;
  metadata?: Record<string, any>;
}

export interface PaymentInitialization {
  authorizationUrl: string;
  reference: string;
}

// ===== PAYMENT VERIFICATION =====
export interface PaymentVerification {
  status: 'success' | 'failed' | 'pending';
  amount: number;
  currency: string;
  metadata?: any;
  providerTxId: string;
}

// ===== PAYOUTS =====
export interface CreatePayoutData {
  talentId: string;
  contractId: string;
  amount: number;
  currency: string;
  recipientAccount: string;
  metadata?: Record<string, any>;
}

export interface PayoutResult {
  status: 'pending' | 'processing' | 'success' | 'failed';
  payoutId: string;
  reference: string;
}

// ===== WEBHOOKS =====
export interface WebhookResult {
  eventType: string;
  data: any;
  verified: boolean;
}

// ===== REFUNDS =====
export interface RefundResult {
  success: boolean;
  reference: string;
}

// ===== WITHDRAWALS =====
export interface WithdrawalData {
  amount: number;
  currency: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  reference: string;
  narration: string;
}

export interface WithdrawalResult {
  status: 'pending' | 'processing' | 'success' | 'failed';
  providerTxId: string;
  reference: string;
}

// ===== PROVIDER INTERFACE =====
export interface PaymentProvider {
  name: string;
  initializePayment(data: InitializePaymentData): Promise<PaymentInitialization>;
  verifyPayment(reference: string): Promise<PaymentVerification>;
  getPaymentStatus?(reference: string): Promise<string>;
  refundPayment?(reference: string, amount?: number): Promise<RefundResult>;
  createPayout?(data: CreatePayoutData): Promise<PayoutResult>;
  handleWebhook?(payload: any, signature: string): Promise<WebhookResult>;
  initiateWithdrawal(data: WithdrawalData): Promise<WithdrawalResult>;
}

// ===== PAYMENT SERVICE =====
export class PaymentService {
  private providers: Map<string, PaymentProvider>;

  constructor() {
    this.providers = new Map();
    this.providers.set('flutterwave', new FlutterwaveProvider());
  }

  private getProvider(name: string = 'flutterwave'): PaymentProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new Error(`Payment provider ${name} not found`);
    }
    return provider;
  }

  async initializePayment(data: InitializePaymentData, providerName: string = 'flutterwave'): Promise<PaymentInitialization> {
    const provider = this.getProvider(providerName);
    return await provider.initializePayment(data);
  }

  async verifyPayment(reference: string, providerName: string = 'flutterwave'): Promise<PaymentVerification> {
    const provider = this.getProvider(providerName);
    return await provider.verifyPayment(reference);
  }

  async handleWebhook(payload: any, providerName: string = 'flutterwave'): Promise<WebhookResult> {
    const provider = this.getProvider(providerName);
    return await provider.handleWebhook?.(payload, '') || { verified: false, eventType: '', data: null };
  }

  async initiateWithdrawal(data: WithdrawalData, providerName: string = 'flutterwave'): Promise<WithdrawalResult> {
    const provider = this.getProvider(providerName);
    return await provider.initiateWithdrawal(data);
  }
}

export const paymentService = new PaymentService();