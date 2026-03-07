import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class InitialMigration1700000000000 implements MigrationInterface {
  name = 'InitialMigration1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'passwordHash',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'firstName',
            type: 'varchar',
          },
          {
            name: 'lastName',
            type: 'varchar',
          },
          {
            name: 'avatar',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'role',
            type: 'varchar',
            default: "'user'",
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'emailVerifiedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'lastLoginAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'preferredPaymentProvider',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'googleId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'resetPasswordToken',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'resetPasswordExpires',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'preferences',
            type: 'jsonb',
            isNullable: true,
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

    await queryRunner.createTable(
      new Table({
        name: 'settings',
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
            name: 'business',
            type: 'jsonb',
          },
          {
            name: 'invoice',
            type: 'jsonb',
          },
          {
            name: 'ai',
            type: 'jsonb',
          },
          {
            name: 'notifications',
            type: 'jsonb',
          },
          {
            name: 'banking',
            type: 'jsonb',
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

    await queryRunner.createTable(
      new Table({
        name: 'integrations',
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
            name: 'provider',
            type: 'varchar',
          },
          {
            name: 'status',
            type: 'varchar',
          },
          {
            name: 'accessToken',
            type: 'text',
          },
          {
            name: 'refreshToken',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'expiresAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'credentials',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'settings',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'lastSyncAt',
            type: 'timestamp',
            isNullable: true,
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

    await queryRunner.createTable(
      new Table({
        name: 'leads',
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
            name: 'platform',
            type: 'varchar',
          },
          {
            name: 'platformMessageId',
            type: 'varchar',
          },
          {
            name: 'authorName',
            type: 'varchar',
          },
          {
            name: 'authorUsername',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'authorAvatar',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'message',
            type: 'text',
          },
          {
            name: 'originalMessage',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'messageTranslated',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'intent',
            type: 'varchar',
          },
          {
            name: 'confidenceScore',
            type: 'decimal',
            precision: 3,
            scale: 2,
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'new'",
          },
          {
            name: 'convertedToInvoiceId',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'extractedData',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'processedAt',
            type: 'timestamp',
            isNullable: true,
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

    await queryRunner.createTable(
      new Table({
        name: 'lead_interactions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'leadId',
            type: 'uuid',
          },
          {
            name: 'type',
            type: 'varchar',
          },
          {
            name: 'content',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'metadata',
            type: 'jsonb',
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

    await queryRunner.createTable(
      new Table({
        name: 'invoices',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'invoiceNumber',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'userId',
            type: 'uuid',
          },
          {
            name: 'clientName',
            type: 'varchar',
          },
          {
            name: 'clientEmail',
            type: 'varchar',
          },
          {
            name: 'clientPhone',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'clientAddress',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'subtotal',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
          {
            name: 'taxRate',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'taxAmount',
            type: 'decimal',
            precision: 12,
            scale: 2,
            default: 0,
          },
          {
            name: 'discountAmount',
            type: 'decimal',
            precision: 12,
            scale: 2,
            default: 0,
          },
          {
            name: 'total',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
          {
            name: 'status',
            type: 'varchar',
            default: "'draft'",
          },
          {
            name: 'paidAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'dueDate',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'leadId',
            type: 'varchar',
            isNullable: true,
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

    await queryRunner.createTable(
      new Table({
        name: 'invoice_items',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'invoiceId',
            type: 'uuid',
          },
          {
            name: 'description',
            type: 'varchar',
          },
          {
            name: 'quantity',
            type: 'int',
          },
          {
            name: 'unitPrice',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'leads',
      new TableIndex({
        name: 'IDX_leads_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'leads',
      new TableIndex({
        name: 'IDX_leads_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'leads',
      new TableIndex({
        name: 'IDX_leads_platform',
        columnNames: ['platform'],
      }),
    );

    await queryRunner.createIndex(
      'invoices',
      new TableIndex({
        name: 'IDX_invoices_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'invoices',
      new TableIndex({
        name: 'IDX_invoices_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'integrations',
      new TableIndex({
        name: 'IDX_integrations_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'integrations',
      new TableIndex({
        name: 'IDX_integrations_provider',
        columnNames: ['provider'],
      }),
    );

    await queryRunner.createIndex(
      'settings',
      new TableIndex({
        name: 'IDX_settings_userId',
        columnNames: ['userId'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'lead_interactions',
      new TableIndex({
        name: 'IDX_lead_interactions_leadId',
        columnNames: ['leadId'],
      }),
    );

    await queryRunner.createIndex(
      'invoice_items',
      new TableIndex({
        name: 'IDX_invoice_items_invoiceId',
        columnNames: ['invoiceId'],
      }),
    );

    await queryRunner.query(`
      ALTER TABLE "settings" 
      ADD CONSTRAINT "FK_settings_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "integrations" 
      ADD CONSTRAINT "FK_integrations_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "leads" 
      ADD CONSTRAINT "FK_leads_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "lead_interactions" 
      ADD CONSTRAINT "FK_lead_interactions_leadId" 
      FOREIGN KEY ("leadId") REFERENCES "leads"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "invoices" 
      ADD CONSTRAINT "FK_invoices_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "invoice_items" 
      ADD CONSTRAINT "FK_invoice_items_invoiceId" 
      FOREIGN KEY ("invoiceId") REFERENCES "invoices"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "invoice_items" DROP CONSTRAINT "FK_invoice_items_invoiceId"',
    );
    await queryRunner.query(
      'ALTER TABLE "invoices" DROP CONSTRAINT "FK_invoices_userId"',
    );
    await queryRunner.query(
      'ALTER TABLE "lead_interactions" DROP CONSTRAINT "FK_lead_interactions_leadId"',
    );
    await queryRunner.query(
      'ALTER TABLE "leads" DROP CONSTRAINT "FK_leads_userId"',
    );
    await queryRunner.query(
      'ALTER TABLE "integrations" DROP CONSTRAINT "FK_integrations_userId"',
    );
    await queryRunner.query(
      'ALTER TABLE "settings" DROP CONSTRAINT "FK_settings_userId"',
    );

    await queryRunner.dropIndex('invoice_items', 'IDX_invoice_items_invoiceId');
    await queryRunner.dropIndex(
      'lead_interactions',
      'IDX_lead_interactions_leadId',
    );
    await queryRunner.dropIndex('settings', 'IDX_settings_userId');
    await queryRunner.dropIndex('integrations', 'IDX_integrations_provider');
    await queryRunner.dropIndex('integrations', 'IDX_integrations_userId');
    await queryRunner.dropIndex('invoices', 'IDX_invoices_status');
    await queryRunner.dropIndex('invoices', 'IDX_invoices_userId');
    await queryRunner.dropIndex('leads', 'IDX_leads_platform');
    await queryRunner.dropIndex('leads', 'IDX_leads_status');
    await queryRunner.dropIndex('leads', 'IDX_leads_userId');

    await queryRunner.dropTable('invoice_items');
    await queryRunner.dropTable('invoices');
    await queryRunner.dropTable('lead_interactions');
    await queryRunner.dropTable('leads');
    await queryRunner.dropTable('integrations');
    await queryRunner.dropTable('settings');
    await queryRunner.dropTable('users');
  }
}
