import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class BillingProviderMigration1700000004000 implements MigrationInterface {
  name = 'BillingProviderMigration1700000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const subscriptionColumns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'subscriptions'`,
    );
    const subColumnNames = subscriptionColumns.map(
      (c: { column_name: string }) => c.column_name,
    );

    if (!subColumnNames.includes('xenditSubscriptionId')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'xenditSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('midtransSubscriptionId')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'midtransSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('externalSubscriptionId')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'externalSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('provider')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'provider',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('paymentMethod')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'paymentMethod',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('billingCycle')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'billingCycle',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!subColumnNames.includes('intervalCount')) {
      await queryRunner.addColumn(
        'subscriptions',
        new TableColumn({
          name: 'intervalCount',
          type: 'int',
          default: 1,
        }),
      );
    }

    const historyColumns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'subscription_history'`,
    );
    const historyColumnNames = historyColumns.map(
      (c: { column_name: string }) => c.column_name,
    );

    if (!historyColumnNames.includes('xenditSubscriptionId')) {
      await queryRunner.addColumn(
        'subscription_history',
        new TableColumn({
          name: 'xenditSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!historyColumnNames.includes('midtransSubscriptionId')) {
      await queryRunner.addColumn(
        'subscription_history',
        new TableColumn({
          name: 'midtransSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!historyColumnNames.includes('externalSubscriptionId')) {
      await queryRunner.addColumn(
        'subscription_history',
        new TableColumn({
          name: 'externalSubscriptionId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!historyColumnNames.includes('provider')) {
      await queryRunner.addColumn(
        'subscription_history',
        new TableColumn({
          name: 'provider',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (!historyColumnNames.includes('paymentMethod')) {
      await queryRunner.addColumn(
        'subscription_history',
        new TableColumn({
          name: 'paymentMethod',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const subscriptionColumns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'subscriptions'`,
    );
    const subColumnNames = subscriptionColumns.map(
      (c: { column_name: string }) => c.column_name,
    );

    const columnsToDropSub = [
      'xenditSubscriptionId',
      'midtransSubscriptionId',
      'externalSubscriptionId',
      'provider',
      'paymentMethod',
      'billingCycle',
      'intervalCount',
    ];

    for (const column of columnsToDropSub) {
      if (subColumnNames.includes(column)) {
        await queryRunner.dropColumn('subscriptions', column);
      }
    }

    const historyColumns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'subscription_history'`,
    );
    const historyColumnNames = historyColumns.map(
      (c: { column_name: string }) => c.column_name,
    );

    const columnsToDropHistory = [
      'xenditSubscriptionId',
      'midtransSubscriptionId',
      'externalSubscriptionId',
      'provider',
      'paymentMethod',
    ];

    for (const column of columnsToDropHistory) {
      if (historyColumnNames.includes(column)) {
        await queryRunner.dropColumn('subscription_history', column);
      }
    }
  }
}
