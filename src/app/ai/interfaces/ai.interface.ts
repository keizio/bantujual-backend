export enum AIProvider {
  OPENAI = 'openai',
  CLAUDE = 'claude',
  GEMINI = 'gemini',
  DEEPSEEK = 'deepseek',
}

export interface AIRequest {
  prompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIResponse {
  content: string;
  provider: AIProvider;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AIProviderInterface {
  readonly provider: AIProvider;
  generate(request: AIRequest): Promise<AIResponse>;
  isConfigured(): boolean;
}

export interface AIAnalysisRequest {
  text: string;
  language?: string;
}

export interface SentimentAnalysis {
  score: number;
  label: 'positive' | 'neutral' | 'negative';
}

export interface IntentClassification {
  type:
    | 'high_interest'
    | 'price_request'
    | 'problem_match'
    | 'enterprise_request'
    | 'support'
    | 'general';
  confidence: number;
}

export interface EntityExtraction {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  budget?: string;
  timeline?: string;
}

export interface LeadAnalysisAIResponse {
  translatedText: string;
  originalLanguage: string;
  sentiment: SentimentAnalysis;
  intent: IntentClassification;
  entities: EntityExtraction;
  confidence: number;
  recommendation: 'high_interest' | 'qualified' | 'general';
}

export interface TranslationResult {
  text: string;
  originalLanguage: string;
  detectedLanguage?: string;
}
