import { MigrationInterface, QueryRunner } from 'typeorm'

export class CriarTabelaPacientes1792961212469 implements MigrationInterface {
    name = 'CriarTabelaPacientes1792961212469'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE pacientes (
                id uuid NOT NULL DEFAULT uuid_generate_v4(),
                nome character varying NOT NULL,
                cpf character varying NOT NULL,
                "dataNascimento" date NOT NULL,
                email character varying NOT NULL,
                telefone character varying,
                CONSTRAINT "PK_pacientes" PRIMARY KEY (id),
                CONSTRAINT "UQ_pacientes_cpf" UNIQUE (cpf)
            )
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE IF EXISTS pacientes`)
    }
}
