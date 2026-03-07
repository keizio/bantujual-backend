import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AIProvider,
  AIProviderInterface,
  AIRequest,
  AIResponse,
} from '../interfaces/ai.interface';

@Injectable()
export class GeminiProvider implements AIProviderInterface {
  readonly provider: AIProvider = AIProvider.GEMINI;
  private readonly logger = new Logger(GeminiProvider.name);
  private client: GoogleGenerativeAI | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.client = new GoogleGenerativeAI(apiKey);
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    if (!this.client) {
      throw new Error('Gemini is not configured');
    }

    const modelName = request.model || 'gemini-1.5-pro';
    const model = this.client.getGenerativeModel({ model: modelName });

    const generationConfig = {
      temperature: request.temperature ?? 0.7,
      maxOutputTokens: request.maxTokens ?? 1000,
    };

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: request.prompt }] }],
      generationConfig,
    });

    const response = result.response;
    const content = response.text();

    return {
      content,
      provider: this.provider,
      model: modelName,
    };
  }
}
