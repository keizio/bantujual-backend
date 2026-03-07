import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsController } from './controllers/leads.controller';
import { LeadsService } from './services/leads.service';
import { LeadDetectionService } from './services/lead-detection.service';
import { Lead, LeadInteraction } from './entities/lead.entity';
import { InvoicesModule } from '../invoices/invoices.module';
import { AIModule } from '../ai/ai.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, LeadInteraction]),
    InvoicesModule,
    AIModule,
  ],
  controllers: [LeadsController],
  providers: [LeadsService, LeadDetectionService],
  exports: [LeadsService, LeadDetectionService],
})
export class LeadsModule {}
