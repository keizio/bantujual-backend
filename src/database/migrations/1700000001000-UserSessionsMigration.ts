import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableIndex,
  TableForeignKey,
} from 'typeorm';

export class UserSessionsMigration1700000001000 implements MigrationInterface {
  name = 'UserSessionsMigration1700000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'user_sessions',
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
            name: 'token',
            type: 'varchar',
          },
          {
            name: 'device',
            type: 'varchar',
          },
          {
            name: 'ipAddress',
            type: 'varchar',
          },
          {
            name: 'userAgent',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'expiresAt',
            type: 'timestamp',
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
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'user_sessions',
      new TableIndex({
        name: 'IDX_user_sessions_userId',
        columnNames: ['userId'],
      }),
    );

    await queryRunner.createIndex(
      'user_sessions',
      new TableIndex({
        name: 'IDX_user_sessions_token',
        columnNames: ['token'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'user_sessions',
      new TableIndex({
        name: 'IDX_user_sessions_expiresAt',
        columnNames: ['expiresAt'],
      }),
    );

    await queryRunner.query(`
      ALTER TABLE "user_sessions" 
      ADD CONSTRAINT "FK_user_sessions_userId" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "user_sessions" DROP CONSTRAINT "FK_user_sessions_userId"',
    );

    await queryRunner.dropIndex('user_sessions', 'IDX_user_sessions_expiresAt');
    await queryRunner.dropIndex('user_sessions', 'IDX_user_sessions_token');
    await queryRunner.dropIndex('user_sessions', 'IDX_user_sessions_userId');

    await queryRunner.dropTable('user_sessions');
  }
}
