import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AIProvider,
  AIProviderInterface,
  AIRequest,
  AIResponse,
} from '../interfaces/ai.interface';
import { OpenAIProvider } from '../providers/openai.provider';
import { ClaudeProvider } from '../providers/claude.provider';
import { GeminiProvider } from '../providers/gemini.provider';
import { DeepSeekProvider } from '../providers/deepseek.provider';

@Injectable()
export class AIService implements OnModuleInit {
  private readonly logger = new Logger(AIService.name);
  private providers: Map<AIProvider, AIProviderInterface> = new Map();
  private activeProvider: AIProvider = AIProvider.OPENAI;
  private fallbackProviders: AIProvider[] = [];

  constructor(
    private configService: ConfigService,
    private openAIProvider: OpenAIProvider,
    private claudeProvider: ClaudeProvider,
    private geminiProvider: GeminiProvider,
    private deepSeekProvider: DeepSeekProvider,
  ) {}

  onModuleInit() {
    this.providers.set(AIProvider.OPENAI, this.openAIProvider);
    this.providers.set(AIProvider.CLAUDE, this.claudeProvider);
    this.providers.set(AIProvider.GEMINI, this.geminiProvider);
    this.providers.set(AIProvider.DEEPSEEK, this.deepSeekProvider);

    const defaultProvider = this.configService.get<string>(
      'DEFAULT_AI_PROVIDER',
    ) as AIProvider;
    if (defaultProvider && this.providers.has(defaultProvider)) {
      this.activeProvider = defaultProvider;
    }

    this.fallbackProviders = [
      AIProvider.OPENAI,
      AIProvider.CLAUDE,
      AIProvider.GEMINI,
      AIProvider.DEEPSEEK,
    ].filter((p) => p !== this.activeProvider);

    this.logger.log(
      `AI Service initialized with provider: ${this.activeProvider}`,
    );
  }

  getActiveProvider(): AIProvider {
    return this.activeProvider;
  }

  setActiveProvider(provider: AIProvider): void {
    if (!this.providers.has(provider)) {
      throw new Error(`Provider ${provider} is not available`);
    }

    const providerInstance = this.providers.get(provider);
    if (!providerInstance?.isConfigured()) {
      throw new Error(`Provider ${provider} is not configured`);
    }

    this.activeProvider = provider;
    this.logger.log(`Active AI provider changed to: ${provider}`);
  }

  getProviderStatus(): Record<
    AIProvider,
    { configured: boolean; name: string }
  > {
    const status: Record<AIProvider, { configured: boolean; name: string }> = {
      [AIProvider.OPENAI]: { configured: false, name: 'OpenAI' },
      [AIProvider.CLAUDE]: { configured: false, name: 'Claude' },
      [AIProvider.GEMINI]: { configured: false, name: 'Gemini' },
      [AIProvider.DEEPSEEK]: { configured: false, name: 'DeepSeek' },
    };

    for (const [provider, instance] of this.providers.entries()) {
      status[provider].configured = instance.isConfigured();
    }

    return status;
  }

  isProviderConfigured(provider: AIProvider): boolean {
    const instance = this.providers.get(provider);
    return instance?.isConfigured() ?? false;
  }

  async generate(request: AIRequest): Promise<AIResponse> {
    const provider = this.providers.get(this.activeProvider);

    if (!provider?.isConfigured()) {
      this.logger.warn(
        `Active provider ${this.activeProvider} is not configured, trying fallbacks`,
      );
      return this.generateWithFallback(request);
    }

    try {
      return await provider.generate(request);
    } catch (error) {
      this.logger.error(
        `Error with provider ${this.activeProvider}: ${error.message}`,
      );
      return this.generateWithFallback(request);
    }
  }

  private async generateWithFallback(request: AIRequest): Promise<AIResponse> {
    for (const providerType of this.fallbackProviders) {
      const provider = this.providers.get(providerType);
      if (provider?.isConfigured()) {
        try {
          this.logger.log(`Trying fallback provider: ${providerType}`);
          return await provider.generate(request);
        } catch (error) {
          this.logger.error(
            `Error with fallback provider ${providerType}: ${error.message}`,
          );
        }
      }
    }

    throw new Error('No AI providers are available');
  }

  async generateWithSpecificProvider(
    providerType: AIProvider,
    request: AIRequest,
  ): Promise<AIResponse> {
    const provider = this.providers.get(providerType);

    if (!provider?.isConfigured()) {
      throw new Error(`Provider ${providerType} is not configured`);
    }

    return provider.generate(request);
  }
}
