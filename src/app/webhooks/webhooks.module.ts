import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhooksController } from './controllers/webhooks.controller';
import { WebhooksService } from './services/webhooks.service';
import { Invoice, InvoiceItem } from '../invoices/entities/invoice.entity';
import { Lead, LeadInteraction } from '../leads/entities/lead.entity';
import { InvoicesService } from '../invoices/services/invoices.service';
import { LeadsService } from '../leads/services/leads.service';
import { LeadDetectionService } from '../leads/services/lead-detection.service';
import { NotificationsService } from '../notifications/services/notifications.service';
import { AIModule } from '../ai/ai.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Invoice, InvoiceItem, Lead, LeadInteraction]),
    AIModule,
  ],
  controllers: [WebhooksController],
  providers: [
    WebhooksService,
    InvoicesService,
    LeadsService,
    LeadDetectionService,
    NotificationsService,
  ],
})
export class WebhooksModule {}
