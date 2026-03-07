import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIQueueService } from '../../ai/queues/ai-queue.service';
import { AIService } from '../../ai/services/ai.service';

interface AuthorInfo {
  id: string;
  name?: string;
  username?: string;
}

interface LeadAnalysisResult {
  intent:
    | 'high_interest'
    | 'price_request'
    | 'problem_match'
    | 'enterprise_request'
    | 'support'
    | 'general';
  confidence: number;
  extractedData: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    budget?: string;
    timeline?: string;
  };
  sentiment: {
    score: number;
    label: 'positive' | 'neutral' | 'negative';
  };
  isSpam: boolean;
  recommendation: 'high_interest' | 'qualified' | 'general';
}

@Injectable()
export class LeadDetectionService {
  private readonly logger = new Logger(LeadDetectionService.name);
  private useAIQueue: boolean;

  constructor(
    private configService: ConfigService,
    private aiQueueService: AIQueueService,
    private aiService: AIService,
  ) {
    this.useAIQueue = this.configService.get<boolean>('USE_AI_QUEUE') ?? false;
  }

  async processMessage(
    platform: string,
    message: string,
    authorInfo: AuthorInfo,
  ): Promise<LeadAnalysisResult> {
    if (this.useAIQueue) {
      return this.processWithAIQueue(message);
    }

    return this.processLocally(message);
  }

  private async processWithAIQueue(
    message: string,
  ): Promise<LeadAnalysisResult> {
    try {
      await this.aiQueueService.addAnalysisJob(message);

      return {
        intent: 'general',
        confidence: 0.5,
        extractedData: {},
        sentiment: { score: 0, label: 'neutral' },
        isSpam: false,
        recommendation: 'general',
      };
    } catch (error) {
      this.logger.error(`Error processing with AI queue: ${error.message}`);
      return this.processLocally(message);
    }
  }

  private async processLocally(message: string): Promise<LeadAnalysisResult> {
    const translated = await this.translateMessage(message);
    const sentiment = await this.analyzeSentiment(translated.text);
    const intent = await this.classifyIntent(translated.text);
    const entities = await this.extractEntities(translated.text);
    const confidence = this.calculateConfidence(sentiment, intent, entities);
    const isSpam = await this.checkSpam('unknown', { id: 'unknown' });

    return {
      intent: intent.type,
      confidence: confidence.score,
      extractedData: entities,
      sentiment,
      isSpam,
      recommendation: confidence.recommendation,
    };
  }

  private async translateMessage(
    message: string,
  ): Promise<{ text: string; originalLanguage: string }> {
    return {
      text: message,
      originalLanguage: 'en',
    };
  }

  private async analyzeSentiment(
    text: string,
  ): Promise<{ score: number; label: 'positive' | 'neutral' | 'negative' }> {
    const positiveWords = [
      'love',
      'great',
      'amazing',
      'want',
      'interested',
      'buy',
      'purchase',
    ];
    const negativeWords = [
      'bad',
      'terrible',
      'hate',
      'problem',
      'issue',
      'refund',
    ];

    const lowerText = text.toLowerCase();
    let score = 0;

    for (const word of positiveWords) {
      if (lowerText.includes(word)) score += 0.2;
    }

    for (const word of negativeWords) {
      if (lowerText.includes(word)) score -= 0.2;
    }

    score = Math.max(-1, Math.min(1, score));

    return {
      score,
      label: score > 0.2 ? 'positive' : score < -0.2 ? 'negative' : 'neutral',
    };
  }

  private async classifyIntent(
    text: string,
  ): Promise<{ type: LeadAnalysisResult['intent']; confidence: number }> {
    const lowerText = text.toLowerCase();

    if (
      lowerText.includes('price') ||
      lowerText.includes('cost') ||
      lowerText.includes('how much')
    ) {
      return { type: 'price_request', confidence: 0.9 };
    }

    if (
      lowerText.includes('problem') ||
      lowerText.includes('issue') ||
      lowerText.includes('help')
    ) {
      return { type: 'problem_match', confidence: 0.85 };
    }

    if (
      lowerText.includes('enterprise') ||
      lowerText.includes('business') ||
      lowerText.includes('company')
    ) {
      return { type: 'enterprise_request', confidence: 0.8 };
    }

    if (
      lowerText.includes('support') ||
      lowerText.includes('refund') ||
      lowerText.includes('cancel')
    ) {
      return { type: 'support', confidence: 0.85 };
    }

    if (
      lowerText.includes('want') ||
      lowerText.includes('interested') ||
      lowerText.includes('buy')
    ) {
      return { type: 'high_interest', confidence: 0.75 };
    }

    return { type: 'general', confidence: 0.5 };
  }

  private async extractEntities(
    text: string,
  ): Promise<LeadAnalysisResult['extractedData']> {
    const extractedData: LeadAnalysisResult['extractedData'] = {};

    const emailRegex = /[\w.-]+@[\w.-]+\.\w+/;
    const emailMatch = text.match(emailRegex);
    if (emailMatch) {
      extractedData.email = emailMatch[0];
    }

    const phoneRegex =
      /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const phoneMatch = text.match(phoneRegex);
    if (phoneMatch) {
      extractedData.phone = phoneMatch[0];
    }

    const budgetKeywords = ['budget', 'price', 'cost', 'range'];
    for (const keyword of budgetKeywords) {
      if (text.toLowerCase().includes(keyword)) {
        const budgetMatch = text.match(/\$[\d,]+/);
        if (budgetMatch) {
          extractedData.budget = budgetMatch[0];
        }
        break;
      }
    }

    return extractedData;
  }

  private calculateConfidence(
    sentiment: { score: number },
    intent: { confidence: number },
    entities: LeadAnalysisResult['extractedData'],
  ): { score: number; recommendation: LeadAnalysisResult['recommendation'] } {
    let score = 0.5;

    score += intent.confidence * 0.4;

    if (sentiment.score > 0.3) score += 0.2;

    const entityCount = Object.keys(entities).length;
    const entityScore = entityCount / 5;
    score += Math.min(entityScore * 0.3, 0.3);

    if (entities.email || entities.phone) score += 0.1;

    score = Math.min(score, 1.0);

    return {
      score,
      recommendation:
        score >= 0.7 ? 'high_interest' : score >= 0.5 ? 'qualified' : 'general',
    };
  }

  private async checkSpam(
    platform: string,
    authorInfo: AuthorInfo,
  ): Promise<boolean> {
    return false;
  }
}
