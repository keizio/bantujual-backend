import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead, LeadInteraction } from '../entities/lead.entity';
import {
  UpdateLeadDto,
  UpdateLeadStatusDto,
  CreateInteractionDto,
  ConvertToInvoiceDto,
  CreateLeadDto,
} from '../dto/lead.dto';
import { LeadDetectionService } from './lead-detection.service';
import { InvoicesService } from '../../invoices/services/invoices.service';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private leadRepository: Repository<Lead>,
    @InjectRepository(LeadInteraction)
    private leadInteractionRepository: Repository<LeadInteraction>,
    private leadDetectionService: LeadDetectionService,
    private invoicesService: InvoicesService,
  ) {}

  async create(createLeadDto: CreateLeadDto): Promise<Lead> {
    const lead = this.leadRepository.create({
      ...createLeadDto,
      status: 'new',
      processedAt: new Date(),
    });
    return this.leadRepository.save(lead);
  }

  async findAllByUser(userId: string): Promise<Lead[]> {
    return this.leadRepository.find({
      where: { userId },
      relations: ['interactions'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string): Promise<Lead> {
    const lead = await this.leadRepository.findOne({
      where: { id, userId },
      relations: ['interactions'],
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return lead;
  }

  async update(
    id: string,
    userId: string,
    updateLeadDto: UpdateLeadDto,
  ): Promise<Lead> {
    const lead = await this.findById(id, userId);
    Object.assign(lead, updateLeadDto);
    return this.leadRepository.save(lead);
  }

  async updateStatus(
    id: string,
    userId: string,
    updateStatusDto: UpdateLeadStatusDto,
  ): Promise<Lead> {
    const lead = await this.findById(id, userId);

    await this.createInteraction(lead.id, {
      type: 'status_change',
      content: `Status changed from ${lead.status} to ${updateStatusDto.status}`,
    });

    lead.status = updateStatusDto.status;
    return this.leadRepository.save(lead);
  }

  async delete(id: string, userId: string): Promise<void> {
    const lead = await this.findById(id, userId);
    await this.leadRepository.remove(lead);
  }

  async createInteraction(
    leadId: string,
    createInteractionDto: CreateInteractionDto,
  ): Promise<LeadInteraction> {
    const interaction = this.leadInteractionRepository.create({
      leadId,
      ...createInteractionDto,
    });
    return this.leadInteractionRepository.save(interaction);
  }

  async convertToInvoice(
    id: string,
    userId: string,
    convertDto: ConvertToInvoiceDto,
  ) {
    const lead = await this.findById(id, userId);

    if (!lead.extractedData && !convertDto.clientName) {
      throw new NotFoundException('Client information not available');
    }

    const invoice = await this.invoicesService.create(userId, {
      clientName:
        convertDto.clientName || lead.extractedData?.name || 'Unknown',
      clientEmail: convertDto.clientEmail || lead.extractedData?.email || '',
      clientPhone:
        convertDto.clientPhone || lead.extractedData?.phone || undefined,
      clientAddress: convertDto.clientAddress || undefined,
      items: [
        {
          description: `Lead conversion - ${lead.platform} message`,
          quantity: 1,
          unitPrice: parseFloat(
            lead.extractedData?.budget?.replace('$', '') || '0',
          ),
        },
      ],
      dueDate: convertDto.dueDate,
    });

    lead.status = 'converted';
    lead.convertedToInvoiceId = invoice.id;
    await this.leadRepository.save(lead);

    await this.createInteraction(lead.id, {
      type: 'create_invoice',
      content: `Created invoice ${invoice.invoiceNumber}`,
    });

    return invoice;
  }

  async getStats(userId: string) {
    const leads = await this.leadRepository.find({ where: { userId } });

    const stats = {
      total: leads.length,
      new: leads.filter((l) => l.status === 'new').length,
      contacted: leads.filter((l) => l.status === 'contacted').length,
      qualified: leads.filter((l) => l.status === 'qualified').length,
      converted: leads.filter((l) => l.status === 'converted').length,
      lost: leads.filter((l) => l.status === 'lost').length,
      spam: leads.filter((l) => l.status === 'spam').length,
      byPlatform: {
        instagram: leads.filter((l) => l.platform === 'instagram').length,
        whatsapp: leads.filter((l) => l.platform === 'whatsapp').length,
        twitter: leads.filter((l) => l.platform === 'twitter').length,
        tiktok: leads.filter((l) => l.platform === 'tiktok').length,
        facebook: leads.filter((l) => l.platform === 'facebook').length,
      },
    };

    return stats;
  }
}
