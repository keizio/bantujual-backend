import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  AIProvider,
  AIProviderInterface,
  AIRequest,
  AIResponse,
} from '../interfaces/ai.interface';

@Injectable()
export class DeepSeekProvider implements AIProviderInterface {
  readonly provider: AIProvider = AIProvider.DEEPSEEK;
  private readonly logger = new Logger(DeepSeekProvider.name);
  private client: OpenAI | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('DEEPSEEK_API_KEY');
    const baseURL =
      this.configService.get<string>('DEEPSEEK_BASE_URL') ||
      'https://api.deepseek.com';

    if (apiKey) {
      this.client = new OpenAI({
        apiKey,
        baseURL,
      });
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    if (!this.client) {
      throw new Error('DeepSeek is not configured');
    }

    const model = request.model || 'deepseek-chat';
    const completion = await this.client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: request.prompt }],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 1000,
    });

    const content = completion.choices[0]?.message?.content || '';

    return {
      content,
      provider: this.provider,
      model: completion.model || model,
      usage: completion.usage
        ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          }
        : undefined,
    };
  }
}
