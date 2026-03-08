import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PaymentClientService } from './services/payment-client.service';

@Module({
  imports: [ConfigModule],
  providers: [PaymentClientService],
  exports: [PaymentClientService],
})
export class PaymentModule {}
