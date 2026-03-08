import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from '../app/users/entities/user.entity';
import { UserSession } from '../app/users/entities/user-session.entity';
import { Settings } from '../app/settings/entities/settings.entity';
import { Integration } from '../app/integrations/entities/integration.entity';
import { Lead, LeadInteraction } from '../app/leads/entities/lead.entity';
import { Invoice, InvoiceItem } from '../app/invoices/entities/invoice.entity';
import {
  SubscriptionPlan,
  Subscription,
  SubscriptionHistory,
  PaymentMethod,
} from '../app/billing/entities';

dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username:
    process.env.DATABASE_USER || process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'brightflow',
  entities: [
    User,
    UserSession,
    Settings,
    Integration,
    Lead,
    LeadInteraction,
    Invoice,
    InvoiceItem,
    SubscriptionPlan,
    Subscription,
    SubscriptionHistory,
    PaymentMethod,
  ],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  logging: true,
});
