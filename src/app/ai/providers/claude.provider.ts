import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import {
  AIProvider,
  AIProviderInterface,
  AIRequest,
  AIResponse,
} from '../interfaces/ai.interface';

@Injectable()
export class ClaudeProvider implements AIProviderInterface {
  readonly provider: AIProvider = AIProvider.CLAUDE;
  private readonly logger = new Logger(ClaudeProvider.name);
  private client: Anthropic | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    if (!this.client) {
      throw new Error('Claude is not configured');
    }

    const model = request.model || 'claude-3-5-sonnet-20241022';
    const message = await this.client.messages.create({
      model,
      max_tokens: request.maxTokens || 1000,
      temperature: request.temperature ?? 0.7,
      messages: [{ role: 'user', content: request.prompt }],
    });

    const content =
      message.content[0]?.type === 'text' ? message.content[0].text : '';

    return {
      content,
      provider: this.provider,
      model,
      usage: message.usage
        ? {
            promptTokens: message.usage.input_tokens,
            completionTokens: message.usage.output_tokens,
            totalTokens:
              message.usage.input_tokens + message.usage.output_tokens,
          }
        : undefined,
    };
  }
}
