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
export class OpenAIProvider implements AIProviderInterface {
  readonly provider: AIProvider = AIProvider.OPENAI;
  private readonly logger = new Logger(OpenAIProvider.name);
  private client: OpenAI | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    if (!this.client) {
      throw new Error('OpenAI is not configured');
    }

    const model = request.model || 'gpt-4o';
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
