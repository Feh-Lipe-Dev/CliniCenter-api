import { MigrationInterface, QueryRunner } from 'typeorm'

export class AlinharRoleEnumUsuarios1792946661167 implements MigrationInterface {
    name = 'AlinharRoleEnumUsuarios1792946661167'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TYPE usuarios_role_enum ADD VALUE IF NOT EXISTS 'ATENDENTE'`
        )
        await queryRunner.query(
            `ALTER TYPE usuarios_role_enum ADD VALUE IF NOT EXISTS 'ADMIN'`
        )
    }

    public async down(): Promise<void> {
        throw new Error(
            'PostgreSQL enum values cannot be removed safely by this migration.'
        )
    }
}
