import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { AIQueueService, AIJobData, AIJobResult } from './ai-queue.service';
import { AI_QUEUE_NAME } from './queue.config';

@Processor(AI_QUEUE_NAME)
export class AIProcessor {
  private readonly logger = new Logger(AIProcessor.name);

  constructor(private aiQueueService: AIQueueService) {}

  @Process()
  async handleAIJob(job: Job<AIJobData>): Promise<AIJobResult> {
    this.logger.log(`Processing job ${job.id} of type ${job.data.type}`);
    return this.aiQueueService.processJob(job);
  }
}
