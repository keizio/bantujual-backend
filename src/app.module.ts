import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './app/auth/auth.module';
import { UsersModule } from './app/users/users.module';
import { InvoicesModule } from './app/invoices/invoices.module';
import { LeadsModule } from './app/leads/leads.module';
import { SettingsModule } from './app/settings/settings.module';
import { AnalyticsModule } from './app/analytics/analytics.module';
import { IntegrationsModule } from './app/integrations/integrations.module';
import { WebhooksModule } from './app/webhooks/webhooks.module';
import { NotificationsModule } from './app/notifications/notifications.module';
import { AIModule } from './app/ai/ai.module';
import { MailModule } from './app/mail/mail.module';
import { BillingModule } from './app/billing/billing.module';
import { PaymentModule } from './app/payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST', 'localhost'),
        port: configService.get('DATABASE_PORT', 5432),
        username: configService.get('DATABASE_USERNAME', 'postgres'),
        password: configService.get('DATABASE_PASSWORD', 'postgres'),
        database: configService.get('DATABASE_NAME', 'brightflow'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    InvoicesModule,
    LeadsModule,
    SettingsModule,
    AnalyticsModule,
    IntegrationsModule,
    WebhooksModule,
    NotificationsModule,
    AIModule,
    MailModule,
    BillingModule,
    PaymentModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
