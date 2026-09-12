import { 
  PaymentProvider, 
  InitializePaymentData, 
  PaymentInitialization, 
  PaymentVerification, 
  CreatePayoutData, 
  PayoutResult, 
  WebhookResult,
  RefundResult,
  WithdrawalData,      
  WithdrawalResult     
} from '../payment-service';
import crypto from 'crypto';

const FLUTTERWAVE_SECRET = process.env.FLUTTERWAVE_SECRET_KEY;
const FLUTTERWAVE_BASE_URL = 'https://api.flutterwave.com/v3';

export class FlutterwaveProvider implements PaymentProvider {
  name = 'flutterwave';

    async initializePayment(data: InitializePaymentData): Promise<PaymentInitialization> {
    const reference = `TW-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    console.log("📤 Initializing Flutterwave Payment:", {
      amount: data.amount,
      currency: data.currency,
      reference,
      email: data.email
    });

    const response = await fetch(`${FLUTTERWAVE_BASE_URL}/payments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: reference,
        amount: data.amount,
        currency: data.currency,
        redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payments/callback`,
        payment_options: 'card,mobilemoney,ussd',
        customer: {
          email: data.email,
          phone_number: '',
          name: 'Employer',
        },
        customizations: {
          title: 'TaapHire Contract Funding',
          description: `Funding for contract ${data.contractId}`,
          logo: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
        },
        meta: {
          contractId: data.contractId,
          employerId: data.employerId,
          ...data.metadata,
        },
      }),
    });

    const result = await response.json();
    
    console.log("📥 Flutterwave API Response:", result);

    if (result.status !== 'success') {
      console.error("❌ Flutterwave Error:", result);
      throw new Error(result.message || 'Failed to initialize payment');
    }

    // ✅ Handle both possible response structures
    const paymentLink = result.data?.link || result.data?.authorization_url;
    
    if (!paymentLink) {
      console.error("❌ No payment link in response:", result);
      throw new Error('Payment provider did not return a checkout URL');
    }

    return {
      authorizationUrl: paymentLink,
      reference,
    };
  }

  async verifyPayment(reference: string): Promise<PaymentVerification> {
    const response = await fetch(`${FLUTTERWAVE_BASE_URL}/transactions/${reference}/verify`, {
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
      },
    });

    const result = await response.json();
    
    if (result.status !== 'success') {
      throw new Error(result.message || 'Failed to verify payment');
    }

    const data = result.data;
    
    return {
      status: data.status === 'successful' ? 'success' : data.status === 'failed' ? 'failed' : 'pending',
      amount: data.amount,
      currency: data.currency,
      metadata: data.meta,
      providerTxId: data.id,
    };
  }

  async createPayout(data: CreatePayoutData): Promise<PayoutResult> {
    const reference = `TO-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // Note: This is a simplified version. In production, you need to:
    // 1. Create a recipient first using /recipients API
    // 2. Then initiate transfer using /transfers API
    
    const response = await fetch(`${FLUTTERWAVE_BASE_URL}/transfers`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        account_bank: data.recipientAccount, // Bank code
        account_number: data.recipientAccount, // Account number
        amount: data.amount,
        currency: data.currency,
        reference,
        narrative: 'TaapHire Talent Payout',
        meta: {
          talentId: data.talentId,
          contractId: data.contractId,
          ...data.metadata,
        },
      }),
    });

    const result = await response.json();
    
    if (result.status !== 'success') {
      throw new Error(result.message || 'Failed to create payout');
    }

    return {
      status: 'pending', // Flutterwave payouts are async
      payoutId: result.data.id,
      reference,
    };
  }

  async getPaymentStatus(reference: string): Promise<string> {
    const verification = await this.verifyPayment(reference);
    return verification.status;
  }

  async refundPayment(reference: string, amount?: number): Promise<RefundResult> {
    const response = await fetch(`${FLUTTERWAVE_BASE_URL}/transactions/${reference}/refund`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount }),
    });

    const result = await response.json();
    return {
      success: result.status === 'success',
      reference,
    };
  }

  async handleWebhook(payload: any): Promise<WebhookResult> {
    // Verify webhook signature
    const signature = payload.signature || payload.headers?.['verif-hash'];
    const secretHash = crypto
      .createHash('sha256')
      .update(FLUTTERWAVE_SECRET!)
      .digest('hex');

    const verified = signature === secretHash;

    return {
      eventType: payload.event || payload.type,
      data: payload.data,
      verified,
    };
  }
  async initiateWithdrawal(data: WithdrawalData): Promise<WithdrawalResult> {
    const response = await fetch(`${FLUTTERWAVE_BASE_URL}/transfers`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLUTTERWAVE_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        account_bank: data.bankCode,
        account_number: data.accountNumber,
        amount: data.amount,
        currency: data.currency,
        reference: data.reference,
        narration: data.narration,
        beneficiary_name: data.accountName,
      }),
    });

    const result = await response.json();
    if (result.status !== 'success') {
      throw new Error(result.message || 'Failed to initiate withdrawal');
    }

    return {
      status: 'processing', // Flutterwave transfers are async
      providerTxId: result.data.id.toString(),
      reference: data.reference,
    };
  }
}