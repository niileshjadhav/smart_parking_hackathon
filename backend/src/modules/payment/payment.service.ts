import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  private stripe: Stripe;
  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
    });
  }

  async createPaymentIntent(amount: number, currency: string = 'inr'): Promise<{ clientSecret: string, paymentIntentId: string }> {
    // Stripe minimum amount for INR is 50 paise (0.50 INR)
    // Amount should already be in smallest currency unit (paise for INR)
    const minimumAmount = currency === 'inr' ? 50 : 50; // 50 paise (₹0.50) for INR
    const finalAmount = Math.max(amount, minimumAmount);
        
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: finalAmount,
      currency,
      automatic_payment_methods: { enabled: true },
    });
    return { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id };
  }

  async retrievePaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent | null> {
    try {
      return await this.stripe.paymentIntents.retrieve(paymentIntentId);
    } catch (error) {
      return null;
    }
  }
}
