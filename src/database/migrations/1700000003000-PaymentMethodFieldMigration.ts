import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class PaymentMethodFieldMigration1700000003000 implements MigrationInterface {
  name = 'PaymentMethodFieldMigration1700000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const columns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'payment_methods'`,
    );
    const columnNames = columns.map(
      (c: { column_name: string }) => c.column_name,
    );

    if (!columnNames.includes('tokenId')) {
      await queryRunner.addColumn(
        'payment_methods',
        new TableColumn({
          name: 'tokenId',
          type: 'varchar',
          isNullable: true,
        }),
      );
    }

    if (columnNames.includes('stripePaymentMethodId')) {
      await queryRunner.dropColumn('payment_methods', 'stripePaymentMethodId');
    }
    if (columnNames.includes('stripeCustomerId')) {
      await queryRunner.dropColumn('payment_methods', 'stripeCustomerId');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const columns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'payment_methods'`,
    );
    const columnNames = columns.map(
      (c: { column_name: string }) => c.column_name,
    );

    if (columnNames.includes('stripePaymentMethodId')) {
      await queryRunner.dropColumn('payment_methods', 'stripePaymentMethodId');
    }
    if (columnNames.includes('stripeCustomerId')) {
      await queryRunner.dropColumn('payment_methods', 'stripeCustomerId');
    }

    await queryRunner.addColumn(
      'payment_methods',
      new TableColumn({
        name: 'stripePaymentMethodId',
        type: 'varchar',
        isNullable: true,
      }),
    );

    await queryRunner.addColumn(
      'payment_methods',
      new TableColumn({
        name: 'stripeCustomerId',
        type: 'varchar',
        isNullable: true,
      }),
    );

    if (!columnNames.includes('tokenId')) {
      await queryRunner.dropColumn('payment_methods', 'tokenId');
    }
  }
}
