import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from '../entities/settings.entity';
import { UpdateSettingsDto } from '../dto/settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private settingsRepository: Repository<Settings>,
  ) {}

  async getSettings(userId: string): Promise<Settings> {
    let settings = await this.settingsRepository.findOne({
      where: { userId },
    });

    if (!settings) {
      settings = await this.createDefaultSettings(userId);
    }

    return settings;
  }

  async updateSettings(
    userId: string,
    updateSettingsDto: UpdateSettingsDto,
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);

    if (updateSettingsDto.business) {
      settings.business = {
        ...settings.business,
        ...updateSettingsDto.business,
      };
    }
    if (updateSettingsDto.invoice) {
      settings.invoice = { ...settings.invoice, ...updateSettingsDto.invoice };
    }
    if (updateSettingsDto.ai) {
      settings.ai = { ...settings.ai, ...updateSettingsDto.ai };
    }
    if (updateSettingsDto.notifications) {
      settings.notifications = {
        ...settings.notifications,
        ...updateSettingsDto.notifications,
      };
    }
    if (updateSettingsDto.banking) {
      settings.banking = { ...settings.banking, ...updateSettingsDto.banking };
    }

    return this.settingsRepository.save(settings);
  }

  async updateBusiness(
    userId: string,
    business: UpdateSettingsDto['business'],
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.business = { ...settings.business, ...business };
    return this.settingsRepository.save(settings);
  }

  async updateInvoiceSettings(
    userId: string,
    invoice: UpdateSettingsDto['invoice'],
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.invoice = { ...settings.invoice, ...invoice };
    return this.settingsRepository.save(settings);
  }

  async updateAiSettings(
    userId: string,
    ai: UpdateSettingsDto['ai'],
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.ai = { ...settings.ai, ...ai };
    return this.settingsRepository.save(settings);
  }

  async updateNotifications(
    userId: string,
    notifications: UpdateSettingsDto['notifications'],
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.notifications = { ...settings.notifications, ...notifications };
    return this.settingsRepository.save(settings);
  }

  async updateBanking(
    userId: string,
    banking: UpdateSettingsDto['banking'],
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.banking = { ...settings.banking, ...banking };
    return this.settingsRepository.save(settings);
  }

  private async createDefaultSettings(userId: string): Promise<Settings> {
    const settings = this.settingsRepository.create({
      userId,
      business: {
        name: '',
        logo: '',
        address: '',
        phone: '',
        email: '',
        website: '',
        taxId: '',
      },
      invoice: {
        prefix: 'INV',
        nextNumber: 1,
        defaultDueDays: 30,
        defaultTaxRate: 10,
        defaultPaymentTerms: 'Net 30',
        notes: '',
        footerText: '',
      },
      ai: {
        confidenceThreshold: 0.7,
        autoReply: false,
        autoCreateLead: true,
        sentimentAnalysis: true,
        activeProvider: 'openai',
        fallbackProviders: ['claude', 'gemini', 'deepseek'],
      },
      notifications: {
        newLead: true,
        invoicePaid: true,
        invoiceOverdue: true,
        weeklyReport: false,
      },
      banking: {
        bankName: '',
        accountNumber: '',
        accountName: '',
        swiftCode: '',
      },
    });

    return this.settingsRepository.save(settings);
  }
}
