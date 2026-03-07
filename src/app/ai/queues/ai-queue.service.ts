import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue, Job } from 'bull';
import { AIService } from '../services/ai.service';
import {
  AIProvider,
  AIRequest,
  LeadAnalysisAIResponse,
} from '../interfaces/ai.interface';
import { AI_QUEUE_NAME } from './queue.config';

export interface AIJobData {
  type:
    | 'analyze-lead'
    | 'translate'
    | 'sentiment'
    | 'classify-intent'
    | 'extract-entities';
  text: string;
  language?: string;
  metadata?: Record<string, any>;
}

export interface AIJobResult {
  success: boolean;
  data?: LeadAnalysisAIResponse | string | any;
  error?: string;
}

@Injectable()
export class AIQueueService {
  private readonly logger = new Logger(AIQueueService.name);

  constructor(
    @InjectQueue(AI_QUEUE_NAME)
    private aiQueue: Queue,
    private aiService: AIService,
  ) {}

  async addAnalysisJob(
    text: string,
    metadata?: Record<string, any>,
  ): Promise<Job<AIJobData>> {
    return this.aiQueue.add(
      {
        type: 'analyze-lead',
        text,
        metadata,
      },
      {
        priority: metadata?.priority || 2,
      },
    );
  }

  async addTranslationJob(
    text: string,
    targetLanguage?: string,
  ): Promise<Job<AIJobData>> {
    return this.aiQueue.add({
      type: 'translate',
      text,
      language: targetLanguage,
    });
  }

  async addSentimentJob(text: string): Promise<Job<AIJobData>> {
    return this.aiQueue.add({
      type: 'sentiment',
      text,
    });
  }

  async addIntentClassificationJob(text: string): Promise<Job<AIJobData>> {
    return this.aiQueue.add({
      type: 'classify-intent',
      text,
    });
  }

  async addEntityExtractionJob(text: string): Promise<Job<AIJobData>> {
    return this.aiQueue.add({
      type: 'extract-entities',
      text,
    });
  }

  async processJob(job: Job<AIJobData>): Promise<AIJobResult> {
    const { type, text, language } = job.data;
    this.logger.log(`Processing AI job: ${type}`);

    try {
      switch (type) {
        case 'analyze-lead':
          return await this.processLeadAnalysis(text, job);

        case 'translate':
          return await this.processTranslation(text, language);

        case 'sentiment':
          return await this.processSentiment(text);

        case 'classify-intent':
          return await this.processIntentClassification(text);

        case 'extract-entities':
          return await this.processEntityExtraction(text);

        default:
          return { success: false, error: `Unknown job type: ${type}` };
      }
    } catch (error) {
      this.logger.error(
        `Error processing AI job: ${error.message}`,
        error.stack,
      );
      return { success: false, error: error.message };
    }
  }

  private async processLeadAnalysis(
    text: string,
    job: Job<AIJobData>,
  ): Promise<AIJobResult> {
    const prompt = `
Analyze the following lead message and provide a structured analysis:

Message: "${text}"

Provide the analysis in JSON format with these fields:
{
  "translatedText": "translated or original text",
  "originalLanguage": "detected language code",
  "sentiment": {
    "score": -1 to 1,
    "label": "positive|neutral|negative"
  },
  "intent": {
    "type": "high_interest|price_request|problem_match|enterprise_request|support|general",
    "confidence": 0 to 1
  },
  "entities": {
    "name": "extracted name or null",
    "email": "extracted email or null",
    "phone": "extracted phone or null",
    "company": "extracted company or null",
    "budget": "extracted budget or null",
    "timeline": "extracted timeline or null"
  },
  "confidence": 0 to 1,
  "recommendation": "high_interest|qualified|general"
}
`;

    const response = await this.aiService.generate({
      prompt,
      temperature: 0.3,
      maxTokens: 1000,
    });

    try {
      const data = JSON.parse(response.content);
      return { success: true, data };
    } catch {
      return {
        success: false,
        error: 'Failed to parse AI response',
      };
    }
  }

  private async processTranslation(
    text: string,
    targetLanguage?: string,
  ): Promise<AIJobResult> {
    const prompt = targetLanguage
      ? `Translate the following text to ${targetLanguage}: "${text}"`
      : `Detect the language and translate to English: "${text}"`;

    const response = await this.aiService.generate({
      prompt,
      temperature: 0.3,
      maxTokens: 500,
    });

    return { success: true, data: response.content };
  }

  private async processSentiment(text: string): Promise<AIJobResult> {
    const prompt = `
Analyze the sentiment of this text and respond with JSON:
{
  "score": -1 to 1,
  "label": "positive|neutral|negative"
}

Text: "${text}"
`;

    const response = await this.aiService.generate({
      prompt,
      temperature: 0.2,
      maxTokens: 100,
    });

    try {
      const data = JSON.parse(response.content);
      return { success: true, data };
    } catch {
      return { success: false, error: 'Failed to parse sentiment response' };
    }
  }

  private async processIntentClassification(
    text: string,
  ): Promise<AIJobResult> {
    const prompt = `
Classify the intent of this message and respond with JSON:
{
  "type": "high_interest|price_request|problem_match|enterprise_request|support|general",
  "confidence": 0 to 1
}

Message: "${text}"
`;

    const response = await this.aiService.generate({
      prompt,
      temperature: 0.2,
      maxTokens: 100,
    });

    try {
      const data = JSON.parse(response.content);
      return { success: true, data };
    } catch {
      return { success: false, error: 'Failed to parse intent classification' };
    }
  }

  private async processEntityExtraction(text: string): Promise<AIJobResult> {
    const prompt = `
Extract entities from this text and respond with JSON:
{
  "name": "extracted name or null",
  "email": "extracted email or null",
  "phone": "extracted phone or null",
  "company": "extracted company or null",
  "budget": "extracted budget or null",
  "timeline": "extracted timeline or null"
}

Text: "${text}"
`;

    const response = await this.aiService.generate({
      prompt,
      temperature: 0.2,
      maxTokens: 200,
    });

    try {
      const data = JSON.parse(response.content);
      return { success: true, data };
    } catch {
      return { success: false, error: 'Failed to parse entity extraction' };
    }
  }

  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      this.aiQueue.getWaitingCount(),
      this.aiQueue.getActiveCount(),
      this.aiQueue.getCompletedCount(),
      this.aiQueue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }
}
