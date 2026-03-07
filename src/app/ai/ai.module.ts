import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AIService } from './services/ai.service';
import { AIQueueService } from './queues/ai-queue.service';
import { AIProcessor } from './queues/ai.processor';
import { OpenAIProvider } from './providers/openai.provider';
import { ClaudeProvider } from './providers/claude.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { DeepSeekProvider } from './providers/deepseek.provider';
import { QueueConfig, AI_QUEUE_NAME } from './queues/queue.config';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('REDIS_HOST') || 'localhost',
          port: parseInt(configService.get<string>('REDIS_PORT') || '6379'),
          password: configService.get<string>('REDIS_PASSWORD') || undefined,
          username: configService.get<string>('REDIS_USERNAME') || undefined,
        },
      }),
    }),
    BullModule.registerQueue({
      name: AI_QUEUE_NAME,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
    }),
  ],
  providers: [
    AIService,
    AIQueueService,
    AIProcessor,
    QueueConfig,
    OpenAIProvider,
    ClaudeProvider,
    GeminiProvider,
    DeepSeekProvider,
  ],
  exports: [AIService, AIQueueService],
})
export class AIModule {}
