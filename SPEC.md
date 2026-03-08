# BACKEND_SPEC.md - NestJS Backend Specification

## Chat Nota - AI-Powered Social Commerce Platform

This document specifies the backend architecture, API design, and technical requirements for the Chat Nota platform using NestJS.

---

## 1. Architecture Overview

### 1.1 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | NestJS 10.x |
| Language | TypeScript (strict mode) |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT + Passport.js |
| Validation | class-validator + class-transformer |
| Documentation | Swagger/OpenAPI |
| Testing | Jest + Supertest |
| Cache | Redis |
| Queue | Bull + Redis |
| File Storage | AWS S3 / Cloudflare R2 |
| Email | SendGrid / Resend |
| Payment | Stripe SDK |

### 1.2 Project Structure

```
/src
  /app
    /auth                # Authentication module
      /controllers       # Auth endpoints
      /guards           # JWT, Roles guards
      /strategies       # Passport strategies
      /decorators       # Custom decorators
      /dto             # Data transfer objects
    /users              # User management
      /controllers
      /services
      /dto
      /entities
    /invoices           # Invoice management
      /controllers
      /services
      /dto
      /entities
    /leads              # Social leads management
      /controllers
      /services
      /dto
      /entities
    /integrations       # Third-party integrations
      /controllers
      /services
      /dto
      /providers        # Platform providers
    /analytics         # Analytics & reporting
      /controllers
      /services
      /dto
    /settings           # User settings
      /controllers
      /services
      /dto
      /entities
    /billing            # Billing & subscriptions
      /controllers
      /services
      /dto
      /entities
    /ai                 # AI/ML services
      /services
      /providers
    /webhooks           # Webhook handlers
      /stripe
      /social-platforms
    /notifications      # Notification system
      /services
      /channels         # Email, Push, SMS
    /common             # Shared utilities
      /decorators
      /filters
      /interceptors
      /guards
      /pipes
      /constants
    /config             # Configuration
  /migrations           # Database migrations
  /seeds               # Database seeds
```

---

## 2. Database Schema

### 2.1 Entity Relationship Overview

```
User (1) ──────< Invoice
User (1) ──────< Lead
User (1) ──────< Integration
User (1) ──────< Settings
User (1) ──────< Notification
User (1) ──────< AuditLog
User (1) ──────< Subscription
User (1) ──────< SubscriptionHistory
User (1) ──────< PaymentMethod
Invoice (1) ───< InvoiceItem
Lead (1) ──────< LeadInteraction
Subscription (1) ──< SubscriptionPlan
```

### 2.2 Core Entities

#### User Entity

```typescript
// entities/user.entity.ts

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ default: 'user' })
  role: 'user' | 'admin';

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  emailVerifiedAt: Date;

  @Column({ nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
  };

  @OneToMany(() => Invoice, invoice => invoice.user)
  invoices: Invoice[];

  @OneToMany(() => Lead, lead => lead.user)
  leads: Lead[];

  @OneToMany(() => Integration, integration => integration.user)
  integrations: Integration[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Invoice Entity

```typescript
// entities/invoice.entity.ts

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  invoiceNumber: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, user => user.invoices)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  clientName: string;

  @Column()
  clientEmail: string;

  @Column({ nullable: true })
  clientPhone: string;

  @Column({ nullable: true })
  clientAddress: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total: number;

  @Column({ default: 'draft' })
  status: 'draft' | 'pending' | 'paid' | 'overdue' | 'cancelled';

  @Column({ nullable: true })
  paidAt: Date;

  @Column({ nullable: true })
  dueDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @OneToMany(() => InvoiceItem, item => item.invoice, { cascade: true })
  items: InvoiceItem[];

  @Column({ nullable: true })
  leadId: string;

  @ManyToOne(() => Lead, { nullable: true })
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('invoice_items')
export class InvoiceItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  invoiceId: string;

  @ManyToOne(() => Invoice, invoice => invoice.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

  @Column()
  description: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;
}
```

#### Lead Entity

```typescript
// entities/lead.entity.ts

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, user => user.leads)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  platform: 'instagram' | 'whatsapp' | 'twitter' | 'tiktok' | 'facebook';

  @Column()
  platformMessageId: string;

  @Column()
  authorName: string;

  @Column({ nullable: true })
  authorUsername: string;

  @Column({ nullable: true })
  authorAvatar: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  originalMessage: string;

  @Column({ nullable: true })
  messageTranslated: string;

  @Column()
  intent: 'high_interest' | 'price_request' | 'problem_match' | 
         'enterprise_request' | 'support' | 'general';

  @Column({ type: 'decimal', precision: 3, scale: 2 })
  confidenceScore: number;

  @Column({ default: 'new' })
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost' | 'spam';

  @Column({ nullable: true })
  convertedToInvoiceId: string;

  @OneToMany(() => LeadInteraction, interaction => interaction.lead)
  interactions: LeadInteraction[];

  @Column({ type: 'jsonb', nullable: true })
  extractedData: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    budget?: string;
    timeline?: string;
  };

  @Column({ nullable: true })
  processedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('lead_interactions')
export class LeadInteraction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  leadId: string;

  @ManyToOne(() => Lead, lead => lead.interactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column()
  type: 'reply' | 'create_invoice' | 'add_note' | 'status_change';

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
```

#### Integration Entity

```typescript
// entities/integration.entity.ts

@Entity('integrations')
export class Integration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, user => user.integrations)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  provider: 'instagram' | 'whatsapp' | 'twitter' | 'tiktok' | 
            'stripe' | 'quickbooks' | 'xero';

  @Column()
  status: 'connected' | 'disconnected' | 'error';

  @Column({ type: 'text' })
  accessToken: string;

  @Column({ type: 'text', nullable: true })
  refreshToken: string;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  credentials: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, any>;

  @Column({ nullable: true })
  lastSyncAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Settings Entity

```typescript
// entities/settings.entity.ts

@Entity('settings')
export class Settings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'jsonb' })
  business: {
    name: string;
    logo: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    taxId: string;
  };

  @Column({ type: 'jsonb' })
  invoice: {
    prefix: string;
    nextNumber: number;
    defaultDueDays: number;
    defaultTaxRate: number;
    defaultPaymentTerms: string;
    notes: string;
    footerText: string;
  };

  @Column({ type: 'jsonb' })
  ai: {
    confidenceThreshold: number;
    autoReply: boolean;
    autoCreateLead: boolean;
    sentimentAnalysis: boolean;
  };

  @Column({ type: 'jsonb' })
  notifications: {
    newLead: boolean;
    invoicePaid: boolean;
    invoiceOverdue: boolean;
    weeklyReport: boolean;
  };

  @Column({ type: 'jsonb' })
  banking: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    swiftCode: string;
  };

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### SubscriptionPlan Entity

```typescript
// entities/subscription-plan.entity.ts

@Entity('subscription_plans')
export class SubscriptionPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column()
  priceDisplay: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'jsonb' })
  features: string[];

  @Column()
  cta: string;

  @Column({ default: false })
  popular: boolean;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### Subscription Entity

```typescript
// entities/subscription.entity.ts

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  planId: string;

  @ManyToOne(() => SubscriptionPlan)
  @JoinColumn({ name: 'planId' })
  plan: SubscriptionPlan;

  @Column({ default: 'active' })
  status: 'active' | 'cancelled' | 'expired' | 'trialing';

  @Column()
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ nullable: true })
  nextBillingDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  stripeSubscriptionId: string;

  @Column({ nullable: true })
  stripeCustomerId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

#### SubscriptionHistory Entity

```typescript
// entities/subscription-history.entity.ts

@Entity('subscription_history')
export class SubscriptionHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  plan: string;

  @Column({ default: 'active' })
  status: 'active' | 'cancelled' | 'expired';

  @Column()
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @CreateDateColumn()
  createdAt: Date;
}
```

#### PaymentMethod Entity

```typescript
// entities/payment-method.entity.ts

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  type: 'card' | 'bank_transfer' | 'e_wallet';

  @Column()
  provider: string;

  @Column()
  last4: string;

  @Column({ nullable: true })
  brand: string;

  @Column({ nullable: true })
  expiryMonth: number;

  @Column({ nullable: true })
  expiryYear: number;

  @Column({ default: true })
  isDefault: boolean;

  @Column({ nullable: true })
  stripePaymentMethodId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

---

## 3. API Endpoints

### 3.1 Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/logout` | User logout | JWT |
| POST | `/api/auth/refresh` | Refresh token | JWT |
| POST | `/api/auth/forgot-password` | Request password reset | Public |
| POST | `/api/auth/reset-password` | Reset password | Public |
| POST | `/api/auth/verify-email` | Verify email | Public |
| GET | `/api/auth/me` | Get current user | JWT |

### 3.2 User Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get user profile | JWT |
| PATCH | `/api/users/profile` | Update profile | JWT |
| PATCH | `/api/users/password` | Change password | JWT |
| DELETE | `/api/users/account` | Delete account | JWT |
| POST | `/api/users/avatar` | Upload avatar | JWT |

### 3.3 Invoice Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices` | List invoices | JWT |
| POST | `/api/invoices` | Create invoice | JWT |
| GET | `/api/invoices/:id` | Get invoice | JWT |
| PATCH | `/api/invoices/:id` | Update invoice | JWT |
| DELETE | `/api/invoices/:id` | Delete invoice | JWT |
| POST | `/api/invoices/:id/send` | Send invoice | JWT |
| POST | `/api/invoices/:id/remind` | Send payment reminder | JWT |
| POST | `/api/invoices/:id/mark-paid` | Mark as paid | JWT |
| GET | `/api/invoices/:id/pdf` | Generate PDF | JWT |
| POST | `/api/invoices/bulk` | Bulk operations | JWT |

### 3.4 Lead Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/leads` | List leads | JWT |
| GET | `/api/leads/:id` | Get lead details | JWT |
| PATCH | `/api/leads/:id` | Update lead | JWT |
| PATCH | `/api/leads/:id/status` | Update status | JWT |
| POST | `/api/leads/:id/convert` | Convert to invoice | JWT |
| POST | `/api/leads/:id/interaction` | Add interaction | JWT |
| DELETE | `/api/leads/:id` | Delete lead | JWT |
| GET | `/api/leads/stats` | Get lead statistics | JWT |

### 3.5 Integration Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/integrations` | List integrations | JWT |
| GET | `/api/integrations/:provider` | Get integration status | JWT |
| POST | `/api/integrations/:provider/connect` | Connect provider | JWT |
| POST | `/api/integrations/:provider/disconnect` | Disconnect provider | JWT |
| POST | `/api/integrations/:provider/sync` | Sync data | JWT |
| GET | `/api/integrations/:provider/callback` | OAuth callback | Public |

### 3.6 Analytics Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/analytics/dashboard` | Dashboard stats | JWT |
| GET | `/api/analytics/revenue` | Revenue data | JWT |
| GET | `/api/analytics/leads` | Lead analytics | JWT |
| GET | `/api/analytics/invoices` | Invoice analytics | JWT |
| GET | `/api/analytics/ai-insights` | AI-generated insights | JWT |
| GET | `/api/analytics/export` | Export report | JWT |

### 3.7 Settings Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/settings` | Get all settings | JWT |
| PATCH | `/api/settings` | Update settings | JWT |
| PATCH | `/api/settings/business` | Update business info | JWT |
| PATCH | `/api/settings/invoice` | Update invoice settings | JWT |
| PATCH | `/api/settings/ai` | Update AI settings | JWT |
| PATCH | `/api/settings/notifications` | Update notifications | JWT |
| PATCH | `/api/settings/banking` | Update banking info | JWT |

### 3.8 Tax & Shipping Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/settings/tax-zones` | Get tax zones | JWT |
| POST | `/api/settings/tax-zones` | Add tax zone | JWT |
| PATCH | `/api/settings/tax-zones/:id` | Update tax zone | JWT |
| DELETE | `/api/settings/tax-zones/:id` | Delete tax zone | JWT |
| GET | `/api/settings/shipping-rules` | Get shipping rules | JWT |
| POST | `/api/settings/shipping-rules` | Add shipping rule | JWT |
| PATCH | `/api/settings/shipping-rules/:id` | Update shipping rule | JWT |
| DELETE | `/api/settings/shipping-rules/:id` | Delete shipping rule | JWT |
| GET | `/api/settings/tax-provider` | Get tax provider | JWT |
| POST | `/api/settings/tax-provider` | Set tax provider | JWT |

### 3.9 User Security Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/2fa` | Get 2FA status | JWT |
| POST | `/api/users/2fa/enable` | Enable 2FA | JWT |
| POST | `/api/users/2fa/disable` | Disable 2FA | JWT |
| POST | `/api/users/2fa/setup` | Setup authenticator | JWT |
| GET | `/api/users/sessions` | Get active sessions | JWT |
| DELETE | `/api/users/sessions/:id` | Revoke session | JWT |

### 3.10 Billing & Subscription Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/billing/plans` | Get available subscription plans | Public |
| GET | `/api/billing/subscription` | Get current subscription | JWT |
| POST | `/api/billing/subscription` | Create/change subscription | JWT |
| POST | `/api/billing/subscription/cancel` | Cancel subscription | JWT |
| POST | `/api/billing/subscription/reactivate` | Reactivate subscription | JWT |
| GET | `/api/billing/history` | Get subscription history | JWT |
| GET | `/api/billing/payment-methods` | Get payment methods | JWT |
| POST | `/api/billing/payment-methods` | Add payment method | JWT |
| DELETE | `/api/billing/payment-methods/:id` | Remove payment method | JWT |
| PATCH | `/api/billing/payment-methods/:id/default` | Set default payment method | JWT |
| POST | `/api/billing/checkout` | Create checkout session | JWT |
| GET | `/api/billing/invoices` | Get billing invoices | JWT |
| GET | `/api/billing/invoices/:id` | Get billing invoice details | JWT |
| POST | `/api/billing/webhook` | Stripe webhook handler | Public |

---

## 4. Authentication & Authorization

### 4.1 JWT Implementation

```typescript
// auth/guards/jwt-auth.guard.ts

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException();
    }
    
    try {
      const payload = await this.jwtService.verifyAsync(token);
      request['user'] = payload;
    } catch {
      throw new UnauthorizedException();
    }
    
    return true;
  }
  
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
```

### 4.2 Roles & Permissions

```typescript
// auth/decorators/roles.decorator.ts

export enum Role {
  USER = 'user',
  ADMIN = 'admin',
}

export const ROLES_KEY = 'roles';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

```typescript
// auth/guards/roles.guard.ts

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = reflectMetadata(ROLES_KEY, context.getHandler());
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

### 4.3 Token Strategy

```typescript
// auth/strategies/jwt.strategy.ts

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    return { 
      id: payload.sub, 
      email: payload.email, 
      role: payload.role 
    };
  }
}
```

---

## 5. AI/ML Services

### 5.1 Lead Detection Pipeline

```typescript
// ai/services/lead-detection.service.ts

@Injectable()
export class LeadDetectionService {
  async processMessage(
    platform: string,
    message: string,
    authorInfo: AuthorInfo,
  ): Promise<LeadAnalysisResult> {
    // 1. Language detection & translation
    const translated = await this.translationService.translate(message);
    
    // 2. Sentiment analysis
    const sentiment = await this.sentimentService.analyze(translated.text);
    
    // 3. Intent classification
    const intent = await this.intentClassifier.classify(translated.text);
    
    // 4. Entity extraction
    const entities = await this.entityExtractor.extract(translated.text);
    
    // 5. Confidence scoring
    const confidence = this.calculateConfidence(sentiment, intent, entities);
    
    // 6. Spam detection
    const isSpam = await this.spamDetector.check(platform, authorInfo);
    
    return {
      intent: intent.type,
      confidence: confidence.score,
      extractedData: entities,
      sentiment: sentiment,
      isSpam: isSpam,
      recommendation: confidence.recommendation,
    };
  }
  
  private calculateConfidence(
    sentiment: SentimentResult,
    intent: IntentResult,
    entities: ExtractedEntities,
  ): ConfidenceResult {
    let score = 0.5;
    
    // Intent weight: 40%
    score += intent.confidence * 0.4;
    
    // Sentiment weight: 20%
    if (sentiment.score > 0.3) score += 0.2;
    
    // Entity extraction weight: 30%
    const entityScore = Object.keys(entities).length / 5;
    score += Math.min(entityScore * 0.3, 0.3);
    
    // Quality signals: 10%
    if (entities.email || entities.phone) score += 0.1;
    
    return {
      score: Math.min(score, 1.0),
      recommendation: score >= 0.7 ? 'high_interest' : 
                       score >= 0.5 ? 'qualified' : 'general',
    };
  }
}
```

### 5.2 AI Insights Service

```typescript
// ai/services/insights.service.ts

@Injectable()
export class InsightsService {
  async generateInsights(userId: string): Promise<AIInsights> {
    const leads = await this.leadRepository.findByUser(userId);
    const invoices = await this.invoiceRepository.findByUser(userId);
    
    const insights = {
      trends: await this.analyzeTrends(leads, invoices),
      recommendations: await this.generateRecommendations(leads, invoices),
      predictions: await this.predictRevenue(leads, invoices),
      comparisons: await this.comparePerformance(leads, invoices),
    };
    
    return insights;
  }
  
  private async predictRevenue(
    leads: Lead[],
    invoices: Invoice[],
  ): Promise<RevenuePrediction> {
    // Historical conversion rate
    const conversionRate = this.calculateConversionRate(leads);
    
    // Average deal size
    const avgDealSize = this.calculateAvgDealSize(invoices);
    
    // Pipeline value
    const pipelineValue = leads
      .filter(l => l.status === 'qualified')
      .reduce((sum, l) => {
        const data = l.extractedData;
        return sum + (parseFloat(data.budget) || avgDealSize);
      }, 0);
    
    // Predictions
    return {
      predictedRevenue: pipelineValue * conversionRate,
      conversionRate: conversionRate,
      pipelineValue: pipelineValue,
      confidence: 0.75,
      predictedDate: this.getPredictionDate(conversionRate),
    };
  }
}
```

---

## 6. Webhook Handlers

### 6.1 Stripe Webhooks

```typescript
// webhooks/stripe/stripe-webhook.controller.ts

@Controller('webhooks/stripe')
export class StripeWebhookController {
  @Post()
  async handleWebhook(@Req() req: Request, @Headers('stripe-signature') signature: string) {
    const event = stripe.webhooks.constructEvent(
      req.rawBody,
      signature,
      this.configService.get('STRIPE_WEBHOOK_SECRET'),
    );
    
    switch (event.type) {
      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      case 'customer.subscription.created':
        await this.handleSubscriptionCreated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object);
        break;
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await this.handlePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      case 'customer.subscription.trial_will_end':
        await this.handleTrialWillEnd(event.data.object);
        break;
    }
    
    return { received: true };
  }
  
  private async handleSubscriptionCreated(subscription: Stripe.Subscription) {
    await this.billingService.activateSubscription({
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: subscription.customer as string,
      planId: subscription.items.data[0].price.id,
      status: subscription.status,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    });
  }

  private async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    await this.billingService.updateSubscription({
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    });
  }

  private async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    await this.billingService.cancelSubscription(subscription.id);
  }

  private async handlePaymentSucceeded(invoice: Stripe.Invoice) {
    await this.billingService.handlePaymentSuccess(invoice.id);
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    await this.billingService.handlePaymentFailure(invoice.id);
    await this.notificationService.send(invoice.metadata.userId, {
      type: 'payment_failed',
      invoiceId: invoice.id,
    });
  }

  private async handleTrialWillEnd(subscription: Stripe.Subscription) {
    await this.notificationService.send(subscription.metadata.userId, {
      type: 'trial_ending',
      subscriptionId: subscription.id,
    });
  }
  
  private async handleInvoicePaid(invoice: Stripe.Invoice) {
    const userInvoice = await this.invoiceService.findByStripeId(invoice.id);
    if (userInvoice) {
      await this.invoiceService.markAsPaid(userInvoice.id);
      await this.notificationService.send(userInvoice.userId, {
        type: 'invoice_paid',
        invoice: userInvoice,
      });
    }
  }
}
```

### 6.2 Social Platform Webhooks

```typescript
// webhooks/social/social-webhook.controller.ts

@Controller('webhooks/social')
export class SocialWebhookController {
  @Post('instagram')
  async handleInstagram(@Body() payload: InstagramWebhookPayload) {
    for (const entry of payload.entry) {
      for (const message of entry.messaging) {
        await this.leadDetectionService.processMessage(
          'instagram',
          message.message.text,
          {
            id: message.sender.id,
            name: message.sender.id,
          },
        );
      }
    }
    return { success: true };
  }
  
  @Post('whatsapp')
  async handleWhatsApp(@Body() payload: WhatsAppWebhookPayload) {
    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        const message = change.value.messages?.[0];
        if (message) {
          await this.leadDetectionService.processMessage(
            'whatsapp',
            message.text.body,
            {
              id: message.from,
              phone: message.from,
            },
          );
        }
      }
    }
    return { success: true };
  }
  
  @Post('twitter')
  async handleTwitter(@Body() payload: TwitterWebhookPayload) {
    for (const tweet of payload.tweet_create_events) {
      await this.leadDetectionService.processMessage(
        'twitter',
        tweet.text,
        {
          id: tweet.user.id_str,
          name: tweet.user.name,
          username: tweet.user.screen_name,
        },
      );
    }
    return { success: true };
  }
}
```

---

## 7. Queue Processing

### 7.1 Bull Queue Configuration

```typescript
// config/queue.config.ts

export const queueConfig: BullModuleOptions = {
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
  },
};

export const Queues = {
  LEAD_PROCESSING: 'lead-processing',
  EMAIL_SENDING: 'email-sending',
  PDF_GENERATION: 'pdf-generation',
  SYNC_INTEGRATION: 'sync-integration',
  ANALYTICS_AGGREGATION: 'analytics-aggregation',
};
```

### 7.2 Lead Processing Queue

```typescript
// queues/lead-processing.processor.ts

@Processor(Queues.LEAD_PROCESSING)
export class LeadProcessingProcessor {
  @Process()
  async processLead(job: Job<LeadProcessingData>): Promise<void> {
    const { platform, message, authorInfo } = job.data;
    
    // Analyze lead
    const analysis = await this.leadDetectionService.processMessage(
      platform,
      message,
      authorInfo,
    );
    
    // Save lead
    const lead = await this.leadService.create({
      ...authorInfo,
      message,
      platform,
      ...analysis,
    });
    
    // Trigger notification if high confidence
    if (analysis.confidence >= 0.8) {
      await this.notificationQueue.add(
        'send-new-lead-notification',
        {
          userId: job.data.userId,
          leadId: lead.id,
        },
      );
    }
    
    // Auto-create invoice if exact intent
    if (analysis.intent === 'price_request' && analysis.confidence >= 0.9) {
      await this.notificationQueue.add(
        'suggest-invoice-creation',
        {
          userId: job.data.userId,
          leadId: lead.id,
        },
      );
    }
  }
}
```

---

## 8. API Documentation

### 8.1 Swagger Configuration

```typescript
// config/swagger.config.ts

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Chat Nota API')
  .setDescription('AI-powered Social Commerce Platform API')
  .setVersion('1.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    },
    'JWT-auth',
  )
  .addTag('Auth', 'Authentication endpoints')
  .addTag('Users', 'User management')
  .addTag('Invoices', 'Invoice operations')
  .addTag('Leads', 'Lead management')
  .addTag('Integrations', 'Third-party integrations')
  .addTag('Analytics', 'Analytics and insights')
  .addTag('Settings', 'User settings')
  .addTag('Billing', 'Billing and subscriptions')
  .build();
```

---

## 9. Environment Variables

```env
# Application
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/brightflow

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# OAuth - Instagram
INSTAGRAM_CLIENT_ID=
INSTAGRAM_CLIENT_SECRET=
INSTAGRAM_REDIRECT_URI=http://localhost:3000/api/integrations/instagram/callback

# OAuth - WhatsApp
WHATSAPP_BUSINESS_ACCOUNT_ID=
WHATSAPP_ACCESS_TOKEN=

# OAuth - Twitter
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
TWITTER_REDIRECT_URI=http://localhost:3000/api/integrations/twitter/callback

# OAuth - QuickBooks
QUICKBOOKS_CLIENT_ID=
QUICKBOOKS_CLIENT_SECRET=
QUICKBOOKS_REDIRECT_URI=http://localhost:3000/api/integrations/quickbooks/callback

# Email
SENDGRID_API_KEY=SG....
RESEND_API_KEY=re_...

# AI/ML
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# File Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=brightflow-files
```

---

## 10. Security Requirements

### 10.1 Data Protection

- All passwords hashed with bcrypt (cost factor 12)
- JWT tokens with short expiration + refresh tokens
- Sensitive data encrypted at rest (AES-256)
- HTTPS only in production
- Rate limiting on all endpoints

### 10.2 API Security

```typescript
// Rate limiting
@Injectable()
export class RateLimitGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip;
    const key = `rate-limit:${ip}`;
    
    const count = await this.redisService.incr(key);
    
    if (count === 1) {
      await this.redisService.expire(key, 60); // 1 minute
    }
    
    if (count > 100) {
      throw new TooManyRequestsException();
    }
    
    return true;
  }
}
```

---

## 11. Error Handling

### 11.1 Exception Filter

```typescript
// common/filters/http-exception.filter.ts

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    
    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: typeof exceptionResponse === 'object' 
        ? (exceptionResponse as any).message 
        : exceptionResponse,
      ...(process.env.NODE_ENV === 'development' && { stack: exception.stack }),
    };
    
    response.status(status).json(errorResponse);
  }
}
```

---

## 12. Testing Strategy

### 12.1 Unit Tests

```bash
# Run unit tests
npm run test

# Run with coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### 12.2 E2E Tests

```bash
# Run e2e tests
npm run test:e2e

# Run specific e2e suite
npm run test:e2e -- --testPathPattern=auth
```

---

## 13. Deployment

### 13.1 Docker Configuration

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
```

### 13.2 Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/brightflow
      - REDIS_HOST=redis
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: brightflow
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

volumes:
  postgres_data:
```

---

## 14. Monitoring & Logging

### 14.1 Logging Service

```typescript
// common/logger/logger.service.ts

@Injectable()
export class AppLogger {
  log(context: string, message: string, meta?: any) {
    console.log(JSON.stringify({
      level: 'info',
      context,
      message,
      meta,
      timestamp: new Date().toISOString(),
    }));
  }

  error(context: string, message: string, trace?: string, meta?: any) {
    console.error(JSON.stringify({
      level: 'error',
      context,
      message,
      trace,
      meta,
      timestamp: new Date().toISOString(),
    }));
  }

  warn(context: string, message: string, meta?: any) {
    console.warn(JSON.stringify({
      level: 'warn',
      context,
      message,
      meta,
      timestamp: new Date().toISOString(),
    }));
  }
}
```

---

## 15. Future Enhancements

- Multi-tenant architecture for enterprise
- Real-time WebSocket connections
- Mobile app API support
- Advanced AI features (chatbot, forecasting)
- Multi-currency invoice support
- Recurring invoice automation
- Time tracking integration
- Project management features
