import { Controller, Post, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('intent')
  async createPaymentIntent(@Body() body: { amount: number }) {
    // Stripe expects amount in paise (smallest currency unit)
    const amount = Math.round(body.amount * 100);
    const intent = await this.paymentService.createPaymentIntent(amount);
    return { clientSecret: intent.clientSecret, paymentIntentId: intent.paymentIntentId };
  }
}
