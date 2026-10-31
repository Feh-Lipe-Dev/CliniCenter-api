import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaEspecialidades1792961212467 implements MigrationInterface {
    name = 'CriarTabelaEspecialidades1792961212467'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE especialidades (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                descricao character varying,
                CONSTRAINT "PK_especialidades" PRIMARY KEY (id),
                CONSTRAINT "UQ_especialidades_nome" UNIQUE (nome)
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS especialidades`)
    }
}
