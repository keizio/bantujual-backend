import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QueueOptions } from 'bull';

export const AI_QUEUE_NAME = 'ai-processing';

@Injectable()
export class QueueConfig {
  constructor(private configService: ConfigService) {}

  getAiQueueOptions(): QueueOptions {
    return {
      redis: {
        host: this.configService.get<string>('REDIS_HOST') || 'localhost',
        port: parseInt(this.configService.get<string>('REDIS_PORT') || '6379'),
        password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
        username: this.configService.get<string>('REDIS_USERNAME') || undefined,
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential' as const,
          delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
    };
  }
}
