import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class BillingMigration1700000002000 implements MigrationInterface {
  name = 'BillingMigration1700000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create subscription_plans table
    await queryRunner.createTable(
      new Table({
        name: 'subscription_plans',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'price',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'priceDisplay',
            type: 'varchar',
          },
          {
            name: 'description',
            type: 'text',
          },
          {
            name: 'features',
            type: 'jsonb',
          },
          {
            name: 'cta',
            type: 'varchar',
          },
          {
            name: 'popular',
            type: 'boolean',
            default: false,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'billingPeriod',
            type: 'varchar',
            default: "'monthly'",
          },
          {
            name: 'billingInterval',
            type: 'int',
            default: 1,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'subscription_plans',
      new TableIndex({
        name: 'IDX_subscription_plans_name',
        columnNames: ['name'],
        isUnique: true,
      }),
    );

    // Create subscriptions table
    await queryRunner.createTable(
      new Table({
        name: 'subscriptions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'planId',
            type: 'uuid',
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'trialing'",
          },
          {
            name: 'startDate',
            type: 'timestamp',
          },
          {
            name: 'endDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'nextBillingDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'stripeSubscriptionId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'stripeCustomerId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'stripePriceId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'canceledAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'cancelAtPeriodEnd',
            type: 'boolean',
            default: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'subscriptions',
      new TableIndex({
        name: 'IDX_subscriptions_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'subscriptions',
      new TableIndex({
        name: 'IDX_subscriptions_planId',
        columnNames: ['planId'],
      }),
    );

    await queryRunner.createIndex(
      'subscriptions',
      new TableIndex({
        name: 'IDX_subscriptions_stripeSubscriptionId',
        columnNames: ['stripeSubscriptionId'],
      }),
    );

    await queryRunner.query(`
      ALTER TABLE "subscriptions" 
      ADD CONSTRAINT "FK_subscriptions_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "subscriptions" 
      ADD CONSTRAINT "FK_subscriptions_planId" 
      FOREIGN KEY ("planId") REFERENCES "subscription_plans"("id") ON DELETE SET NULL
    `);

    // Create subscription_history table
    await queryRunner.createTable(
      new Table({
        name: 'subscription_history',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'plan',
            type: 'varchar',
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'active'",
          },
          {
            name: 'startDate',
            type: 'timestamp',
          },
          {
            name: 'endDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'stripeSubscriptionId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'eventType',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'subscription_history',
      new TableIndex({
        name: 'IDX_subscription_history_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.query(`
      ALTER TABLE "subscription_history" 
      ADD CONSTRAINT "FK_subscription_history_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    // Create payment_methods table
    await queryRunner.createTable(
      new Table({
        name: 'payment_methods',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'type',
            type: 'varchar',
          },
          {
            name: 'provider',
            type: 'varchar',
          },
          {
            name: 'last4',
            type: 'varchar',
          },
          {
            name: 'brand',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'expiryMonth',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'expiryYear',
            type: 'int',
            isNullable: true,
          },
          {
            name: 'isDefault',
            type: 'boolean',
            default: false,
          },
          {
            name: 'stripePaymentMethodId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'stripeCustomerId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'payment_methods',
      new TableIndex({
        name: 'IDX_payment_methods_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.query(`
      ALTER TABLE "payment_methods" 
      ADD CONSTRAINT "FK_payment_methods_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    // Insert master data - default subscription plans
    await queryRunner.query(`
      INSERT INTO "subscription_plans" ("name", "price", "priceDisplay", "description", "features", "cta", "popular", "isActive", "billingPeriod", "billingInterval")
      VALUES 
      (
        'Free',
        0,
        'Free',
        'Perfect for getting started',
        '["Up to 50 leads per month", "Basic AI lead detection", "1 invoice per month", "Email support"]',
        'Get Started',
        false,
        true,
        'monthly',
        1
      ),
      (
        'Starter',
        149000,
        'Rp 149.000/month',
        'For growing businesses',
        '["Up to 500 leads per month", "Advanced AI lead detection", "Unlimited invoices", "Priority email support", "Basic analytics"]',
        'Start Free Trial',
        false,
        true,
        'monthly',
        1
      ),
      (
        'Pro',
        299000,
        'Rp 299.000/month',
        'For professional sellers',
        '["Unlimited leads", "Advanced AI lead detection", "Unlimited invoices", "Priority support", "Advanced analytics", "Custom branding", "API access"]',
        'Start Free Trial',
        true,
        true,
        'monthly',
        1
      ),
      (
        'Enterprise',
        799000,
        'Rp 799.000/month',
        'For large teams',
        '["Everything in Pro", "Dedicated support", "Custom integrations", "SLA guarantee", "Advanced security", "Team collaboration", "White-label options"]',
        'Contact Sales',
        false,
        true,
        'monthly',
        1
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    await queryRunner.query(
      'ALTER TABLE "payment_methods" DROP CONSTRAINT "FK_payment_methods_userId"',
    );
    await queryRunner.query(
      'ALTER TABLE "subscription_history" DROP CONSTRAINT "FK_subscription_history_userId"',
    );
    await queryRunner.query(
      'ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_subscriptions_planId"',
    );
    await queryRunner.query(
      'ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_subscriptions_userId"',
    );

    // Drop tables
    await queryRunner.dropTable('payment_methods');
    await queryRunner.dropTable('subscription_history');
    await queryRunner.dropTable('subscriptions');
    await queryRunner.dropTable('subscription_plans');
  }
}
