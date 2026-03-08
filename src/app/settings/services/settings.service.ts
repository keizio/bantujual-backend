import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from '../entities/settings.entity';
import {
  UpdateSettingsDto,
  TaxZoneDto,
  ShippingRuleDto,
  TaxProviderDto,
} from '../dto/settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings)
    private settingsRepository: Repository<Settings>,
  ) {}

  async getSettings(userId: string): Promise<Settings> {
    if (!userId) {
      throw new NotFoundException('User ID is required');
    }

    const existingSettings = await this.settingsRepository
      .createQueryBuilder('settings')
      .leftJoinAndSelect('settings.user', 'user')
      .where('settings.userId = :userId', { userId })
      .andWhere('settings.userId IS NOT NULL')
      .getOne();

    if (existingSettings) {
      return existingSettings;
    }

    return this.createDefaultSettings(userId);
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
    if (updateSettingsDto.taxZones) {
      settings.taxZones = updateSettingsDto.taxZones;
    }
    if (updateSettingsDto.shippingRules) {
      settings.shippingRules = updateSettingsDto.shippingRules;
    }
    if (updateSettingsDto.taxProvider) {
      settings.taxProvider = updateSettingsDto.taxProvider;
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

  async getTaxZones(userId: string): Promise<TaxZoneDto[]> {
    const settings = await this.getSettings(userId);
    return settings.taxZones || [];
  }

  async addTaxZone(userId: string, taxZone: TaxZoneDto): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const zones = settings.taxZones || [];
    zones.push({ ...taxZone, id: taxZone.id || crypto.randomUUID() });
    settings.taxZones = zones;
    return this.settingsRepository.save(settings);
  }

  async updateTaxZone(
    userId: string,
    zoneId: string,
    taxZone: Partial<TaxZoneDto>,
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const zones = settings.taxZones || [];
    const index = zones.findIndex((z) => z.id === zoneId);
    if (index === -1) {
      throw new NotFoundException(`Tax zone with ID ${zoneId} not found`);
    }
    zones[index] = { ...zones[index], ...taxZone };
    settings.taxZones = zones;
    return this.settingsRepository.save(settings);
  }

  async deleteTaxZone(userId: string, zoneId: string): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const zones = (settings.taxZones || []).filter((z) => z.id !== zoneId);
    settings.taxZones = zones;
    return this.settingsRepository.save(settings);
  }

  async getShippingRules(userId: string): Promise<ShippingRuleDto[]> {
    const settings = await this.getSettings(userId);
    return settings.shippingRules || [];
  }

  async addShippingRule(
    userId: string,
    shippingRule: ShippingRuleDto,
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const rules = settings.shippingRules || [];
    rules.push({ ...shippingRule, id: shippingRule.id || crypto.randomUUID() });
    settings.shippingRules = rules;
    return this.settingsRepository.save(settings);
  }

  async updateShippingRule(
    userId: string,
    ruleId: string,
    shippingRule: Partial<ShippingRuleDto>,
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const rules = settings.shippingRules || [];
    const index = rules.findIndex((r) => r.id === ruleId);
    if (index === -1) {
      throw new NotFoundException(`Shipping rule with ID ${ruleId} not found`);
    }
    rules[index] = { ...rules[index], ...shippingRule };
    settings.shippingRules = rules;
    return this.settingsRepository.save(settings);
  }

  async deleteShippingRule(userId: string, ruleId: string): Promise<Settings> {
    const settings = await this.getSettings(userId);
    const rules = (settings.shippingRules || []).filter((r) => r.id !== ruleId);
    settings.shippingRules = rules;
    return this.settingsRepository.save(settings);
  }

  async getTaxProvider(userId: string): Promise<TaxProviderDto | null> {
    const settings = await this.getSettings(userId);
    return settings.taxProvider;
  }

  async setTaxProvider(
    userId: string,
    taxProvider: TaxProviderDto,
  ): Promise<Settings> {
    const settings = await this.getSettings(userId);
    settings.taxProvider = taxProvider;
    return this.settingsRepository.save(settings);
  }

  private readonly DEFAULT_TAX_ZONES: TaxZoneDto[] = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'PPN Indonesia',
      country: 'ID',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'PPN Jawa Barat',
      country: 'ID',
      state: 'Jawa Barat',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'PPN Jawa Timur',
      country: 'ID',
      state: 'Jawa Timur',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000004',
      name: 'PPN Jawa Tengah',
      country: 'ID',
      state: 'Jawa Tengah',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000005',
      name: 'PPN DKI Jakarta',
      country: 'ID',
      state: 'DKI Jakarta',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000006',
      name: 'PPN Sumatera Utara',
      country: 'ID',
      state: 'Sumatera Utara',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000007',
      name: 'PPN Sulawesi Selatan',
      country: 'ID',
      state: 'Sulawesi Selatan',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000008',
      name: 'PPN Kalimantan Timur',
      country: 'ID',
      state: 'Kalimantan Timur',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000009',
      name: 'PPN Bali',
      country: 'ID',
      state: 'Bali',
      rate: 11,
      isActive: true,
    },
    {
      id: '00000000-0000-0000-0000-000000000010',
      name: 'PPN Luar Negeri (Export)',
      country: 'ID',
      rate: 0,
      isActive: true,
    },
  ];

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
      taxZones: this.DEFAULT_TAX_ZONES,
      shippingRules: [],
      taxProvider: null,
    });

    return this.settingsRepository.save(settings);
  }
}
