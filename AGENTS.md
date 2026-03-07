# AGENTS.md - Development Guidelines for Agentic Coding

This file provides guidelines for agentic coding agents working on the bantujual-backend (Chat Nota) project.

---

## 1. Build, Lint & Test Commands

### Development

```bash
npm run build           # Build the NestJS application
npm run start           # Start the application:dev
npm run start # Start with hot reload (watch mode)
npm run start:debug     # Start with debugging enabled
npm run start:prod      # Start production build
```

### Linting & Formatting

```bash
npm run lint            # Run ESLint with auto-fix
npm run format          # Format code with Prettier
```

### Testing

```bash
npm run test                   # Run all unit tests
npm run test:watch            # Run tests in watch mode
npm run test:cov              # Run tests with coverage report
npm run test:e2e              # Run end-to-end tests
npm run test:debug            # Debug tests with Node inspector

# Run a single test file
npx jest src/app.controller.spec.ts

# Run a single test by name pattern
npx jest --testNamePattern="getHello"

# Run tests in a specific file with coverage
npx jest src/app.controller.spec.ts --coverage
```

---

## 2. Code Style Guidelines

### General Principles

- Follow NestJS modular architecture
- Use dependency injection throughout
- Prefer composition over inheritance
- Keep functions small and focused (single responsibility)

### TypeScript Configuration

- Target: ES2023
- Module: nodenext
- Strict mode enabled (strictNullChecks: true)
- Use `strict: true` in TypeScript for new code

### Naming Conventions

| Element           | Convention                      | Example               |
| ----------------- | ------------------------------- | --------------------- |
| Files (classes)   | kebab-case                      | `user.service.ts`     |
| Classes           | PascalCase                      | `UserService`         |
| Interfaces        | PascalCase                      | `UserResponse`        |
| Types             | PascalCase                      | `LeadStatus`          |
| Enums             | PascalCase                      | `UserRole`            |
| Enum values       | UPPER_SNAKE                     | `UserRole.ADMIN`      |
| Methods/variables | camelCase                       | `getUserById`         |
| Constants         | UPPER_SNAKE                     | `MAX_RETRY_COUNT`     |
| DTOs              | PascalCase + Dto suffix         | `CreateUserDto`       |
| Entities          | PascalCase                      | `User`                |
| Guards            | PascalCase + Guard suffix       | `JwtAuthGuard`        |
| Filters           | PascalCase + Filter suffix      | `HttpExceptionFilter` |
| Interceptors      | PascalCase + Interceptor suffix | `LoggingInterceptor`  |
| Pipes             | PascalCase + Pipe suffix        | `ValidationPipe`      |

### Import Organization

Order imports as follows (alphabetically within each group):

1. Node built-in modules (`path`, `fs`, `crypto`)
2. External packages (`@nestjs/*`, `class-validator`, `typeorm`)
3. Internal modules (relative imports)
   - Configuration (`./config/*`)
   - Common/shared (`./common/*`)
   - Entities (`./entities/*`)
   - Modules (`./auth/*`, `./users/*`)

```typescript
// Good import order example
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IsEmail, IsString, MinLength } from 'class-validator';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRepository } from './repositories/user.repository';
```

### Formatting

- Use Prettier for all code formatting
- Single quotes for strings
- Trailing commas on all multi-line objects/arrays
- 2-space indentation
- Line length: 100 characters (soft limit)

```typescript
// Good
const user = {
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
};

// Avoid
const user = { id: '123', name: 'John Doe', email: 'john@example.com' };
```

### Error Handling

1. **Use NestJS built-in exceptions**:

   ```typescript
   throw new NotFoundException('User not found');
   throw new BadRequestException('Invalid email format');
   throw new UnauthorizedException('Invalid credentials');
   throw new ForbiddenException('Access denied');
   throw new InternalServerErrorException('Something went wrong');
   ```

2. **Custom exceptions**:

   ```typescript
   // common/exceptions/user-not-found.exception.ts
   export class UserNotFoundException extends NotFoundException {
     constructor(userId: string) {
       super(`User with ID ${userId} not found`);
     }
   }
   ```

3. **Exception filters** for consistent error responses:

   ```typescript
   @Catch(HttpException)
   export class HttpExceptionFilter implements ExceptionFilter {
     catch(exception: HttpException, host: ArgumentsHost) {
       // Return standardized error format
     }
   }
   ```

4. **Always include proper error context**:

   ```typescript
   // Bad
   throw new Error('Failed');

   // Good
   throw new InternalServerErrorException(`Failed to process lead: ${leadId}`);
   ```

### DTOs and Validation

1. **Use class-validator for validation**:

   ```typescript
   import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

   export class CreateUserDto {
     @IsEmail()
     email: string;

     @IsString()
     @MinLength(8)
     password: string;

     @IsString()
     firstName: string;

     @IsString()
     @IsOptional()
     lastName?: string;
   }
   ```

2. **Use class-transformer for DTO transformation**:
   ```typescript
   // main.ts
   app.useGlobalPipes(
     new ValidationPipe({
       whitelist: true,
       forbidNonWhitelisted: true,
       transform: true,
     }),
   );
   ```

### Database (Future - TypeORM)

1. **Use entities with proper decorators**:

   ```typescript
   @Entity('users')
   export class User {
     @PrimaryGeneratedColumn('uuid')
     id: string;

     @Column({ unique: true })
     email: string;

     @CreateDateColumn()
     createdAt: Date;
   }
   ```

2. **Use repositories for data access**:
   ```typescript
   @Injectable()
   export class UserService {
     constructor(
       @InjectRepository(User)
       private userRepository: Repository<User>,
     ) {}
   }
   ```

### Guards and Authorization

1. **JWT Auth Guard**:

   ```typescript
   @UseGuards(JwtAuthGuard)
   @Get('profile')
   getProfile(@Request() req) {
     return req.user;
   }
   ```

2. **Roles Guard**:
   ```typescript
   @UseGuards(JwtAuthGuard, RolesGuard)
   @Roles(Role.ADMIN)
   @Delete('users/:id')
   deleteUser(@Param('id') id: string) {}
   ```

### Testing Guidelines

1. **Unit tests** (`.spec.ts` files):

   ```typescript
   describe('UserService', () => {
     let service: UserService;

     beforeEach(async () => {
       const module = await Test.createTestingModule({
         providers: [
           UserService,
           { provide: UserRepository, useValue: mockRepository },
         ],
       }).compile();

       service = module.get<UserService>(UserService);
     });

     it('should be defined', () => {
       expect(service).toBeDefined();
     });
   });
   ```

2. **E2E tests** (`.e2e-spec.ts` files in `/test`):
   ```bash
   npm run test:e2e -- --testPathPattern=auth
   ```

### Logging

```typescript
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  async createUser(dto: CreateUserDto) {
    this.logger.log(`Creating user with email: ${dto.email}`);
    // ... implementation
  }
}
```

---

## 3. Project Structure (per SPEC.md)

```
/src
  /app
    /auth                # Authentication module
    /users              # User management
    /invoices           # Invoice management
    /leads              # Social leads management
    /integrations       # Third-party integrations
    /analytics          # Analytics & reporting
    /settings           # User settings
    /ai                 # AI/ML services
      /interfaces       # AI type definitions
      /providers        # AI provider implementations
      /queues           # Bull queue processing
    /webhooks           # Webhook handlers
      /controllers      # Webhook endpoints
      /services         # Webhook business logic
    /notifications      # Notification system
      /services
      /channels         # Email, Push, SMS
  /common               # Shared utilities
    /decorators
    /filters
    /interceptors
    /guards
    /pipes
    /constants
    /interfaces
  /config               # Configuration
```

---

## 4. Environment Configuration

All environment variables should be documented in `.env.example`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/brightflow
JWT_SECRET=your-secret
JWT_EXPIRES_IN=7d

# Redis (for Bull queue)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# AI Providers
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEFAULT_AI_PROVIDER=openai
USE_AI_QUEUE=false
```

Use `@nestjs/config` for environment variables:

```typescript
constructor(private configService: ConfigService) {
  const jwtSecret = this.configService.get<string>('JWT_SECRET');
}
```

---

## 5. Security Best Practices

- Never log sensitive data (passwords, tokens)
- Use parameterized queries (TypeORM QueryBuilder)
- Validate all user input with class-validator
- Hash passwords with bcrypt (cost factor 12)
- Use HTTPS in production
- Implement rate limiting
- Never expose secrets in error messages

---

## 6. API Documentation

Use Swagger/OpenAPI decorators:

```typescript
@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Users found' })
  findAll() {}
}
```

---

## 7. Git Commit Messages

Follow conventional commits:

- `feat: add user registration endpoint`
- `fix: resolve JWT expiration issue`
- `refactor: simplify invoice calculation logic`
- `test: add unit tests for lead service`
- `docs: update API documentation`

---

## 8. Implementation Checklist (SPEC.md)

- [x] Authentication module (JWT, Passport strategies, guards)
- [x] User management module
- [x] Invoice management module with PDF generation
- [x] Lead management with AI detection
- [x] Third-party integrations (Instagram, WhatsApp, Stripe, Xendit, Midtrans)
- [x] Analytics dashboard
- [x] Settings management
- [x] Webhook handlers
- [x] Notification system
- [x] Queue processing (Bull + Redis)
- [x] AI services with multiple providers
- [x] API documentation (Swagger)
- [x] Docker configuration
- [ ] Unit tests
- [ ] E2E tests

---

## 9. AI Module

### Supported Providers

- **OpenAI** - GPT-4o (`openai`)
- **Claude** - Claude 3.5 Sonnet (`claude`)
- **Gemini** - Gemini 1.5 Pro (`gemini`)
- **DeepSeek** - DeepSeek Chat (`deepseek`)

### AI Service Usage

```typescript
import { AIService } from './app/ai/services/ai.service';
import { AIProvider } from './app/ai/interfaces/ai.interface';

constructor(private aiService: AIService) {}

// Get active provider
const provider = this.aiService.getActiveProvider();

// Check provider status
const status = this.aiService.getProviderStatus();

// Generate with specific provider
const response = await this.aiService.generateWithSpecificProvider(
  AIProvider.CLAUDE,
  { prompt: 'Your prompt', temperature: 0.7 }
);
```

### AI Queue Processing

```typescript
import { AIQueueService } from './app/ai/queues/ai-queue.service';

constructor(private aiQueueService: AIQueueService) {}

// Add lead analysis job to queue
const job = await this.aiQueueService.addAnalysisJob(messageText, { priority: 1 });

// Add translation job
await this.aiQueueService.addTranslationJob(text, 'en');

// Add sentiment analysis
await this.aiQueueService.addSentimentJob(text);

// Add intent classification
await this.aiQueueService.addIntentClassificationJob(text);

// Add entity extraction
await this.aiQueueService.addEntityExtractionJob(text);

// Get queue stats
const stats = await this.aiQueueService.getQueueStats();
```

### Settings - AI Provider Configuration

The AI provider can be configured per user in settings:

```typescript
// Settings entity ai field
ai: {
  confidenceThreshold: number;
  autoReply: boolean;
  autoCreateLead: boolean;
  sentimentAnalysis: boolean;
  activeProvider: string;        // 'openai' | 'claude' | 'gemini' | 'deepseek'
  fallbackProviders: string[];   // ['claude', 'gemini', 'deepseek']
}
```

### Environment Variables

```env
# AI Providers (at least one required)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
DEEPSEEK_API_KEY=...
DEEPSEEK_BASE_URL=https://api.deepseek.com

# Configuration
DEFAULT_AI_PROVIDER=openai
USE_AI_QUEUE=false  # Set to true to enable Bull queue processing
```

---

## 10. Webhook Handlers

### Payment Provider Webhooks

| Endpoint                  | Provider | Events                                                                           |
| ------------------------- | -------- | -------------------------------------------------------------------------------- |
| `POST /webhooks/stripe`   | Stripe   | invoice.paid, invoice.payment_failed, subscription.created, subscription.deleted |
| `POST /webhooks/xendit`   | Xendit   | payment.paid, payment.failed, payment.expired, payment.pending                   |
| `POST /webhooks/midtrans` | Midtrans | capture, settlement, deny, expire, pending, cancel                               |

### Social Platform Webhooks

| Endpoint                          | Platform  | Description                         |
| --------------------------------- | --------- | ----------------------------------- |
| `POST /webhooks/social/instagram` | Instagram | Process incoming Instagram messages |
| `POST /webhooks/social/whatsapp`  | WhatsApp  | Process incoming WhatsApp messages  |
| `POST /webhooks/social/twitter`   | Twitter   | Process incoming tweets             |
| `POST /webhooks/social/facebook`  | Facebook  | Placeholder                         |
| `POST /webhooks/social/tiktok`    | TikTok    | Placeholder                         |

### Webhook Processing Flow

```typescript
// In WebhooksController - payment webhooks
async handleStripeWebhook(@Body() body: any, @Headers('stripe-signature') signature: string) {
  const isValid = this.webhooksService.verifyStripeSignature(JSON.stringify(body), signature);
  if (!isValid) {
    throw new UnauthorizedException('Invalid signature');
  }
  await this.webhooksService.handleStripeWebhook(event.type, event.data.object);
}

// In WebhooksController - social webhooks
async handleInstagramWebhook(@Body() payload: any) {
  await this.webhooksService.handleInstagramWebhook(payload);
}
```

### Webhook Features

- Signature verification for Stripe, Xendit, Midtrans
- Automatic invoice status updates on payment confirmation
- User notifications for payment events
- AI-powered lead detection for social platform messages
- Support for Facebook and TikTok webhooks (placeholder)

---

## 11. Useful Commands

```bash
# Generate a new resource (NestJS CLI)
nest g resource auth

# Generate a service
nest g service users

# Generate a controller
nest g controller users

# Generate a module
nest g module config

# Generate a guard
nest g guard auth/guards/jwt-auth

# Generate an interceptor
nest g interceptor common/interceptors/logging

# Generate a provider (for AI providers)
nest g provider ai/providers/openai
```
