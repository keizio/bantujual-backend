import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Integration } from '../entities/integration.entity';

@Injectable()
export class IntegrationsService {
  constructor(
    @InjectRepository(Integration)
    private integrationRepository: Repository<Integration>,
  ) {}

  async findAllByUser(userId: string): Promise<Integration[]> {
    return this.integrationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByProvider(
    provider: string,
    userId: string,
  ): Promise<Integration | null> {
    return this.integrationRepository.findOne({
      where: { provider: provider as any, userId },
    });
  }

  async connect(
    userId: string,
    provider: string,
    data: {
      accessToken: string;
      refreshToken?: string;
      expiresAt?: Date;
      credentials?: Record<string, any>;
    },
  ): Promise<Integration> {
    let integration = await this.findByProvider(provider, userId);

    if (integration) {
      integration.accessToken = data.accessToken;
      if (data.refreshToken) integration.refreshToken = data.refreshToken;
      if (data.expiresAt) integration.expiresAt = data.expiresAt;
      if (data.credentials) integration.credentials = data.credentials;
      integration.status = 'connected';
    } else {
      integration = this.integrationRepository.create({
        userId,
        provider: provider as any,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: data.expiresAt,
        credentials: data.credentials,
        status: 'connected',
      });
    }

    return this.integrationRepository.save(integration);
  }

  async disconnect(provider: string, userId: string): Promise<void> {
    const integration = await this.findByProvider(provider, userId);
    if (!integration) {
      throw new NotFoundException('Integration not found');
    }

    integration.status = 'disconnected';
    integration.accessToken = '';
    integration.refreshToken = '';
    await this.integrationRepository.save(integration);
  }

  async sync(provider: string, userId: string): Promise<Integration> {
    const integration = await this.findByProvider(provider, userId);
    if (!integration) {
      throw new NotFoundException('Integration not found');
    }

    integration.lastSyncAt = new Date();
    return this.integrationRepository.save(integration);
  }
}
